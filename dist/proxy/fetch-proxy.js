import { isStreamingChatPath, isUuid, validateAndStripProxyPath, } from './path-guard.js';
const SAFE_RESPONSE_HEADERS = [
    'content-type',
    'cache-control',
    'etag',
    'content-disposition',
    'location',
    'x-request-id',
    'x-content-type-options',
    'x-vercel-ai-ui-message-stream',
    'x-accel-buffering',
    'retry-after',
];
const DEFAULT_MAX_BODY_BYTES = 5 * 1024 * 1024;
const ATTACHMENT_MAX_BODY_BYTES = 15 * 1024 * 1024;
async function readRequestBodyBounded(request, maxBodyBytes) {
    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader !== null && /^\d+$/.test(contentLengthHeader.trim())) {
        if (Number(contentLengthHeader.trim()) > maxBodyBytes) {
            return { ok: false };
        }
    }
    if (request.body === null) {
        const buf = new Uint8Array(await request.arrayBuffer());
        if (buf.byteLength > maxBodyBytes) {
            return { ok: false };
        }
        return { ok: true, body: buf.byteLength === 0 ? undefined : buf };
    }
    const reader = request.body.getReader();
    const chunks = [];
    let total = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done)
                break;
            if (value) {
                total += value.byteLength;
                if (total > maxBodyBytes) {
                    await reader.cancel('payload-too-large').catch(() => undefined);
                    return { ok: false };
                }
                chunks.push(value);
            }
        }
    }
    finally {
        reader.releaseLock();
    }
    if (total === 0)
        return { ok: true, body: undefined };
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return { ok: true, body: merged };
}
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
                    void upstream.body?.cancel().catch(() => undefined);
                    return upstream.status === 503
                        ? jsonError(503, 'eval-svc is temporarily unavailable', { upstreamStatus: 503 })
                        : jsonError(502, `eval-svc returned ${upstream.status}`, { upstreamStatus: upstream.status });
                }
                const errBody = await upstream.text().catch(() => '');
                const upstreamCt = upstream.headers.get('content-type') ?? 'application/json';
                const safeCt = upstreamCt.includes('application/json') || upstreamCt.startsWith('text/plain')
                    ? upstreamCt
                    : 'application/json';
                return new Response(errBody || JSON.stringify({ message: `eval-svc returned ${upstream.status}` }), {
                    status: upstream.status,
                    headers: { 'Content-Type': safeCt },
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
        const isStreaming = isStreamingChatPath(guard.path);
        const effectiveMaxBodyBytes = options.maxBodyBytes ??
            (guard.path === '/attachments' ? ATTACHMENT_MAX_BODY_BYTES : DEFAULT_MAX_BODY_BYTES);
        const timeoutCtrl = new AbortController();
        const timer = setTimeout(() => timeoutCtrl.abort('timeout'), isStreaming ? Math.max(timeoutMs, 120_000) : timeoutMs);
        const onClientAbort = () => timeoutCtrl.abort(request.signal.reason ?? 'client-closed');
        if (request.signal.aborted) {
            clearTimeout(timer);
            return new Response(null, { status: 499 });
        }
        request.signal.addEventListener('abort', onClientAbort, { once: true });
        const cleanupAbort = () => {
            clearTimeout(timer);
            request.signal.removeEventListener('abort', onClientAbort);
        };
        const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
        let body;
        if (hasBody) {
            let read;
            try {
                read = await readRequestBodyBounded(request, effectiveMaxBodyBytes);
            }
            catch (err) {
                cleanupAbort();
                throw err;
            }
            if (!read.ok) {
                cleanupAbort();
                return jsonError(413, `request body exceeds maximum allowed size of ${effectiveMaxBodyBytes} bytes`);
            }
            if (read.body) {
                body = read.body.buffer.slice(read.body.byteOffset, read.body.byteOffset + read.body.byteLength);
            }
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
            cleanupAbort();
            if (timeoutCtrl.signal.reason === 'timeout') {
                return jsonError(504, 'eval-svc timed out');
            }
            return jsonError(502, 'eval-svc is unreachable');
        }
        if (!isStreaming) {
            cleanupAbort();
        }
        if (upstream.status >= 500) {
            cleanupAbort();
            void upstream.body?.cancel().catch(() => undefined);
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
        if (!upstream.headers.get('content-encoding')) {
            const cl = upstream.headers.get('content-length');
            if (cl)
                outHeaders.set('content-length', cl);
        }
        if (upstream.status === 204) {
            cleanupAbort();
            return new Response(null, { status: 204, headers: outHeaders });
        }
        if (!isStreaming || !upstream.body) {
            cleanupAbort();
            return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
        }
        const reader = upstream.body.getReader();
        const stream = new ReadableStream({
            async pull(controller) {
                try {
                    const { done, value } = await reader.read();
                    if (done) {
                        cleanupAbort();
                        controller.close();
                        return;
                    }
                    controller.enqueue(value);
                }
                catch (err) {
                    cleanupAbort();
                    controller.error(err);
                }
            },
            async cancel(reason) {
                try {
                    await reader.cancel(reason);
                }
                finally {
                    cleanupAbort();
                }
            },
        });
        return new Response(stream, { status: upstream.status, headers: outHeaders });
    };
}
