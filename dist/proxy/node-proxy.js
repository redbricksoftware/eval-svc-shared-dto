import { isUuid, validateAndStripProxyPath, } from './path-guard.js';
const SAFE_RESPONSE_HEADERS = ['content-type', 'location', 'x-request-id', 'retry-after'];
function writeJson(res, status, payload) {
    if (res.headersSent) {
        res.end();
        return;
    }
    const body = JSON.stringify(payload);
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(body);
}
async function readRawBody(req) {
    if (req.body !== undefined) {
        if (typeof req.body === 'string')
            return req.body;
        if (Buffer.isBuffer(req.body))
            return req.body.toString('utf8');
        return JSON.stringify(req.body);
    }
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    if (chunks.length === 0)
        return undefined;
    return Buffer.concat(chunks).toString('utf8');
}
/**
 * Node.js `(req, res) => Promise<void>` reverse-proxy handler compatible with
 * Express, NestJS, Fastify (raw reply), and plain `node:http` servers.
 *
 * Always wrap this handler in your own authentication/authorization guard.
 */
export function createNodeProxyHandler(options) {
    const baseUrl = options.baseUrl.replace(/\/+$/, '');
    const fetchImpl = options.fetch ?? globalThis.fetch;
    const timeoutMs = options.timeoutMs ?? 15_000;
    const sseConnectTimeoutMs = options.sseConnectTimeoutMs ?? 10_000;
    const sseHeartbeatMs = options.sseHeartbeatMs ?? 25_000;
    const sseMaxDurationMs = options.sseMaxDurationMs ?? 1_800_000;
    return async function handleEvalSvcNodeProxy(req, res) {
        const rawUrl = req.originalUrl ?? req.url ?? '/';
        const qIndex = rawUrl.indexOf('?');
        const pathname = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex);
        const search = qIndex === -1 ? '' : rawUrl.slice(qIndex);
        const guard = validateAndStripProxyPath(pathname, options.stripPrefix);
        if (!guard.ok) {
            writeJson(res, guard.status, { message: guard.message });
            return;
        }
        const upstreamHeaders = new Headers();
        upstreamHeaders.set('Authorization', `Bearer ${options.internalToken}`);
        const contentType = req.headers['content-type'];
        if (typeof contentType === 'string')
            upstreamHeaders.set('Content-Type', contentType);
        const accept = req.headers['accept'];
        if (typeof accept === 'string')
            upstreamHeaders.set('Accept', accept);
        if (options.getUserId) {
            const uid = await options.getUserId(req);
            if (isUuid(uid))
                upstreamHeaders.set('X-Kf-User-Id', uid);
        }
        const method = (req.method ?? 'GET').toUpperCase();
        const targetUrl = `${baseUrl}${guard.path}${search}`;
        if (guard.isSse) {
            const upstreamCtrl = new AbortController();
            const onClose = () => upstreamCtrl.abort();
            res.on('close', onClose);
            if (res.destroyed) {
                res.off('close', onClose);
                return;
            }
            const connectTimer = setTimeout(() => upstreamCtrl.abort('connect-timeout'), sseConnectTimeoutMs);
            let upstream;
            try {
                upstream = await fetchImpl(targetUrl, {
                    method,
                    headers: upstreamHeaders,
                    signal: upstreamCtrl.signal,
                });
            }
            catch {
                clearTimeout(connectTimer);
                res.off('close', onClose);
                if (upstreamCtrl.signal.reason === 'connect-timeout') {
                    writeJson(res, 504, { message: 'eval-svc timed out' });
                    return;
                }
                if (!res.destroyed)
                    writeJson(res, 502, { message: 'eval-svc is unreachable' });
                return;
            }
            clearTimeout(connectTimer);
            if (!upstream.ok) {
                res.off('close', onClose);
                if (upstream.status >= 500) {
                    if (upstream.status === 503) {
                        writeJson(res, 503, { message: 'eval-svc is temporarily unavailable', upstreamStatus: 503 });
                    }
                    else {
                        writeJson(res, 502, { message: `eval-svc returned ${upstream.status}`, upstreamStatus: upstream.status });
                    }
                    return;
                }
                const errText = await upstream.text().catch(() => '');
                res.statusCode = upstream.status;
                res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json');
                res.end(errText || JSON.stringify({ message: `eval-svc returned ${upstream.status}` }));
                return;
            }
            if (!upstream.body) {
                res.off('close', onClose);
                writeJson(res, 502, { message: 'eval-svc SSE response had no body' });
                return;
            }
            res.statusCode = upstream.status;
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders();
            const heartbeatTimer = setInterval(() => {
                if (!res.writableEnded && !res.destroyed) {
                    res.write(': ping\n\n');
                }
            }, sseHeartbeatMs);
            const maxDurationTimer = setTimeout(() => {
                cleanup();
                if (!res.writableEnded)
                    res.end();
            }, sseMaxDurationMs);
            let cleaned = false;
            const cleanup = () => {
                if (cleaned)
                    return;
                cleaned = true;
                clearInterval(heartbeatTimer);
                clearTimeout(maxDurationTimer);
                res.off('close', onClose);
                upstreamCtrl.abort();
            };
            const reader = upstream.body.getReader();
            try {
                while (!cleaned && !res.destroyed) {
                    const { value, done } = await reader.read();
                    if (done)
                        break;
                    if (!res.writableEnded)
                        res.write(Buffer.from(value));
                }
                if (!res.writableEnded && !res.destroyed)
                    res.end();
            }
            catch {
                if (!res.writableEnded && !res.destroyed)
                    res.destroy();
            }
            finally {
                cleanup();
                reader.releaseLock();
            }
            return;
        }
        const timeoutCtrl = new AbortController();
        const timer = setTimeout(() => timeoutCtrl.abort('timeout'), timeoutMs);
        const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
        const rawBody = hasBody ? await readRawBody(req) : undefined;
        if (rawBody !== undefined && !upstreamHeaders.has('Content-Type')) {
            upstreamHeaders.set('Content-Type', 'application/json');
        }
        let upstream;
        try {
            upstream = await fetchImpl(targetUrl, {
                method,
                headers: upstreamHeaders,
                body: rawBody,
                signal: timeoutCtrl.signal,
            });
        }
        catch {
            clearTimeout(timer);
            if (timeoutCtrl.signal.reason === 'timeout') {
                writeJson(res, 504, { message: 'eval-svc timed out' });
                return;
            }
            writeJson(res, 502, { message: 'eval-svc is unreachable' });
            return;
        }
        clearTimeout(timer);
        if (upstream.status >= 500) {
            if (upstream.status === 503) {
                writeJson(res, 503, { message: 'eval-svc is temporarily unavailable', upstreamStatus: 503 });
            }
            else {
                writeJson(res, 502, { message: `eval-svc returned ${upstream.status}`, upstreamStatus: upstream.status });
            }
            return;
        }
        res.statusCode = upstream.status;
        for (const h of SAFE_RESPONSE_HEADERS) {
            const val = upstream.headers.get(h);
            if (val)
                res.setHeader(h, val);
        }
        if (upstream.status === 204) {
            res.end();
            return;
        }
        const buf = Buffer.from(await upstream.arrayBuffer());
        res.end(buf);
    };
}
