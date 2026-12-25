import { isUuid, validateAndStripProxyPath, } from './path-guard.js';
const SAFE_RESPONSE_HEADERS = [
    'content-type',
    'content-length',
    'cache-control',
    'etag',
    'content-disposition',
    'location',
    'x-request-id',
    'retry-after',
];
function jsonError(status, message, extra) {
    return new Response(JSON.stringify({ message, ...extra }), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}
/**
 * Web-standard `(Request) => Promise<Response>` reverse-proxy handler for
 * Next.js App Router, Remix, Edge, Bun, or Deno backends.
 *
 * Always wrap this handler in your own authentication/authorization guard.
 */
export function createFetchProxyHandler(options) {
    const baseUrl = options.baseUrl.replace(/\/+$/, '');
    const fetchImpl = options.fetch ?? globalThis.fetch;
    const timeoutMs = options.timeoutMs ?? 15_000;
    const sseConnectTimeoutMs = options.sseConnectTimeoutMs ?? 10_000;
    const sseHeartbeatMs = options.sseHeartbeatMs ?? 25_000;
    const sseMaxDurationMs = options.sseMaxDurationMs ?? 1_800_000;
    return async function handleEvalSvcProxy(request) {
        const reqUrl = new URL(request.url);
        const guard = validateAndStripProxyPath(reqUrl.pathname, options.stripPrefix);
        if (!guard.ok) {
            return jsonError(guard.status, guard.message);
        }
        const upstreamHeaders = new Headers();
        upstreamHeaders.set('Authorization', `Bearer ${options.internalToken}`);
        const contentType = request.headers.get('content-type');
        if (contentType)
            upstreamHeaders.set('Content-Type', contentType);
        const accept = request.headers.get('accept');
        if (accept)
            upstreamHeaders.set('Accept', accept);
        if (options.getUserId) {
            const uid = await options.getUserId(request);
            if (isUuid(uid))
                upstreamHeaders.set('X-Kf-User-Id', uid);
        }
        const method = request.method.toUpperCase();
        const targetUrl = `${baseUrl}${guard.path}${reqUrl.search}`;
        if (guard.isSse) {
            const upstreamCtrl = new AbortController();
            const onClientAbort = () => upstreamCtrl.abort();
            if (request.signal.aborted) {
                return new Response(null, { status: 499 });
            }
            request.signal.addEventListener('abort', onClientAbort, { once: true });
            const connectTimer = setTimeout(() => upstreamCtrl.abort('connect-timeout'), sseConnectTimeoutMs);
            let upstream;
            try {
                upstream = await fetchImpl(targetUrl, {
                    method,
                    headers: upstreamHeaders,
                    redirect: 'manual',
                    signal: upstreamCtrl.signal,
                });
            }
            catch {
                clearTimeout(connectTimer);
                request.signal.removeEventListener('abort', onClientAbort);
                if (upstreamCtrl.signal.reason === 'connect-timeout') {
                    return jsonError(504, 'eval-svc timed out');
                }
                return jsonError(502, 'eval-svc is unreachable');
            }
            clearTimeout(connectTimer);
            if (!upstream.ok) {
                request.signal.removeEventListener('abort', onClientAbort);
                if (upstream.status >= 500) {
                    return upstream.status === 503
                        ? jsonError(503, 'eval-svc is temporarily unavailable', { upstreamStatus: 503 })
                        : jsonError(502, `eval-svc returned ${upstream.status}`, { upstreamStatus: upstream.status });
                }
                const errBody = await upstream.text().catch(() => '');
                return new Response(errBody || JSON.stringify({ message: `eval-svc returned ${upstream.status}` }), {
                    status: upstream.status,
                    headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' },
                });
            }
            if (!upstream.body) {
                request.signal.removeEventListener('abort', onClientAbort);
                return jsonError(502, 'eval-svc SSE response had no body');
            }
            const reader = upstream.body.getReader();
            const encoder = new TextEncoder();
            let heartbeatTimer;
            let maxDurationTimer;
            let closed = false;
            const cleanup = () => {
                if (closed)
                    return;
                closed = true;
                if (heartbeatTimer !== undefined)
                    clearInterval(heartbeatTimer);
                if (maxDurationTimer !== undefined)
                    clearTimeout(maxDurationTimer);
                request.signal.removeEventListener('abort', onClientAbort);
                upstreamCtrl.abort();
            };
            const stream = new ReadableStream({
                start(controller) {
                    heartbeatTimer = setInterval(() => {
                        if (!closed) {
                            try {
                                controller.enqueue(encoder.encode(': ping\n\n'));
                            }
                            catch {
                                cleanup();
                            }
                        }
                    }, sseHeartbeatMs);
                    maxDurationTimer = setTimeout(() => {
                        cleanup();
                        try {
                            controller.close();
                        }
                        catch {
                            // already closed
                        }
                    }, sseMaxDurationMs);
                    void (async () => {
                        try {
                            while (!closed) {
                                const { value, done } = await reader.read();
                                if (done)
                                    break;
                                controller.enqueue(value);
                            }
                            if (!closed)
                                controller.close();
                        }
                        catch {
                            if (!closed)
                                controller.error(new Error('eval-svc SSE stream error'));
                        }
                        finally {
                            cleanup();
                            reader.releaseLock();
                        }
                    })();
                },
                cancel() {
                    cleanup();
                    void reader.cancel().catch(() => undefined);
                },
            });
            return new Response(stream, {
                status: upstream.status,
                headers: {
                    'Content-Type': 'text/event-stream',
                    'Cache-Control': 'no-cache',
                    Connection: 'keep-alive',
                    'X-Accel-Buffering': 'no',
                },
            });
        }
        const timeoutCtrl = new AbortController();
        const timer = setTimeout(() => timeoutCtrl.abort('timeout'), timeoutMs);
        const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
        let body;
        if (hasBody) {
            const buf = await request.arrayBuffer();
            if (buf.byteLength > 0)
                body = buf;
        }
        let upstream;
        try {
            upstream = await fetchImpl(targetUrl, {
                method,
                headers: upstreamHeaders,
                body,
                redirect: 'manual',
                signal: timeoutCtrl.signal,
            });
        }
        catch {
            clearTimeout(timer);
            if (timeoutCtrl.signal.reason === 'timeout') {
                return jsonError(504, 'eval-svc timed out');
            }
            return jsonError(502, 'eval-svc is unreachable');
        }
        clearTimeout(timer);
        if (upstream.status >= 500) {
            return upstream.status === 503
                ? jsonError(503, 'eval-svc is temporarily unavailable', { upstreamStatus: 503 })
                : jsonError(502, `eval-svc returned ${upstream.status}`, { upstreamStatus: upstream.status });
        }
        const outHeaders = new Headers();
        for (const h of SAFE_RESPONSE_HEADERS) {
            const val = upstream.headers.get(h);
            if (val)
                outHeaders.set(h, val);
        }
        if (upstream.status === 204) {
            return new Response(null, { status: 204, headers: outHeaders });
        }
        return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
    };
}
