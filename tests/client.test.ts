import { jest } from '@jest/globals';
import {
  EvalProviderENUM,
  EvalRunCellStatusENUM,
  EvalRunKindENUM,
  EvalRunStatusENUM,
  EvalSvcApiError,
  EvalTypeENUM,
  createEvalSvcClient,
  type RunDTO,
  type TestCaseDTO,
} from '../src/index.js';

function sseStream(events: unknown[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(': ping\n\n'));
      for (const ev of events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
      }
      controller.close();
    },
  });
}

describe('EvalSvcClient', () => {
  it('sends bearer auth, user id, and parses test case CRUD responses', async () => {
    const sampleTc: TestCaseDTO = {
      id: 'tc-1',
      name: 'case-1',
      description: null,
      systemPrompt: 'sys',
      userPrompt: 'usr',
      inputData: '{}',
      evalType: EvalTypeENUM.JSON_EXACT,
      expectedJson: { ok: true },
      expectedText: null,
      evalPrompt: null,
      models: [{ provider: EvalProviderENUM.ANTHROPIC, modelId: 'claude-sonnet-5-6' }],
      fieldOverrides: null,
      tags: ['smoke'],
      enabled: true,
      createdBy: '00000000-0000-0000-0000-000000000099',
      updatedBy: '00000000-0000-0000-0000-000000000099',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      expect(headers.get('Authorization')).toBe('Bearer secret-tok');
      expect(headers.get('X-Kf-User-Id')).toBe('00000000-0000-0000-0000-000000000099');
      if (url.endsWith('/test-cases') && init?.method === 'POST') {
        return new Response(JSON.stringify(sampleTc), { status: 200 });
      }
      if (url.includes('/test-cases?')) {
        expect(url).toContain('tags=a%2Cb');
        expect(url).toContain('enabledOnly=true');
        return new Response(JSON.stringify({ items: [sampleTc], nextCursor: null }), { status: 200 });
      }
      if (url.endsWith('/test-cases/tc-1') && init?.method === 'DELETE') {
        return new Response(null, { status: 204 });
      }
      return new Response(JSON.stringify({ message: 'not found' }), { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002/',
      internalToken: 'secret-tok',
      userId: '00000000-0000-0000-0000-000000000099',
      fetch: fetchMock,
    });

    const created = await client.testCases.create({
      name: 'case-1',
      systemPrompt: 'sys',
      userPrompt: 'usr',
      inputData: '{}',
      evalType: EvalTypeENUM.JSON_EXACT,
      expectedJson: { ok: true },
      models: [{ provider: EvalProviderENUM.ANTHROPIC, modelId: 'claude-sonnet-5-6' }],
    });
    expect(created.id).toBe('tc-1');

    const page = await client.testCases.list({ tags: ['a', 'b'], enabledOnly: true });
    expect(page.items).toHaveLength(1);

    await expect(client.testCases.delete('tc-1')).resolves.toBeUndefined();
    await expect(client.testCases.get('missing')).rejects.toMatchObject({
      name: 'EvalSvcApiError',
      status: 404,
      message: 'not found',
    });
  });

  it('throws structured EvalSvcApiError with field and code on 400', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ code: 'INVARIANT', field: 'evalPrompt', message: 'required' }), {
        status: 400,
      }),
    );

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    let caught: unknown;
    try {
      await client.settings.update({ judgeModelId: '' });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(EvalSvcApiError);
    expect(caught).toMatchObject({ status: 400, code: 'INVARIANT', field: 'evalPrompt', message: 'required' });
  });

  it('waitForCompletion streams SSE until run.completed and returns run + cells', async () => {
    const run: RunDTO = {
      id: 'run-1',
      testCaseId: 'tc-1',
      testCaseSnapshot: {},
      kind: EvalRunKindENUM.MANUAL,
      triggeredByUserId: null,
      status: EvalRunStatusENUM.COMPLETED,
      totalCells: 1,
      completedCells: 1,
      passedCells: 1,
      failedCells: 0,
      erroredCells: 0,
      totalCostUsd: 0.01,
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: '2026-01-01T00:00:02.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/runs/run-1/events')) {
        return new Response(
          sseStream([
            { type: 'cell.status', cellId: 'c-1', status: EvalRunCellStatusENUM.RUNNING },
            { type: 'run.completed', status: EvalRunStatusENUM.COMPLETED },
          ]),
          { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
        );
      }
      if (url.endsWith('/runs/run-1')) {
        return new Response(JSON.stringify(run), { status: 200 });
      }
      if (url.endsWith('/runs/run-1/cells')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'c-1',
                runId: 'run-1',
                provider: EvalProviderENUM.ANTHROPIC,
                modelId: 'claude-sonnet-5-6',
                status: EvalRunCellStatusENUM.PASSED,
                capturedOutput: '{"ok":true}',
                capturedJson: { ok: true },
                judgeVerdict: null,
                diffSummary: null,
                tokensIn: 10,
                tokensOut: 5,
                latencyMs: 120,
                costUsd: 0.01,
                errorCode: null,
                errorMessage: null,
                attempt: 0,
                createdAt: '2026-01-01T00:00:00.000Z',
                completedAt: '2026-01-01T00:00:02.000Z',
              },
            ],
            nextCursor: null,
          }),
          { status: 200 },
        );
      }
      return new Response(null, { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    const result = await client.runs.waitForCompletion('run-1');
    expect(result.run.status).toBe(EvalRunStatusENUM.COMPLETED);
    expect(result.cells).toHaveLength(1);
    expect(result.cells[0].status).toBe(EvalRunCellStatusENUM.PASSED);
  });

  it('waitForCompletion returns when SSE stream closes and run status is ABORTED', async () => {
    const abortedRun: RunDTO = {
      id: 'run-aborted',
      testCaseId: 'tc-1',
      testCaseSnapshot: {},
      kind: EvalRunKindENUM.MANUAL,
      triggeredByUserId: null,
      status: EvalRunStatusENUM.ABORTED,
      totalCells: 1,
      completedCells: 0,
      passedCells: 0,
      failedCells: 0,
      erroredCells: 0,
      totalCostUsd: 0,
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: '2026-01-01T00:00:01.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/runs/run-aborted/events')) {
        // Stream closes without emitting a `run.completed` event
        return new Response(
          sseStream([{ type: 'cell.status', cellId: 'c-1', status: EvalRunCellStatusENUM.RUNNING }]),
          { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
        );
      }
      if (url.endsWith('/runs/run-aborted')) {
        return new Response(JSON.stringify(abortedRun), { status: 200 });
      }
      if (url.endsWith('/runs/run-aborted/cells')) {
        return new Response(JSON.stringify({ items: [], nextCursor: null }), { status: 200 });
      }
      return new Response(null, { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    const result = await client.runs.waitForCompletion('run-aborted');
    expect(result.run.status).toBe(EvalRunStatusENUM.ABORTED);
    expect(result.cells).toEqual([]);
  });

  it('waitForCompletion throws when SSE stream closes while run is still RUNNING', async () => {
    const runningRun: RunDTO = {
      id: 'run-running',
      testCaseId: 'tc-1',
      testCaseSnapshot: {},
      kind: EvalRunKindENUM.MANUAL,
      triggeredByUserId: null,
      status: EvalRunStatusENUM.RUNNING,
      totalCells: 1,
      completedCells: 0,
      passedCells: 0,
      failedCells: 0,
      erroredCells: 0,
      totalCostUsd: 0,
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/runs/run-running/events')) {
        return new Response(sseStream([]), {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }
      if (url.endsWith('/runs/run-running')) {
        return new Response(JSON.stringify(runningRun), { status: 200 });
      }
      if (url.endsWith('/runs/run-running/cells')) {
        return new Response(JSON.stringify({ items: [], nextCursor: null }), { status: 200 });
      }
      return new Response(null, { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(client.runs.waitForCompletion('run-running')).rejects.toThrow(
      'SSE stream closed before run run-running reached a terminal status (last status: RUNNING)',
    );
  });

  it('skips auth header for public health probes and handles empty latest run', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      if (url.endsWith('/readyz')) {
        expect(headers.get('Authorization')).toBeNull();
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
      }
      if (url.endsWith('/test-cases/tc-1/runs/latest')) {
        return new Response('null', { status: 200 });
      }
      return new Response(null, { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    expect(await client.health.readyz()).toEqual({ status: 'ok' });
    expect(await client.testCases.getLatestRun('tc-1')).toBeNull();
  });

  it('posts to /settings/test-provider and returns validation result', async () => {
    const expected = {
      provider: EvalProviderENUM.ANTHROPIC,
      ok: true,
      latencyMs: 42,
      message: 'API key is valid',
    };
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      expect(String(input)).toBe('http://eval-svc:3002/settings/test-provider');
      expect(init?.method).toBe('POST');
      expect(JSON.parse(String(init?.body))).toEqual({ provider: EvalProviderENUM.ANTHROPIC });
      return new Response(JSON.stringify(expected), { status: 200 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(client.settings.testProvider({ provider: EvalProviderENUM.ANTHROPIC })).resolves.toEqual(expected);
  });

  it('rotates and revokes webhook tokens for a test case', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/test-cases/tc-1/webhook-token/rotate') && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ token: 'eval_wh_abc', webhookPath: '/webhooks/test-cases/tc-1/trigger' }),
          { status: 200 },
        );
      }
      if (url.endsWith('/test-cases/tc-1/webhook-token') && init?.method === 'DELETE') {
        return new Response(null, { status: 204 });
      }
      return new Response(null, { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(client.testCases.rotateWebhookToken('tc-1')).resolves.toEqual({
      token: 'eval_wh_abc',
      webhookPath: '/webhooks/test-cases/tc-1/trigger',
    });
    await expect(client.testCases.revokeWebhookToken('tc-1')).resolves.toBeUndefined();
  });

  it('uploads attachment via JSON base64 payload', async () => {
    const metadata = {
      id: 'att-1',
      sha256: 'a'.repeat(64),
      mimeType: 'image/png' as const,
      byteSize: 4,
      width: 1,
      height: 1,
      filename: 'dot.png',
    };
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      expect(String(input)).toBe('http://eval-svc:3002/attachments');
      expect(init?.method).toBe('POST');
      const headers = new Headers(init?.headers);
      expect(headers.get('Content-Type')).toBe('application/json');
      expect(JSON.parse(String(init?.body))).toEqual({
        filename: 'dot.png',
        mimeType: 'image/png',
        dataBase64: 'AQIDBA==',
      });
      return new Response(JSON.stringify(metadata), { status: 201 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(
      client.uploadAttachment({
        filename: 'dot.png',
        mimeType: 'image/png',
        dataBase64: 'AQIDBA==',
      }),
    ).resolves.toEqual(metadata);
    await expect(
      client.attachments.upload({
        filename: 'dot.png',
        mimeType: 'image/png',
        dataBase64: 'AQIDBA==',
      }),
    ).resolves.toEqual(metadata);
  });

  it('uploads attachment via multipart binary FormData without forcing Content-Type', async () => {
    const metadata = {
      id: 'att-2',
      sha256: 'b'.repeat(64),
      mimeType: 'image/webp' as const,
      byteSize: 3,
      width: null,
      height: null,
      filename: 'sample.webp',
    };
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      expect(String(input)).toBe('http://eval-svc:3002/attachments');
      expect(init?.method).toBe('POST');
      const headers = new Headers(init?.headers);
      expect(headers.get('Content-Type')).toBeNull();
      expect(init?.body).toBeInstanceOf(FormData);
      const form = init?.body as FormData;
      const file = form.get('file') as File;
      expect(file.name).toBe('sample.webp');
      expect(file.type).toBe('image/webp');
      expect(Array.from(new Uint8Array(await file.arrayBuffer()))).toEqual([1, 2, 3]);
      return new Response(JSON.stringify(metadata), { status: 201 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(
      client.uploadAttachment({
        filename: 'sample.webp',
        mimeType: 'image/webp',
        data: new Uint8Array([1, 2, 3]),
      }),
    ).resolves.toEqual(metadata);
  });

  it('downloads raw attachment bytes with headers and surfaces 404', async () => {
    const raw = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/attachments/att-1')) {
        return new Response(raw, {
          status: 200,
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'private, max-age=31536000, immutable',
          },
        });
      }
      return new Response(JSON.stringify({ message: 'attachment missing not found' }), { status: 404 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    const downloaded = await client.getAttachment('att-1');
    expect(downloaded.mimeType).toBe('image/png');
    expect(downloaded.byteSize).toBe(4);
    expect(downloaded.cacheControl).toBe('private, max-age=31536000, immutable');
    expect(Array.from(new Uint8Array(downloaded.data))).toEqual([0x89, 0x50, 0x4e, 0x47]);

    await expect(client.attachments.get('missing')).rejects.toMatchObject({
      name: 'EvalSvcApiError',
      status: 404,
    });
  });

  it('fetches suite summary by tag', async () => {
    const summary = {
      tag: 'microscope-v1',
      testCaseCount: 2,
      latestRunCount: 2,
      models: [
        {
          provider: EvalProviderENUM.GEMINI,
          modelId: 'gemini-2.5-flash',
          totalCells: 2,
          passedCells: 2,
          failedCells: 0,
          erroredCells: 0,
          passRate: 1,
          errorRate: 0,
          avgLatencyMs: 320,
          totalCostUsd: 0.002,
        },
      ],
    };
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input) => {
      expect(String(input)).toBe('http://eval-svc:3002/suites/summary?tag=microscope-v1');
      return new Response(JSON.stringify(summary), { status: 200 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await expect(client.suites.summary('microscope-v1')).resolves.toEqual(summary);
  });

  it('covers remaining testCases, runs, catalog, settings, health methods and SSE/empty-body edge cases', async () => {
    const calls: string[] = [];
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      calls.push(`${init?.method ?? 'GET'} ${url}`);
      if (url.endsWith('/healthz')) return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
      if (url.endsWith('/health')) return new Response(JSON.stringify({ service: 'eval-svc', timestamp: '2026-01-01T00:00:00Z' }), { status: 200 });
      if (url.endsWith('/catalog')) return new Response(JSON.stringify({ models: [] }), { status: 200 });
      if (url.endsWith('/catalog/ollama/refresh')) return new Response(JSON.stringify({ models: [] }), { status: 200 });
      if (url.endsWith('/settings')) return new Response(JSON.stringify({ judgeModelId: 'gpt-4o' }), { status: 200 });
      if (url.endsWith('/runs/latest')) return new Response(JSON.stringify({ items: [] }), { status: 200 });
      if (url.includes('/runs/r1/cells/c1/rerun')) return new Response('', { status: 200 });
      if (url.endsWith('/runs/r1/cells/c1')) return new Response(JSON.stringify({ id: 'c1' }), { status: 200 });
      if (url.endsWith('/runs/r1/cells')) return new Response(JSON.stringify({ id: 'c2' }), { status: 201 });
      if (url.includes('/test-cases/tc1/runs')) return new Response(JSON.stringify({ items: [], nextCursor: null }), { status: 200 });
      if (url.endsWith('/test-cases/tc1/clone')) return new Response(JSON.stringify({ id: 'tc2' }), { status: 201 });
      if (url.endsWith('/test-cases/tc1') && init?.method === 'PATCH') return new Response(JSON.stringify({ id: 'tc1' }), { status: 200 });
      if (url.endsWith('/runs/err/events')) return new Response(JSON.stringify({ message: 'no access' }), { status: 403 });
      if (url.endsWith('/runs/nobody/events')) return new Response(null, { status: 200 });
      if (url.endsWith('/attachments') && init?.method === 'POST') return new Response(JSON.stringify({ message: 'too large' }), { status: 413 });
      return new Response(JSON.stringify({ id: 'ok' }), { status: 200 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      internalToken: 'tok',
      fetch: fetchMock,
    });

    await client.health.healthz();
    await client.health.health();
    await client.catalog.getModels();
    await client.catalog.refreshOllama();
    await client.settings.get();
    await client.testCases.update('tc1', { name: 'updated' });
    await client.testCases.clone('tc1', 'cloned');
    await client.testCases.listRuns('tc1', { limit: 5 });
    await client.runs.getLatestBatch([]);
    await client.runs.getLatestBatch(['tc1']);
    await client.testCases.run('tc1', { userId: '00000000-0000-0000-0000-000000000001' });
    await client.runs.getCell('r1', 'c1');
    await client.runs.rerunCell('r1', 'c1');
    await client.runs.addCell('r1', { provider: EvalProviderENUM.OPENAI, modelId: 'gpt-4o' });

    await expect(
      client.uploadAttachment({ filename: 'x.png', mimeType: 'image/png', dataBase64: 'AA==' }),
    ).rejects.toMatchObject({ status: 413 });

    const consumeErr = async () => {
      for await (const _e of client.runs.streamEvents('err')) void _e;
    };
    await expect(consumeErr()).rejects.toMatchObject({ status: 403 });

    const consumeNoBody = async () => {
      for await (const _e of client.runs.streamEvents('nobody')) void _e;
    };
    await expect(consumeNoBody()).rejects.toThrow(/readable body/);
    expect(calls.length).toBeGreaterThanOrEqual(13);
  });

  it('merges dynamic getHeaders, handles waitForCompletion abort/timeout, and rejects invalid attachment inputs', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const headers = new Headers(init?.headers);
      expect(headers.get('X-Custom')).toBe('dyn-val');
      const url = String(input);
      if (url.endsWith('/runs/hang/events')) {
        if (init?.signal?.aborted) {
          return Promise.reject(init.signal.reason ?? new Error('aborted'));
        }
        await new Promise((_r, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))));
        return new Response(null, { status: 200 });
      }
      if (url.endsWith('/attachments/err')) {
        return new Response(JSON.stringify({ message: 'denied' }), { status: 403 });
      }
      return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
    });

    const client = createEvalSvcClient({
      baseUrl: 'http://eval-svc:3002',
      getHeaders: async () => ({ 'X-Custom': 'dyn-val' }),
      fetch: fetchMock,
    });

    await expect(client.getAttachment('err')).rejects.toMatchObject({ status: 403 });
    await expect(client.runs.waitForCompletion('hang', { timeoutMs: 15 })).rejects.toThrow();

    const preAborted = new AbortController();
    preAborted.abort(new Error('caller cancelled'));
    await expect(client.runs.waitForCompletion('hang', { signal: preAborted.signal })).rejects.toThrow(/caller cancelled/);
  });

  it('supports ai.status, ai.chat streaming, and apiKeys CRUD', async () => {
    const calls: Array<{ url: string; method: string; body?: string }> = [];
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(async (input, init) => {
      const url = String(input);
      calls.push({ url, method: init?.method ?? 'GET', body: init?.body ? String(init.body) : undefined });
      if (url.endsWith('/ai/status')) {
        return new Response(JSON.stringify({ enabled: true, provider: EvalProviderENUM.ANTHROPIC, model: 'claude-sonnet-4' }), { status: 200 });
      }
      if (url.endsWith('/ai/chat')) {
        if (init?.body && String(init.body).includes('fail')) {
          return new Response(JSON.stringify({ message: 'unavailable' }), { status: 503 });
        }
        return new Response('data: ok\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } });
      }
      if (url.endsWith('/api-keys') && init?.method === 'GET') {
        return new Response(JSON.stringify([{ id: 'k1', name: 'ops', keyPrefix: 'eval_mcp_a', role: 'operator', scopes: ['eval:read', 'eval:write'], lastUsedAt: null, revokedAt: null, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' }]), { status: 200 });
      }
      if (url.endsWith('/api-keys') && init?.method === 'POST') {
        return new Response(JSON.stringify({ id: 'k2', name: 'ci', keyPrefix: 'eval_mcp_b', role: 'viewer', scopes: ['eval:read'], plaintext: 'eval_mcp_b_secret', lastUsedAt: null, revokedAt: null, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' }), { status: 201 });
      }
      return new Response(JSON.stringify({ id: 'k2', revokedAt: '2026-12-02T00:00:00Z' }), { status: 200 });
    });

    const client = createEvalSvcClient({ baseUrl: 'http://eval-svc:3002', internalToken: 'tok', fetch: fetchMock });

    await expect(client.ai.status()).resolves.toMatchObject({ enabled: true, model: 'claude-sonnet-4' });
    const chatRes = await client.ai.chat({ messages: [{ role: 'user', content: 'hi' }] });
    expect(chatRes.status).toBe(200);
    await expect(chatRes.text()).resolves.toBe('data: ok\n\n');
    await expect(client.ai.chat({ messages: [{ role: 'user', content: 'fail' }] })).rejects.toMatchObject({ status: 503 });

    await expect(client.apiKeys.list()).resolves.toHaveLength(1);
    await expect(client.apiKeys.create({ name: 'ci', role: 'viewer' })).resolves.toMatchObject({ plaintext: 'eval_mcp_b_secret' });
    await expect(client.apiKeys.revoke('k2')).resolves.toMatchObject({ id: 'k2' });
  });
});
