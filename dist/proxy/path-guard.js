const SSE_PATH_PATTERN = /\/runs\/[^/]+\/events$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORBIDDEN_DECODED_LITERAL_CHARS = /[%?#\\]/;
function hasForbiddenDecodedChar(value) {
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
/**
 * Pure POSIX-style path normalization so this module runs identically in Node
 * and Edge runtimes (no `node:path` import required).
 */
function normalizePosixPath(input) {
    const isAbs = input.startsWith('/');
    const segments = [];
    for (const part of input.split('/')) {
        if (part === '' || part === '.')
            continue;
        if (part === '..') {
            if (segments.length > 0)
                segments.pop();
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
export function validateAndStripProxyPath(rawPathname, stripPrefix) {
    let stripped = rawPathname;
    if (stripPrefix) {
        const normalizedPrefix = stripPrefix.replace(/\/+$/, '');
        if (normalizedPrefix) {
            if (stripped === normalizedPrefix) {
                stripped = '/';
            }
            else if (stripped.startsWith(`${normalizedPrefix}/`)) {
                stripped = stripped.slice(normalizedPrefix.length);
            }
        }
    }
    if (!stripped || !stripped.startsWith('/')) {
        stripped = stripped ? `/${stripped}` : '/';
    }
    let decoded;
    try {
        decoded = decodeURIComponent(stripped);
    }
    catch {
        return { ok: false, status: 400, message: 'malformed path encoding' };
    }
    if (hasForbiddenDecodedChar(decoded)) {
        return { ok: false, status: 400, message: 'forbidden character or nested encoding in path' };
    }
    const normalized = normalizePosixPath(decoded);
    const lower = normalized.toLowerCase();
    if (lower === '/internal' || lower.startsWith('/internal/')) {
        return { ok: false, status: 403, message: 'internal paths are not proxied' };
    }
    return { ok: true, path: normalized, isSse: SSE_PATH_PATTERN.test(normalized) };
}
export function isSseRunEventsPath(path) {
    return SSE_PATH_PATTERN.test(path);
}
export function isUuid(value) {
    return typeof value === 'string' && UUID_PATTERN.test(value);
}
