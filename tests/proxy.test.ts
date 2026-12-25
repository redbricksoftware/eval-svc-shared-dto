import { EventEmitter } from 'node:events';
import type { ServerResponse } from 'node:http';
import { jest } from '@jest/globals';
import {
  createFetchProxyHandler,
  createNodeProxyHandler,
  validateAndStripProxyPath,
  type NodeProxyRequest,
} from '../src/proxy/index.js';

describe('validateAndStripProxyPath', () => {
  it('strips prefix and detects SSE run event paths', () => {
    expect(validateAndStripProxyPath('/admin/eval-svc/test-cases', '/admin/eval-svc')).toEqual({
      ok: true,
      path: '/test-cases',
      isSse: false,
    });
    expect(validateAndStripProxyPath('/admin/eval-svc/runs/abc-123/events', '/admin/eval-svc')).toEqual({
      ok: true,
      path: '/runs/abc-123/events',
      isSse: true,
    });
  });

  it.each([
    '/admin/eval-svc/internal',
    '/admin/eval-svc/internal/mcp/session',
    '/admin/eval-svc/%69nternal/mcp/session',
    '/admin/eval-svc/%2Finternal/mcp/session',
    '/admin/eval-svc/runs/../internal/mcp/session',
    '/admin/eval-svc/INTERNAL/mcp/1',
    '/admin/eval-svc/%49nternal/mcp/1',
    '/admin/eval-svc/Internal',
  ])('blocks internal path bypass attempt: %s', (path) => {
    expect(validateAndStripProxyPath(path, '/admin/eval-svc')).toEqual({
      ok: false,
      status: 403,
      message: 'internal paths are not proxied',
    });
  });

  it('rejects malformed percent encoding with 400', () => {
    expect(validateAndStripProxyPath('/admin/eval-svc/%ZZ', '/admin/eval-svc')).toEqual({
      ok: false,
      status: 400,
      message: 'malformed path encoding',
    });
  });

  it.each([
    '/admin/eval-svc/%2569nternal/mcp/session',
    '/admin/eval-svc/v1/%252e%252e/internal/x',
    '/admin/eval-svc/test-cases%3fadmin=true',
    '/admin/eval-svc/test-cases%23frag',
    '/admin/eval-svc/test-cases%5cfoo',
    '/admin/eval-svc/test-cases%00',
    '/admin/eval-svc/test-cases%0a',
    '/admin/eval-svc/test-cases%1f',
    '/admin/eval-svc/test-cases%7f',
    '/admin/eval-svc/test-cases\x00raw',
  ])('rejects double-encoded, control-char, or query/fragment smuggling path: %s', (path) => {
    expect(validateAndStripProxyPath(path, '/admin/eval-svc')).toEqual({
      ok: false,
      status: 400,
      message: 'forbidden character or nested encoding in path',
    });
  });

  it('enforces segment-boundary matching when stripping prefix', () => {
    expect(validateAndStripProxyPath('/eval-other/test-cases', '/eval')).toEqual({
      ok: true,
      path: '/eval-other/test-cases',
      isSse: false,
    });
    expect(validateAndStripProxyPath('/eval', '/eval')).toEqual({
      ok: true,
      path: '/',
      isSse: false,
    });
  });
});

describe('createFetchProxyHandler', () => {
  it('strips cookies, injects internal bearer token + valid UUID user id, and scrubs 500 body', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const headers = new Headers(init?.headers);
      expect(headers.get('Authorization')).toBe('Bearer internal-secret');
      expect(headers.get('Cookie')).toBeNull();
      expect(headers.get('X-Kf-User-Id')).toBe('00000000-0000-0000-0000-000000000042');
      if (String(input).endsWith('/boom')) {
        return new Response(JSON.stringify({ message: 'secret db stack' }), { status: 500 });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const proxy = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/api/admin/eval-svc',
      getUserId: () => '00000000-0000-0000-0000-000000000042',
      fetch: fetchMock,
    });

    const blocked = await proxy(new Request('http://host/api/admin/eval-svc/%69nternal/mcp/1'));
    expect(blocked.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();

    const okRes = await proxy(
      new Request('http://host/api/admin/eval-svc/test-cases', {
        headers: { Cookie: 'sid=secret', Authorization: 'Bearer user-jwt' },
      }),
    );
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({ ok: true });

    const errRes = await proxy(new Request('http://host/api/admin/eval-svc/boom'));
    expect(errRes.status).toBe(502);
    expect(await errRes.json()).toEqual({ message: 'eval-svc returned 500', upstreamStatus: 500 });
  });

  it('omits non-UUID user id and streams SSE with no-buffer headers', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (_input, init) => {
      const headers = new Headers(init?.headers);
      expect(headers.get('X-Kf-User-Id')).toBeNull();
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('data: {"type":"run.completed","status":"COMPLETED"}\n\n'));
          controller.close();
        },
      });
      return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    });

    const proxy = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/admin/eval-svc',
      getUserId: () => 'not-a-uuid',
      sseHeartbeatMs: 60_000,
      fetch: fetchMock,
    });

    const res = await proxy(new Request('http://host/admin/eval-svc/runs/r-1/events'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/event-stream');
    expect(res.headers.get('X-Accel-Buffering')).toBe('no');
    const text = await res.text();
    expect(text).toContain('run.completed');
  });

  it('forwards binary POST /attachments and GET /attachments/:id headers intact', async () => {
    const binary = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x80]);
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/attachments') && init?.method === 'POST') {
        const sent = new Uint8Array(init.body as ArrayBuffer);
        expect(Array.from(sent)).toEqual(Array.from(binary));
        return new Response(JSON.stringify({ id: 'att-1' }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.endsWith('/attachments/att-1') && init?.method === 'GET') {
        return new Response(binary, {
          status: 200,
          headers: {
            'Content-Type': 'image/jpeg',
            'Content-Length': String(binary.byteLength),
            'Cache-Control': 'private, max-age=31536000, immutable',
          },
        });
      }
      return new Response(null, { status: 404 });
    });

    const proxy = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/admin/eval-svc',
      fetch: fetchMock,
    });

    const uploadRes = await proxy(
      new Request('http://host/admin/eval-svc/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data; boundary=xyz' },
        body: binary,
      }),
    );
    expect(uploadRes.status).toBe(201);
    expect(await uploadRes.json()).toEqual({ id: 'att-1' });

    const getRes = await proxy(new Request('http://host/admin/eval-svc/attachments/att-1'));
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get('Content-Type')).toBe('image/jpeg');
    expect(getRes.headers.get('Content-Length')).toBe(String(binary.byteLength));
    expect(getRes.headers.get('Cache-Control')).toBe('private, max-age=31536000, immutable');
    expect(Array.from(new Uint8Array(await getRes.arrayBuffer()))).toEqual(Array.from(binary));
  });
});

class MockServerResponse extends EventEmitter {
  statusCode = 200;
  headers = new Map<string, string>();
  headersSent = false;
  writableEnded = false;
  destroyed = false;
  chunks: Buffer[] = [];

  setHeader(name: string, value: string): this {
    this.headers.set(name.toLowerCase(), value);
    return this;
  }

  flushHeaders(): void {
    this.headersSent = true;
  }

  write(chunk: string | Buffer): boolean {
    this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    return true;
  }

  end(chunk?: string | Buffer): this {
    if (chunk !== undefined) this.write(chunk);
    this.writableEnded = true;
    this.emit('finish');
    this.emit('close');
    return this;
  }

  destroy(): this {
    this.destroyed = true;
    this.emit('close');
    return this;
  }

  bodyText(): string {
    return Buffer.concat(this.chunks).toString('utf8');
  }
}

describe('createNodeProxyHandler', () => {
  it('blocks /internal/* and forwards JSON requests cleanly', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ id: 'tc-1' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const handler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/admin/eval-svc',
      getUserId: () => '00000000-0000-0000-0000-000000000001',
      fetch: fetchMock,
    });

    const blockedReq = {
      method: 'GET',
      originalUrl: '/admin/eval-svc/internal/mcp/abc',
      headers: {},
    } as unknown as NodeProxyRequest;
    const blockedRes = new MockServerResponse();
    await handler(blockedReq, blockedRes as unknown as ServerResponse);
    expect(blockedRes.statusCode).toBe(403);

    const createReq = {
      method: 'POST',
      originalUrl: '/admin/eval-svc/test-cases',
      headers: { cookie: 'sid=abc', 'content-type': 'application/json' },
      body: { name: 'x' },
    } as unknown as NodeProxyRequest;
    const createRes = new MockServerResponse();
    await handler(createReq, createRes as unknown as ServerResponse);
    expect(createRes.statusCode).toBe(201);
    expect(JSON.parse(createRes.bodyText())).toEqual({ id: 'tc-1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const sentHeaders = new Headers(init?.headers);
    expect(sentHeaders.get('Authorization')).toBe('Bearer internal-secret');
    expect(sentHeaders.get('Cookie')).toBeNull();
  });

  it('streams SSE events through MockServerResponse', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async () => {
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('data: {"type":"run.completed","status":"COMPLETED"}\n\n'));
          controller.close();
        },
      });
      return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    });

    const handler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/admin/eval-svc',
      sseHeartbeatMs: 60_000,
      fetch: fetchMock,
    });

    const req = {
      method: 'GET',
      originalUrl: '/admin/eval-svc/runs/r-1/events',
      headers: {},
    } as unknown as NodeProxyRequest;
    const res = new MockServerResponse();
    await handler(req, res as unknown as ServerResponse);

    expect(res.statusCode).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/event-stream');
    expect(res.headers.get('x-accel-buffering')).toBe('no');
    expect(res.bodyText()).toContain('run.completed');
  });

  it('forwards binary POST /attachments and GET /attachments/:id responses without UTF-8 corruption', async () => {
    const binary = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0xff, 0xfe]);
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/attachments') && init?.method === 'POST') {
        const sent = Buffer.from(init.body as Uint8Array);
        expect(sent.equals(binary)).toBe(true);
        return new Response(JSON.stringify({ id: 'att-bin' }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(binary, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Content-Length': String(binary.byteLength),
          'Cache-Control': 'private, max-age=31536000, immutable',
        },
      });
    });

    const handler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'internal-secret',
      stripPrefix: '/admin/eval-svc',
      fetch: fetchMock,
    });

    async function* streamBinary() {
      yield binary;
    }
    const uploadReq = Object.assign(streamBinary(), {
      method: 'POST',
      originalUrl: '/admin/eval-svc/attachments',
      headers: { 'content-type': 'multipart/form-data; boundary=abc' },
    }) as unknown as NodeProxyRequest;
    const uploadRes = new MockServerResponse();
    await handler(uploadReq, uploadRes as unknown as ServerResponse);
    expect(uploadRes.statusCode).toBe(201);
    expect(JSON.parse(uploadRes.bodyText())).toEqual({ id: 'att-bin' });

    const getReq = {
      method: 'GET',
      originalUrl: '/admin/eval-svc/attachments/att-bin',
      headers: {},
    } as unknown as NodeProxyRequest;
    const getRes = new MockServerResponse();
    await handler(getReq, getRes as unknown as ServerResponse);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.headers.get('content-type')).toBe('image/png');
    expect(getRes.headers.get('content-length')).toBe(String(binary.byteLength));
    expect(getRes.headers.get('cache-control')).toBe('private, max-age=31536000, immutable');
    expect(Buffer.concat(getRes.chunks).equals(binary)).toBe(true);
  });
});
