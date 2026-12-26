import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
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
const DEFAULT_MAX_BODY_BYTES = 5 * 1024 * 1024;
const ATTACHMENT_MAX_BODY_BYTES = 15 * 1024 * 1024;
class BodyTooLargeError extends Error {
    constructor(maxBytes) {
        super(`request body exceeds maximum allowed size of ${maxBytes} bytes`);
        this.name = 'BodyTooLargeError';
    }
}
async function readRawBody(req, maxBodyBytes) {
    if (req.body !== undefined) {
        if (Buffer.isBuffer(req.body)) {
            if (req.body.byteLength > maxBodyBytes) {
                throw new BodyTooLargeError(maxBodyBytes);
            }
            return req.body;
        }
        const out = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        if (Buffer.byteLength(out, 'utf8') > maxBodyBytes) {
            throw new BodyTooLargeError(maxBodyBytes);
        }
        return out;
    }
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        total += buf.length;
        if (total > maxBodyBytes) {
            throw new BodyTooLargeError(maxBodyBytes);
        }
        chunks.push(buf);
    }
    if (chunks.length === 0)
        return undefined;
    return Buffer.concat(chunks);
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
                    redirect: 'manual',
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
                    void upstream.body?.cancel().catch(() => undefined);
                    if (upstream.status === 503) {
                        writeJson(res, 503, { message: 'eval-svc is temporarily unavailable', upstreamStatus: 503 });
                    }
                    else {
                        writeJson(res, 502, { message: `eval-svc returned ${upstream.status}`, upstreamStatus: upstream.status });
                    }
                    return;
                }
                const errText = await upstream.text().catch(() => '');
                const upstreamCt = upstream.headers.get('content-type') ?? 'application/json';
                const safeCt = upstreamCt.includes('application/json') || upstreamCt.startsWith('text/plain')
                    ? upstreamCt
                    : 'application/json';
                res.statusCode = upstream.status;
                res.setHeader('Content-Type', safeCt);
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
                    try {
                        res.write(': ping\n\n');
                    }
                    catch {
                        cleanup();
                    }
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
        const isStreaming = isStreamingChatPath(guard.path);
        const effectiveMaxBodyBytes = options.maxBodyBytes ??
            (guard.path === '/attachments' ? ATTACHMENT_MAX_BODY_BYTES : DEFAULT_MAX_BODY_BYTES);
        const timeoutCtrl = new AbortController();
        const timer = setTimeout(() => timeoutCtrl.abort('timeout'), isStreaming ? Math.max(timeoutMs, 120_000) : timeoutMs);
        const onClientClose = () => {
            if (!res.writableEnded)
                timeoutCtrl.abort('client-closed');
        };
        if (typeof res.once === 'function') {
            res.once('close', onClientClose);
        }
        const cleanupAbort = () => {
            clearTimeout(timer);
            if (typeof res.off === 'function') {
                res.off('close', onClientClose);
            }
            else if (typeof res.removeListener === 'function') {
                res.removeListener('close', onClientClose);
            }
        };
        const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
        let rawBody;
        if (hasBody) {
            try {
                rawBody = await readRawBody(req, effectiveMaxBodyBytes);
            }
            catch (err) {
                cleanupAbort();
                if (err instanceof BodyTooLargeError) {
                    writeJson(res, 413, { message: err.message });
                    return;
                }
                throw err;
            }
        }
        if (rawBody !== undefined && !upstreamHeaders.has('Content-Type')) {
            upstreamHeaders.set('Content-Type', 'application/json');
        }
        let upstream;
        try {
            upstream = await fetchImpl(targetUrl, {
                method,
                headers: upstreamHeaders,
                body: Buffer.isBuffer(rawBody) ? new Uint8Array(rawBody) : rawBody,
                redirect: 'manual',
                signal: timeoutCtrl.signal,
            });
        }
        catch {
            cleanupAbort();
            if (timeoutCtrl.signal.reason === 'client-closed') {
                return;
            }
            if (timeoutCtrl.signal.reason === 'timeout') {
                writeJson(res, 504, { message: 'eval-svc timed out' });
                return;
            }
            writeJson(res, 502, { message: 'eval-svc is unreachable' });
            return;
        }
        if (upstream.status >= 500) {
            cleanupAbort();
            void upstream.body?.cancel().catch(() => undefined);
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
        if (upstream.status === 204 || !upstream.body) {
            cleanupAbort();
            res.end();
            return;
        }
        if (isStreaming && typeof res.write === 'function') {
            if (typeof res.flushHeaders === 'function') {
                res.flushHeaders();
            }
            try {
                await pipeline(Readable.fromWeb(upstream.body), res);
            }
            catch {
                if (!res.writableEnded) {
                    res.end();
                }
            }
            finally {
                cleanupAbort();
            }
            return;
        }
        try {
            const buf = Buffer.from(await upstream.arrayBuffer());
            res.setHeader('Content-Length', String(buf.byteLength));
            res.end(buf);
        }
        finally {
            cleanupAbort();
        }
    };
}
