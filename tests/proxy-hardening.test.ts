import { describe, expect, it, jest } from '@jest/globals';
import { Readable, Writable } from 'node:stream';
import type { ServerResponse } from 'node:http';
import {
  createFetchProxyHandler,
  createNodeProxyHandler,
  type NodeProxyRequest,
} from '../src/proxy/index.js';

function createMockRes() {
  const headers: Record<string, string> = {};
  const chunks: Buffer[] = [];
  let statusCode = 200;
  let ended = false;
  const flushHeaders = jest.fn();

  const stream = new Writable({
    write(chunk, _enc, cb) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      cb();
    },
    final(cb) {
      ended = true;
      cb();
    },
  });

  const res = Object.assign(stream, {
    headersSent: false,
    flushHeaders,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
  }) as unknown as ServerResponse;

  Object.defineProperty(res, 'statusCode', {
    get: () => statusCode,
    set: (v: number) => {
      statusCode = v;
    },
    enumerable: true,
    configurable: true,
  });

  return {
    res,
    flushHeaders,
    getStatus: () => statusCode,
    getHeaders: () => headers,
    getBody: () => Buffer.concat(chunks).toString('utf8'),
    isEnded: () => ended,
  };
}

describe('proxy hardening', () => {
  it('fetch-proxy enforces maxBodyBytes (413), strips stale content-length on content-encoding, and forwards nosniff', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(
      new Response('decompressed payload', {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'content-encoding': 'gzip',
          'content-length': '999',
          'x-content-type-options': 'nosniff',
        },
      }),
    );

    const handler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      maxBodyBytes: 8,
      fetch: fetchMock,
    });

    const tooLarge = await handler(
      new Request('http://app.local/test-cases', { method: 'POST', body: '123456789' }),
    );
    expect(tooLarge.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();

    const okRes = await handler(new Request('http://app.local/test-cases', { method: 'GET' }));
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('content-length')).toBeNull();
    expect(okRes.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('fetch-proxy streams /ai/chat, preserves x-vercel-ai-ui-message-stream, and cancels 5xx body', async () => {
    const encoder = new TextEncoder();
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(encoder.encode('data: {"delta":"hi"}\n\n'));
            controller.close();
          },
        }),
        {
          status: 200,
          headers: {
            'content-type': 'text/event-stream',
            'x-vercel-ai-ui-message-stream': 'v1',
          },
        },
      ),
    );

    const handler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    const chatRes = await handler(
      new Request('http://app.local/ai/chat', { method: 'POST', body: '{"messages":[]}' }),
    );
    expect(chatRes.status).toBe(200);
    expect(chatRes.headers.get('x-vercel-ai-ui-message-stream')).toBe('v1');
    expect(await chatRes.text()).toContain('hi');

    const cancelSpy = jest.fn(async () => undefined);
    const body500 = new ReadableStream<Uint8Array>({ cancel: cancelSpy });
    fetchMock.mockResolvedValueOnce(new Response(body500, { status: 500 }));
    const errRes = await handler(new Request('http://app.local/ai/chat', { method: 'POST', body: '{}' }));
    expect(errRes.status).toBe(502);
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('fetch-proxy sanitizes upstream SSE 4xx Content-Type to application/json', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(
      new Response('<script>alert(1)</script>', {
        status: 403,
        headers: { 'content-type': 'text/html' },
      }),
    );
    const handler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    const res = await handler(new Request('http://app.local/runs/run-1/events'));
    expect(res.status).toBe(403);
    expect(res.headers.get('content-type')).toBe('application/json');
  });

  it('node-proxy streams /ai/chat, recomputes Content-Length, enforces 413, and handles 5xx cancellation', async () => {
    const encoder = new TextEncoder();
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(encoder.encode('chunk-1'));
            controller.close();
          },
        }),
        {
          status: 200,
          headers: {
            'content-type': 'text/event-stream',
            'x-vercel-ai-ui-message-stream': 'v1',
            'x-content-type-options': 'nosniff',
          },
        },
      ),
    );

    const handler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      maxBodyBytes: 100,
      fetch: fetchMock,
    });

    const chatRes = createMockRes();
    await handler(
      Object.assign(Readable.from(['{"messages":[]}']), {
        method: 'POST',
        url: '/ai/chat',
        headers: { 'content-type': 'application/json' },
      }) as unknown as NodeProxyRequest,
      chatRes.res,
    );
    expect(chatRes.flushHeaders).toHaveBeenCalledTimes(1);
    expect(chatRes.getHeaders()['x-vercel-ai-ui-message-stream']).toBe('v1');
    expect(chatRes.getHeaders()['x-content-type-options']).toBe('nosniff');
    expect(chatRes.getBody()).toBe('chunk-1');

    fetchMock.mockResolvedValueOnce(
      new Response('hello world', {
        status: 200,
        headers: {
          'content-type': 'text/plain',
          'content-length': '9999',
        },
      }),
    );
    const getRes = createMockRes();
    await handler(
      Object.assign(Readable.from([]), {
        method: 'GET',
        url: '/health',
        headers: {},
      }) as unknown as NodeProxyRequest,
      getRes.res,
    );
    expect(getRes.getHeaders()['content-length']).toBe('11');
    expect(getRes.getBody()).toBe('hello world');

    const tooLargeRes = createMockRes();
    await handler(
      Object.assign(Readable.from([Buffer.alloc(101, 0x41)]), {
        method: 'POST',
        url: '/test-cases',
        headers: {},
      }) as unknown as NodeProxyRequest,
      tooLargeRes.res,
    );
    expect(tooLargeRes.getStatus()).toBe(413);

    const cancelSpy = jest.fn(async () => undefined);
    fetchMock.mockResolvedValueOnce(new Response(new ReadableStream({ cancel: cancelSpy }), { status: 503 }));
    const errRes = createMockRes();
    await handler(
      Object.assign(Readable.from([]), {
        method: 'GET',
        url: '/test-cases',
        headers: {},
      }) as unknown as NodeProxyRequest,
      errRes.res,
    );
    expect(errRes.getStatus()).toBe(503);
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('fetch-proxy covers pre-aborted client (499), SSE timeout/network/empty-body, non-SSE timeout/network/204, and getUserId UUID filtering', async () => {
    const abortedCtrl = new AbortController();
    abortedCtrl.abort('gone');
    const fetchNever = jest.fn<typeof fetch>();
    const preAbortHandler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchNever,
    });
    expect((await preAbortHandler(new Request('http://app.local/runs/r1/events', { signal: abortedCtrl.signal }))).status).toBe(499);
    expect((await preAbortHandler(new Request('http://app.local/test-cases', { signal: abortedCtrl.signal }))).status).toBe(499);
    expect(fetchNever).not.toHaveBeenCalled();

    const timeoutFetch = jest.fn<typeof fetch>().mockImplementation(async (_u, init) => {
      await new Promise((_r, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abort'))));
      return new Response('never');
    });
    const timeoutHandler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      timeoutMs: 15,
      sseConnectTimeoutMs: 15,
      fetch: timeoutFetch,
    });
    expect((await timeoutHandler(new Request('http://app.local/runs/r1/events'))).status).toBe(504);
    expect((await timeoutHandler(new Request('http://app.local/test-cases'))).status).toBe(504);

    const netHandler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: jest.fn<typeof fetch>().mockRejectedValue(new Error('ECONNREFUSED')),
    });
    expect((await netHandler(new Request('http://app.local/runs/r1/events'))).status).toBe(502);
    expect((await netHandler(new Request('http://app.local/test-cases'))).status).toBe(502);

    const emptySseHandler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: jest.fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 204, headers: { 'x-request-id': 'req-204' } }))
        .mockResolvedValueOnce(new Response('{}', { status: 200 })),
      getUserId: (req) => (req.url.includes('valid') ? '11111111-2222-3333-4444-555555555555' : 'not-a-uuid'),
    });
    expect((await emptySseHandler(new Request('http://app.local/runs/r1/events'))).status).toBe(502);
    const res204 = await emptySseHandler(new Request('http://app.local/test-cases?valid=1'));
    expect(res204.status).toBe(204);
    expect(res204.headers.get('x-request-id')).toBe('req-204');
    expect((await emptySseHandler(new Request('http://app.local/test-cases?invalid=1'))).status).toBe(200);
  });

  it('fetch-proxy covers Content-Length fast-reject 413, SSE heartbeat enqueue, and maxDuration close', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async () => {
      const stream = new ReadableStream<Uint8Array>({
        start() {
          // stay open until maxDuration closes
        },
      });
      return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    });

    const handler = createFetchProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      maxBodyBytes: 10,
      sseHeartbeatMs: 15,
      sseMaxDurationMs: 40,
      fetch: fetchMock,
    });

    const fast413 = await handler(
      new Request('http://app.local/test-cases', {
        method: 'POST',
        headers: { 'content-length': '999' },
        body: 'hi',
      }),
    );
    expect(fast413.status).toBe(413);

    const sseRes = await handler(new Request('http://app.local/runs/r1/events'));
    expect(sseRes.status).toBe(200);
    const text = await sseRes.text();
    expect(text).toContain(': ping');
  });

  it('node-proxy covers SSE timeout/network/empty/5xx, non-SSE timeout/network/204, pre-parsed Buffer/string 413, and heartbeat', async () => {
    const timeoutFetch = jest.fn<typeof fetch>().mockImplementation(async (_u, init) => {
      await new Promise((_r, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abort'))));
      return new Response('never');
    });
    const timeoutHandler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      timeoutMs: 15,
      sseConnectTimeoutMs: 15,
      maxBodyBytes: 10,
      fetch: timeoutFetch,
    });

    const sse504 = createMockRes();
    await timeoutHandler(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      sse504.res,
    );
    expect(sse504.getStatus()).toBe(504);

    const json504 = createMockRes();
    await timeoutHandler(
      Object.assign(Readable.from([]), { method: 'GET', url: '/test-cases', headers: {} }) as unknown as NodeProxyRequest,
      json504.res,
    );
    expect(json504.getStatus()).toBe(504);

    const buf413 = createMockRes();
    await timeoutHandler(
      Object.assign(Readable.from([]), {
        method: 'POST',
        url: '/test-cases',
        headers: {},
        body: Buffer.alloc(11, 0x41),
      }) as unknown as NodeProxyRequest,
      buf413.res,
    );
    expect(buf413.getStatus()).toBe(413);

    const str413 = createMockRes();
    await timeoutHandler(
      Object.assign(Readable.from([]), {
        method: 'POST',
        url: '/test-cases',
        headers: {},
        body: '0123456789abcdef',
      }) as unknown as NodeProxyRequest,
      str413.res,
    );
    expect(str413.getStatus()).toBe(413);

    const netHandler = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: jest.fn<typeof fetch>().mockRejectedValue(new Error('boom')),
    });
    const sse502 = createMockRes();
    await netHandler(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      sse502.res,
    );
    expect(sse502.getStatus()).toBe(502);

    const json502 = createMockRes();
    await netHandler(
      Object.assign(Readable.from([]), { method: 'GET', url: '/test-cases', headers: {} }) as unknown as NodeProxyRequest,
      json502.res,
    );
    expect(json502.getStatus()).toBe(502);

    const emptyAnd204 = createNodeProxyHandler({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      sseHeartbeatMs: 15,
      sseMaxDurationMs: 40,
      fetch: jest.fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(null, { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 500 }))
        .mockResolvedValueOnce(new Response('denied', { status: 403, headers: { 'content-type': 'text/html' } }))
        .mockResolvedValueOnce(new Response(null, { status: 204 }))
        .mockImplementationOnce(async (_u, init) => {
          const s = new ReadableStream<Uint8Array>({
            start(controller) {
              init?.signal?.addEventListener('abort', () => {
                try {
                  controller.close();
                } catch {
                  // already closed
                }
              });
            },
          });
          return new Response(s, { status: 200 });
        }),
    });
    const emptyRes = createMockRes();
    await emptyAnd204(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      emptyRes.res,
    );
    expect(emptyRes.getStatus()).toBe(502);

    const sse500 = createMockRes();
    await emptyAnd204(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      sse500.res,
    );
    expect(sse500.getStatus()).toBe(502);

    const sse403 = createMockRes();
    await emptyAnd204(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      sse403.res,
    );
    expect(sse403.getStatus()).toBe(403);
    expect(sse403.getHeaders()['content-type']).toBe('application/json');

    const res204 = createMockRes();
    await emptyAnd204(
      Object.assign(Readable.from([]), { method: 'DELETE', url: '/test-cases/1', headers: {} }) as unknown as NodeProxyRequest,
      res204.res,
    );
    expect(res204.getStatus()).toBe(204);

    const hbRes = createMockRes();
    await emptyAnd204(
      Object.assign(Readable.from([]), { method: 'GET', url: '/runs/r1/events', headers: {} }) as unknown as NodeProxyRequest,
      hbRes.res,
    );
    expect(hbRes.getBody()).toContain(': ping');
  });
});
