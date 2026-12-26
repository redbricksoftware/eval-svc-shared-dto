import type { CatalogResponseDTO, CreateCellOnRunDTO, CreateEvalApiKeyDTO, CreateTestCaseDTO, EvalAiChatRequestDTO, EvalAiStatusDTO, EvalApiKeyMetadataDTO, EvalAttachmentDownload, EvalAttachmentMetadataDTO, EvalSettingsDTO, EvalSseEvent, HealthDetailsDTO, HealthStatusDTO, IssuedEvalApiKeyDTO, ListRunCellsParams, ListRunsParams, ListTestCasesParams, RotateWebhookTokenResponseDTO, RunCellDTO, RunCellsPageDTO, RunDTO, RunsPageDTO, SuiteSummaryDTO, TestCaseDTO, TestCasesPageDTO, TestProviderKeyDTO, TestProviderKeyResultDTO, TriggerRunResponseDTO, UpdateEvalSettingsDTO, UpdateTestCaseDTO, UploadAttachmentInput } from '../types/dtos.js';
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
export declare class EvalSvcClient {
    private readonly baseUrl;
    private readonly internalToken?;
    private readonly userId?;
    private readonly getHeaders?;
    private readonly timeoutMs;
    private readonly fetchImpl;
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
        run: (id: string, opts?: {
            userId?: string;
        }) => Promise<TriggerRunResponseDTO>;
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
        streamEvents: (runId: string, opts?: {
            signal?: AbortSignal;
        }) => AsyncGenerator<EvalSseEvent>;
        waitForCompletion: (runId: string, opts?: {
            signal?: AbortSignal;
            timeoutMs?: number;
        }) => Promise<WaitForCompletionResult>;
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
        chat: (body: EvalAiChatRequestDTO, opts?: {
            signal?: AbortSignal;
        }) => Promise<Response>;
    };
    readonly apiKeys: {
        list: () => Promise<EvalApiKeyMetadataDTO[]>;
        create: (dto: CreateEvalApiKeyDTO) => Promise<IssuedEvalApiKeyDTO>;
        revoke: (id: string) => Promise<EvalApiKeyMetadataDTO>;
    };
    constructor(options: EvalSvcClientOptions);
    uploadAttachment(input: UploadAttachmentInput): Promise<EvalAttachmentMetadataDTO>;
    getAttachment(id: string): Promise<EvalAttachmentDownload>;
    private buildHeaders;
    private buildUrl;
    private request;
    private requestStream;
    private streamRunEvents;
    private waitForRunCompletion;
}
export declare function createEvalSvcClient(options: EvalSvcClientOptions): EvalSvcClient;
