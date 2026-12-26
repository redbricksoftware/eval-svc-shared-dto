import { describe, expect, it } from '@jest/globals';
import {
  isSseRunEventsPath,
  isStreamingChatPath,
  isUuid,
  validateAndStripProxyPath,
} from '../src/proxy/path-guard.js';

describe('path-guard adversarial matrix', () => {
  it('blocks /internal across case, dot-segment, and encoded-prefix bypass attempts', () => {
    for (const bad of [
      '/internal',
      '/internal/mcp/abc',
      '/INTERNAL',
      '/Internal/secret',
      '/admin/eval-svc/internal/mcp',
      '/admin%2Feval-svc/internal/mcp',
      '/admin/eval-svc/runs/../internal/secret',
      '/admin/eval-svc/%69nternal/foo',
    ]) {
      expect(validateAndStripProxyPath(bad, '/admin/eval-svc')).toEqual({
        ok: false,
        status: 403,
        message: 'internal paths are not proxied',
      });
    }
  });

  it('supports custom blockedPrefixes', () => {
    expect(validateAndStripProxyPath('/v1/mcp', undefined, ['/internal', '/v1/mcp'])).toEqual({
      ok: false,
      status: 403,
      message: 'internal paths are not proxied',
    });
    expect(validateAndStripProxyPath('/v1/mcp-other', undefined, ['/internal', '/v1/mcp'])).toEqual({
      ok: true,
      path: '/v1/mcp-other',
      isSse: false,
    });
  });

  it('rejects double-encoding, backslashes, query/fragment smuggling, and control chars', () => {
    for (const bad of [
      '/test%2520case',
      '/test%ZZ',
      '/test%3Fadmin=1',
      '/test%23frag',
      '/test%5Cinternal',
      '/test%00null',
      '/test%0aheader',
      '/test\x7fctrl',
    ]) {
      const res = validateAndStripProxyPath(bad);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.status).toBe(400);
    }
  });

  it('anchors SSE run events regex strictly to /runs/:id/events and detects /ai/chat', () => {
    expect(isSseRunEventsPath('/runs/abc-123/events')).toBe(true);
    expect(isSseRunEventsPath('/prefix/runs/abc-123/events')).toBe(false);
    expect(isSseRunEventsPath('/runs/abc-123/events/extra')).toBe(false);

    expect(isStreamingChatPath('/ai/chat')).toBe(true);
    expect(isStreamingChatPath('/v1/ai/chat')).toBe(false);

    const stripped = validateAndStripProxyPath('/admin/eval-svc/runs/r1/events', '/admin/eval-svc');
    expect(stripped).toEqual({ ok: true, path: '/runs/r1/events', isSse: true });
  });

  it('validates RFC-4122 UUIDs and stripPrefix segment boundaries', () => {
    expect(isUuid('11111111-2222-3333-4444-555555555555')).toBe(true);
    expect(isUuid('not-a-uuid')).toBe(false);
    expect(isUuid(null)).toBe(false);
    expect(isUuid(undefined)).toBe(false);

    expect(validateAndStripProxyPath('/admin2/test-cases', '/admin')).toEqual({
      ok: true,
      path: '/admin2/test-cases',
      isSse: false,
    });
    expect(validateAndStripProxyPath('/admin', '/admin')).toEqual({
      ok: true,
      path: '/',
      isSse: false,
    });
    expect(validateAndStripProxyPath('test-cases', undefined)).toEqual({
      ok: true,
      path: '/test-cases',
      isSse: false,
    });
  });
});
