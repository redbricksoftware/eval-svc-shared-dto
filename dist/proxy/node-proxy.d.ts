import type { IncomingMessage, ServerResponse } from 'node:http';
import { type EvalSvcProxyBaseOptions } from './path-guard.js';
export interface NodeProxyRequest extends IncomingMessage {
    /** Pre-parsed body when mounted behind Express `express.json()` or NestJS. */
    body?: unknown;
    /** Optional Express originalUrl/path fallback. */
    originalUrl?: string;
}
export interface NodeProxyHandlerOptions extends EvalSvcProxyBaseOptions {
    /**
     * Optional user identity hook for audit attribution (`X-Kf-User-Id`).
     * Return a valid RFC-4122 UUID, or `null`/`undefined` to omit.
     */
    getUserId?: (req: NodeProxyRequest) => string | null | undefined | Promise<string | null | undefined>;
}
/**
 * Node.js `(req, res) => Promise<void>` reverse-proxy handler compatible with
 * Express, NestJS, Fastify (raw reply), and plain `node:http` servers.
 *
 * Always wrap this handler in your own authentication/authorization guard.
 */
export declare function createNodeProxyHandler(options: NodeProxyHandlerOptions): (req: NodeProxyRequest, res: ServerResponse) => Promise<void>;
