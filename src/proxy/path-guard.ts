const SSE_PATH_PATTERN = /^\/runs\/[^/]+\/events$/;
const STREAMING_CHAT_PATTERN = /^\/ai\/chat$/;
const DEFAULT_BLOCKED_PREFIXES = ['/internal'] as const;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORBIDDEN_DECODED_LITERAL_CHARS = /[%?#\\]/;

function hasForbiddenDecodedChar(value: string): boolean {
  if (FORBIDDEN_DECODED_LITERAL_CHARS.test(value)) {
    return true;
  }
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export type PathGuardResult =
  | { ok: true; path: string; isSse: boolean }
  | { ok: false; status: 400 | 403; message: string };

/**
 * Pure POSIX-style path normalization so this module runs identically in Node
 * and Edge runtimes (no `node:path` import required).
 */
function normalizePosixPath(input: string): string {
  const isAbs = input.startsWith('/');
  const segments: string[] = [];
  for (const part of input.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (segments.length > 0) segments.pop();
      continue;
    }
    segments.push(part);
  }
  const joined = segments.join('/');
  return isAbs ? `/${joined}` : joined || '/';
}

/**
 * Strips an optional mount prefix (on a `/` segment boundary), decodes
 * percent-encoding, rejects double-encoding / query / fragment / backslash /
 * control-char smuggling, normalizes dot segments, and blocks `/internal`.
 */
export function validateAndStripProxyPath(
  rawPathname: string,
  stripPrefix?: string,
  blockedPrefixes: readonly string[] = DEFAULT_BLOCKED_PREFIXES,
): PathGuardResult {
  const normalizedPrefix = stripPrefix ? stripPrefix.replace(/\/+$/, '') : '';
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return { ok: false, status: 400, message: 'malformed path encoding' };
  }

  if (hasForbiddenDecodedChar(decoded)) {
    return { ok: false, status: 400, message: 'forbidden character or nested encoding in path' };
  }

  let normalized = normalizePosixPath(decoded.startsWith('/') ? decoded : `/${decoded}`);
  if (normalizedPrefix) {
    const cleanPrefix = normalizePosixPath(normalizedPrefix.startsWith('/') ? normalizedPrefix : `/${normalizedPrefix}`);
    if (normalized === cleanPrefix) {
      normalized = '/';
    } else if (normalized.startsWith(`${cleanPrefix}/`)) {
      normalized = normalized.slice(cleanPrefix.length);
    }
  }
  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }

  const lower = normalized.toLowerCase();
  for (const rawBlocked of blockedPrefixes) {
    const blocked = (rawBlocked.replace(/\/+$/, '') || '/').toLowerCase();
    if (lower === blocked || lower.startsWith(`${blocked}/`)) {
      return { ok: false, status: 403, message: 'internal paths are not proxied' };
    }
  }

  return { ok: true, path: normalized, isSse: SSE_PATH_PATTERN.test(normalized) };
}

export function isSseRunEventsPath(path: string): boolean {
  return SSE_PATH_PATTERN.test(path);
}

export function isStreamingChatPath(path: string): boolean {
  return STREAMING_CHAT_PATTERN.test(path);
}

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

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
