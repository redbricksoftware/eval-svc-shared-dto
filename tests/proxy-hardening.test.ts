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
});
