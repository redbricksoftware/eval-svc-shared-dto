import { type EvalSvcProxyBaseOptions } from './path-guard.js';
export interface FetchProxyHandlerOptions extends EvalSvcProxyBaseOptions {
    /**
     * Optional user identity hook for audit attribution (`X-Kf-User-Id`).
     * Return a valid RFC-4122 UUID, or `null`/`undefined` to omit.
     */
    getUserId?: (request: Request) => string | null | undefined | Promise<string | null | undefined>;
}
/**
 * Web-standard `(Request) => Promise<Response>` reverse-proxy handler for
 * Next.js App Router, Remix, Edge, Bun, or Deno backends.
 *
 * Always wrap this handler in your own authentication/authorization guard.
 */
export declare function createFetchProxyHandler(options: FetchProxyHandlerOptions): (request: Request) => Promise<Response>;
