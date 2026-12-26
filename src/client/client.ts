import type {
  CatalogResponseDTO,
  CreateCellOnRunDTO,
  CreateEvalApiKeyDTO,
  CreateTestCaseDTO,
  EvalAiChatRequestDTO,
  EvalAiStatusDTO,
  EvalApiKeyMetadataDTO,
  EvalAttachmentDownload,
  EvalAttachmentMetadataDTO,
  EvalSettingsDTO,
  EvalSseEvent,
  HealthDetailsDTO,
  HealthStatusDTO,
  IssuedEvalApiKeyDTO,
  ListRunCellsParams,
  ListRunsParams,
  ListTestCasesParams,
  RotateWebhookTokenResponseDTO,
  RunCellDTO,
  RunCellsPageDTO,
  RunDTO,
  RunsPageDTO,
  SuiteSummaryDTO,
  TestCaseDTO,
  TestCasesPageDTO,
  TestProviderKeyDTO,
  TestProviderKeyResultDTO,
  TriggerRunResponseDTO,
  UpdateEvalSettingsDTO,
  UpdateTestCaseDTO,
  UploadAttachmentInput,
} from '../types/dtos.js';
import { EvalRunStatusENUM } from '../types/enums.js';
import { EvalSvcApiError, toApiError } from './errors.js';
import { parseSseStream } from './sse.js';

const TERMINAL_RUN_STATUSES: ReadonlySet<EvalRunStatusENUM> = new Set([
  EvalRunStatusENUM.COMPLETED,
  EvalRunStatusENUM.FAILED,
  EvalRunStatusENUM.ABORTED,
]);

export interface EvalSvcClientOptions {
  /** Base URL of eval-svc (server-side) or your authenticated proxy. */
  baseUrl: string;
  /** Shared `EVAL_INTERNAL_TOKEN` bearer token (or proxy bearer token). */
  internalToken?: string;
  /** Optional static RFC-4122 UUID sent as `X-Kf-User-Id` for audit attribution. */
  userId?: string;
  /** Optional dynamic header resolver for proxy/session auth. */
  getHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
  /** Per-request timeout in ms for non-streaming calls (default 15_000). */
  timeoutMs?: number;
  /** Optional fetch implementation override (useful for tests/custom agents). */
  fetch?: typeof globalThis.fetch;
}

export interface WaitForCompletionResult {
  run: RunDTO;
  cells: RunCellDTO[];
}

export class EvalSvcClient {
  private readonly baseUrl: string;
  private readonly internalToken?: string;
  private readonly userId?: string;
  private readonly getHeaders?: EvalSvcClientOptions['getHeaders'];
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof globalThis.fetch;

  readonly health: {
    healthz: () => Promise<HealthStatusDTO>;
    readyz: () => Promise<HealthStatusDTO>;
    health: () => Promise<HealthDetailsDTO>;
  };

  readonly testCases: {
    list: (params?: ListTestCasesParams) => Promise<TestCasesPageDTO>;
    get: (id: string) => Promise<TestCaseDTO>;
    create: (dto: CreateTestCaseDTO) => Promise<TestCaseDTO>;
    update: (id: string, dto: UpdateTestCaseDTO) => Promise<TestCaseDTO>;
    clone: (id: string, name: string) => Promise<TestCaseDTO>;
    delete: (id: string) => Promise<void>;
    rotateWebhookToken: (id: string) => Promise<RotateWebhookTokenResponseDTO>;
    revokeWebhookToken: (id: string) => Promise<void>;
    run: (id: string, opts?: { userId?: string }) => Promise<TriggerRunResponseDTO>;
    listRuns: (id: string, params?: ListRunsParams) => Promise<RunsPageDTO>;
    getLatestRun: (id: string) => Promise<RunDTO | null>;
  };

  readonly runs: {
    get: (id: string) => Promise<RunDTO>;
    getLatestBatch: (testCaseIds: string[]) => Promise<RunDTO[]>;
    listCells: (runId: string, params?: ListRunCellsParams) => Promise<RunCellsPageDTO>;
    getCell: (runId: string, cellId: string) => Promise<RunCellDTO>;
    addCell: (runId: string, dto: CreateCellOnRunDTO) => Promise<RunCellDTO>;
    rerunCell: (runId: string, cellId: string) => Promise<RunCellDTO>;
    streamEvents: (runId: string, opts?: { signal?: AbortSignal }) => AsyncGenerator<EvalSseEvent>;
    waitForCompletion: (
      runId: string,
      opts?: { signal?: AbortSignal; timeoutMs?: number },
    ) => Promise<WaitForCompletionResult>;
  };

  readonly catalog: {
    getModels: () => Promise<CatalogResponseDTO>;
    refreshOllama: () => Promise<void>;
  };

  readonly settings: {
    get: () => Promise<EvalSettingsDTO>;
    update: (patch: UpdateEvalSettingsDTO) => Promise<EvalSettingsDTO>;
    testProvider: (dto: TestProviderKeyDTO) => Promise<TestProviderKeyResultDTO>;
  };

  readonly attachments: {
    upload: (input: UploadAttachmentInput) => Promise<EvalAttachmentMetadataDTO>;
    get: (id: string) => Promise<EvalAttachmentDownload>;
  };

  readonly suites: {
    summary: (tag: string) => Promise<SuiteSummaryDTO>;
  };

  readonly ai: {
    status: () => Promise<EvalAiStatusDTO>;
    chat: (body: EvalAiChatRequestDTO, opts?: { signal?: AbortSignal }) => Promise<Response>;
  };

  readonly apiKeys: {
    list: () => Promise<EvalApiKeyMetadataDTO[]>;
    create: (dto: CreateEvalApiKeyDTO) => Promise<IssuedEvalApiKeyDTO>;
    revoke: (id: string) => Promise<EvalApiKeyMetadataDTO>;
  };

  constructor(options: EvalSvcClientOptions) {
    if (!options?.baseUrl || typeof options.baseUrl !== 'string') {
      throw new Error('EvalSvcClient requires a non-empty baseUrl');
    }
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.internalToken = options.internalToken;
    this.userId = options.userId;
    this.getHeaders = options.getHeaders;
    this.timeoutMs = options.timeoutMs ?? 15_000;
    this.fetchImpl = options.fetch ?? globalThis.fetch;

    this.health = {
      healthz: () => this.request<HealthStatusDTO>('GET', '/healthz', { skipAuth: true }),
      readyz: () => this.request<HealthStatusDTO>('GET', '/readyz', { skipAuth: true }),
      health: () => this.request<HealthDetailsDTO>('GET', '/health', { skipAuth: true }),
    };

    this.testCases = {
      list: (params) =>
        this.request<TestCasesPageDTO>('GET', '/test-cases', {
          query: params
            ? {
                tags: params.tags?.length ? params.tags.join(',') : undefined,
                search: params.search,
                evalType: params.evalType,
                enabledOnly: params.enabledOnly ? 'true' : undefined,
                limit: params.limit !== undefined ? String(params.limit) : undefined,
                cursor: params.cursor,
              }
            : undefined,
        }),
      get: (id) => this.request<TestCaseDTO>('GET', `/test-cases/${encodeURIComponent(id)}`),
      create: (dto) => this.request<TestCaseDTO>('POST', '/test-cases', { body: dto }),
      update: (id, dto) =>
        this.request<TestCaseDTO>('PATCH', `/test-cases/${encodeURIComponent(id)}`, { body: dto }),
      clone: (id, name) =>
        this.request<TestCaseDTO>('POST', `/test-cases/${encodeURIComponent(id)}/clone`, { body: { name } }),
      delete: (id) => this.request<void>('DELETE', `/test-cases/${encodeURIComponent(id)}`),
      rotateWebhookToken: (id) =>
        this.request<RotateWebhookTokenResponseDTO>(
          'POST',
          `/test-cases/${encodeURIComponent(id)}/webhook-token/rotate`,
        ),
      revokeWebhookToken: (id) =>
        this.request<void>('DELETE', `/test-cases/${encodeURIComponent(id)}/webhook-token`),
      run: (id, opts) =>
        this.request<TriggerRunResponseDTO>('POST', `/test-cases/${encodeURIComponent(id)}/run`, {
          userId: opts?.userId,
        }),
      listRuns: (id, params) =>
        this.request<RunsPageDTO>('GET', `/test-cases/${encodeURIComponent(id)}/runs`, {
          query: params
            ? {
                limit: params.limit !== undefined ? String(params.limit) : undefined,
                cursor: params.cursor,
              }
            : undefined,
        }),
      getLatestRun: (id) =>
        this.request<RunDTO | null>('GET', `/test-cases/${encodeURIComponent(id)}/runs/latest`),
    };

    this.runs = {
      get: (id) => this.request<RunDTO>('GET', `/runs/${encodeURIComponent(id)}`),
      getLatestBatch: (testCaseIds) =>
        testCaseIds.length === 0
          ? Promise.resolve([])
          : this.request<RunDTO[]>('GET', '/runs/latest', {
              query: { testCaseIds: testCaseIds.join(',') },
            }),
      listCells: (runId, params) =>
        this.request<RunCellsPageDTO>('GET', `/runs/${encodeURIComponent(runId)}/cells`, {
          query: params
            ? {
                status: params.status,
                provider: params.provider,
                modelId: params.modelId,
              }
            : undefined,
        }),
      getCell: (runId, cellId) =>
        this.request<RunCellDTO>(
          'GET',
          `/runs/${encodeURIComponent(runId)}/cells/${encodeURIComponent(cellId)}`,
        ),
      addCell: (runId, dto) =>
        this.request<RunCellDTO>('POST', `/runs/${encodeURIComponent(runId)}/cells`, { body: dto }),
      rerunCell: (runId, cellId) =>
        this.request<RunCellDTO>(
          'POST',
          `/runs/${encodeURIComponent(runId)}/cells/${encodeURIComponent(cellId)}/rerun`,
        ),
      streamEvents: (runId, opts) => this.streamRunEvents(runId, opts),
      waitForCompletion: (runId, opts) => this.waitForRunCompletion(runId, opts),
    };

    this.catalog = {
      getModels: () => this.request<CatalogResponseDTO>('GET', '/catalog/models'),
      refreshOllama: () => this.request<void>('POST', '/catalog/ollama/refresh'),
    };

    this.settings = {
      get: () => this.request<EvalSettingsDTO>('GET', '/settings'),
      update: (patch) => this.request<EvalSettingsDTO>('PATCH', '/settings', { body: patch }),
      testProvider: (dto) =>
        this.request<TestProviderKeyResultDTO>('POST', '/settings/test-provider', { body: dto }),
    };

    this.attachments = {
      upload: (input) => this.uploadAttachment(input),
      get: (id) => this.getAttachment(id),
    };

    this.suites = {
      summary: (tag) =>
        this.request<SuiteSummaryDTO>('GET', '/suites/summary', {
          query: { tag },
        }),
    };

    this.ai = {
      status: () => this.request<EvalAiStatusDTO>('GET', '/ai/status'),
      chat: (body, opts) => this.requestStream('POST', '/ai/chat', body, opts),
    };

    this.apiKeys = {
      list: () => this.request<EvalApiKeyMetadataDTO[]>('GET', '/api-keys'),
      create: (dto) => this.request<IssuedEvalApiKeyDTO>('POST', '/api-keys', { body: dto }),
      revoke: (id) => this.request<EvalApiKeyMetadataDTO>('DELETE', `/api-keys/${encodeURIComponent(id)}`),
    };
  }

  async uploadAttachment(input: UploadAttachmentInput): Promise<EvalAttachmentMetadataDTO> {
    if ('dataBase64' in input) {
      return this.request<EvalAttachmentMetadataDTO>('POST', '/attachments', {
        body: {
          ...(input.filename !== undefined ? { filename: input.filename } : {}),
          mimeType: input.mimeType,
          dataBase64: input.dataBase64,
        },
      });
    }

    const form = new FormData();
    const blob =
      input.data instanceof Blob
        ? input.data
        : new Blob(
            [input.data instanceof Uint8Array ? new Uint8Array(input.data) : input.data],
            { type: input.mimeType },
          );
    form.append('file', blob, input.filename ?? 'upload');

    const headers = await this.buildHeaders({
      hasBody: false,
      accept: 'application/json',
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let res: Response;
    try {
      res = await this.fetchImpl(this.buildUrl('/attachments'), {
        method: 'POST',
        headers,
        body: form,
        redirect: 'manual',
        signal: controller.signal,
      });
      if (!res.ok) {
        const errBody = await readResponseBody(res);
        throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
      }
      return (await res.json()) as EvalAttachmentMetadataDTO;
    } finally {
      clearTimeout(timer);
    }
  }

  async getAttachment(id: string): Promise<EvalAttachmentDownload> {
    const headers = await this.buildHeaders({ accept: '*/*' });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await this.fetchImpl(this.buildUrl(`/attachments/${encodeURIComponent(id)}`), {
        method: 'GET',
        headers,
        redirect: 'manual',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await readResponseBody(res);
        throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
      }

      const data = await res.arrayBuffer();
      return {
        data,
        mimeType: res.headers.get('content-type') ?? 'application/octet-stream',
        byteSize: data.byteLength,
        cacheControl: res.headers.get('cache-control'),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  private async buildHeaders(opts: {
    skipAuth?: boolean;
    hasBody?: boolean;
    userId?: string;
    accept?: string;
  }): Promise<Record<string, string>> {
    const headers: Record<string, string> = {};
    if (opts.accept) headers['Accept'] = opts.accept;
    if (opts.hasBody) headers['Content-Type'] = 'application/json';
    if (!opts.skipAuth) {
      if (this.internalToken) {
        headers['Authorization'] = `Bearer ${this.internalToken}`;
      }
      if (this.getHeaders) {
        const dynamic = await this.getHeaders();
        Object.assign(headers, dynamic);
      }
    }
    const uid = opts.userId ?? this.userId;
    if (uid) headers['X-Kf-User-Id'] = uid;
    return headers;
  }

  private buildUrl(path: string, query?: Record<string, string | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined) url.searchParams.set(k, v);
      }
    }
    return url.toString();
  }

  private async request<T>(
    method: string,
    path: string,
    opts: {
      query?: Record<string, string | undefined>;
      body?: unknown;
      skipAuth?: boolean;
      userId?: string;
    } = {},
  ): Promise<T> {
    const hasBody = opts.body !== undefined;
    const headers = await this.buildHeaders({
      skipAuth: opts.skipAuth,
      hasBody,
      userId: opts.userId,
      accept: 'application/json',
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await this.fetchImpl(this.buildUrl(path, opts.query), {
        method,
        headers,
        body: hasBody ? JSON.stringify(opts.body) : undefined,
        redirect: 'manual',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await readResponseBody(res);
        throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
      }

      if (res.status === 204) {
        return undefined as T;
      }

      const text = await res.text();
      if (text === '') {
        return undefined as T;
      }
      return JSON.parse(text) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  private async requestStream(
    method: string,
    path: string,
    body: unknown,
    opts?: { signal?: AbortSignal },
  ): Promise<Response> {
    const headers = await this.buildHeaders({
      hasBody: body !== undefined,
      accept: 'text/event-stream',
    });
    const res = await this.fetchImpl(this.buildUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      redirect: 'manual',
      signal: opts?.signal,
    });
    if (!res.ok) {
      const errBody = await readResponseBody(res);
      throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
    }
    return res;
  }

  private async *streamRunEvents(
    runId: string,
    opts?: { signal?: AbortSignal },
  ): AsyncGenerator<EvalSseEvent> {
    const headers = await this.buildHeaders({ accept: 'text/event-stream' });
    const res = await this.fetchImpl(this.buildUrl(`/runs/${encodeURIComponent(runId)}/events`), {
      method: 'GET',
      headers,
      redirect: 'manual',
      signal: opts?.signal,
    });
    if (!res.ok) {
      const errBody = await readResponseBody(res);
      throw toApiError(res.status, errBody, `eval-svc SSE returned HTTP ${res.status}`);
    }
    if (!res.body) {
      throw new EvalSvcApiError({
        status: res.status,
        message: 'SSE response did not include a readable body',
      });
    }
    yield* parseSseStream(res.body);
  }

  private async waitForRunCompletion(
    runId: string,
    opts?: { signal?: AbortSignal; timeoutMs?: number },
  ): Promise<WaitForCompletionResult> {
    const controller = new AbortController();
    const onExternalAbort = () => controller.abort(opts?.signal?.reason);
    if (opts?.signal) {
      if (opts.signal.aborted) {
        controller.abort(opts.signal.reason);
      } else {
        opts.signal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }
    const timer =
      opts?.timeoutMs !== undefined
        ? setTimeout(() => controller.abort(new Error(`Timed out waiting for run ${runId}`)), opts.timeoutMs)
        : undefined;

    let completed = false;
    try {
      for await (const event of this.streamRunEvents(runId, { signal: controller.signal })) {
        if (event.type === 'run.completed') {
          completed = true;
          break;
        }
      }
    } finally {
      if (timer !== undefined) clearTimeout(timer);
      controller.abort();
      opts?.signal?.removeEventListener('abort', onExternalAbort);
    }

    const [run, cellsPage] = await Promise.all([this.runs.get(runId), this.runs.listCells(runId)]);
    if (!completed && !TERMINAL_RUN_STATUSES.has(run.status)) {
      throw new Error(`SSE stream closed before run ${runId} reached a terminal status (last status: ${run.status})`);
    }
    return { run, cells: cellsPage.items };
  }
}

async function readResponseBody(res: Response): Promise<unknown> {
  const text = await res.text().catch(() => '');
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text };
  }
}

export function createEvalSvcClient(options: EvalSvcClientOptions): EvalSvcClient {
  return new EvalSvcClient(options);
}
