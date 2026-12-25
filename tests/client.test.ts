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
});
