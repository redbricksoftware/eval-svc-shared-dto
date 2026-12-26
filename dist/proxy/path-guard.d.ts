export type PathGuardResult = {
    ok: true;
    path: string;
    isSse: boolean;
} | {
    ok: false;
    status: 400 | 403;
    message: string;
};
/**
 * Strips an optional mount prefix (on a `/` segment boundary), decodes
 * percent-encoding, rejects double-encoding / query / fragment / backslash /
 * control-char smuggling, normalizes dot segments, and blocks `/internal`.
 */
export declare function validateAndStripProxyPath(rawPathname: string, stripPrefix?: string, blockedPrefixes?: readonly string[]): PathGuardResult;
export declare function isSseRunEventsPath(path: string): boolean;
export declare function isStreamingChatPath(path: string): boolean;
export declare function isUuid(value: string | null | undefined): value is string;
export interface EvalSvcProxyBaseOptions {
    /** Internal base URL of eval-svc, e.g. `http://eval-svc:3002`. */
    baseUrl: string;
    /** Shared `EVAL_INTERNAL_TOKEN` injected as `Authorization: Bearer <token>`. */
    internalToken: string;
    /** Mount prefix to strip from inbound request paths, e.g. `/admin/eval-svc`. */
    stripPrefix?: string;
    /** Additional normalized path prefixes to block with 403 (default: `['/internal']`). */
    blockedPrefixes?: readonly string[];
    /** Timeout (ms) for standard JSON requests (default 15_000). */
    timeoutMs?: number;
    /** Maximum inbound request body size in bytes for Node proxy (default 5 MiB). */
    maxBodyBytes?: number;
    /** Connect timeout (ms) for SSE streams (default 10_000). */
    sseConnectTimeoutMs?: number;
    /** Heartbeat comment interval (ms) for SSE streams (default 25_000). */
    sseHeartbeatMs?: number;
    /** Max SSE stream duration (ms) before forced close (default 1_800_000). */
    sseMaxDurationMs?: number;
    /** Optional fetch implementation override (useful for tests). */
    fetch?: typeof globalThis.fetch;
}
