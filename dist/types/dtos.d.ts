import { EvalOutputEnforcementENUM, EvalOutputFormatENUM, EvalProviderENUM, EvalRunCellStatusENUM, EvalRunKindENUM, EvalRunStatusENUM, EvalTypeENUM } from './enums.js';
export interface PageResult<T> {
    items: T[];
    nextCursor: string | null;
}
export type EvalAttachmentMimeType = 'image/jpeg' | 'image/png' | 'image/webp';
export interface EvalAttachmentRefDTO {
    id: string;
    sha256: string;
    mimeType: EvalAttachmentMimeType;
    filename?: string;
}
export interface EvalAttachmentMetadataDTO {
    id: string;
    sha256: string;
    mimeType: EvalAttachmentMimeType;
    byteSize: number;
    width: number | null;
    height: number | null;
    filename: string | null;
}
export interface UploadAttachmentJsonInput {
    filename?: string;
    mimeType: EvalAttachmentMimeType;
    dataBase64: string;
}
export interface UploadAttachmentBytesInput {
    filename?: string;
    mimeType: EvalAttachmentMimeType;
    data: Uint8Array | ArrayBuffer | Blob;
}
export type UploadAttachmentInput = UploadAttachmentJsonInput | UploadAttachmentBytesInput;
export interface EvalAttachmentDownload {
    data: ArrayBuffer;
    mimeType: string;
    byteSize: number;
    cacheControl: string | null;
}
export interface SuiteModelSummaryDTO {
    provider: EvalProviderENUM;
    modelId: string;
    totalCells: number;
    passedCells: number;
    failedCells: number;
    erroredCells: number;
    passRate: number;
    errorRate: number;
    avgLatencyMs: number;
    totalCostUsd: number;
}
export interface SuiteSummaryDTO {
    tag: string;
    testCaseCount: number;
    latestRunCount: number;
    models: SuiteModelSummaryDTO[];
}
export interface ModelSelectionDTO {
    provider: EvalProviderENUM;
    modelId: string;
}
export interface TestCaseDTO {
    id: string;
    name: string;
    description: string | null;
    systemPrompt: string;
    userPrompt: string;
    inputData: string;
    evalType: EvalTypeENUM;
    outputFormat?: EvalOutputFormatENUM | null;
    outputSchema?: Record<string, unknown> | null;
    outputSample?: string | null;
    outputEnforcement?: EvalOutputEnforcementENUM;
    judgeModelProvider?: EvalProviderENUM | null;
    judgeModelId?: string | null;
    scheduleEnabled?: boolean;
    scheduleCron?: string | null;
    nextScheduledRunAt?: string | null;
    webhookEnabled?: boolean;
    hasWebhookToken?: boolean;
    expectedJson: unknown | null;
    expectedText: string | null;
    evalPrompt: string | null;
    models: ModelSelectionDTO[];
    fieldOverrides: unknown | null;
    tags: string[];
    attachments?: EvalAttachmentRefDTO[];
    enabled: boolean;
    createdBy: string | null;
    updatedBy: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface CreateTestCaseDTO {
    name: string;
    description?: string;
    systemPrompt: string;
    userPrompt: string;
    inputData: string;
    evalType: EvalTypeENUM;
    outputFormat?: EvalOutputFormatENUM | null;
    outputSchema?: Record<string, unknown> | null;
    outputSample?: string | null;
    outputEnforcement?: EvalOutputEnforcementENUM;
    judgeModelProvider?: EvalProviderENUM | null;
    judgeModelId?: string | null;
    scheduleEnabled?: boolean;
    scheduleCron?: string | null;
    webhookEnabled?: boolean;
    expectedJson?: unknown;
    expectedText?: string;
    evalPrompt?: string;
    models: ModelSelectionDTO[];
    fieldOverrides?: unknown;
    tags?: string[];
    attachments?: EvalAttachmentRefDTO[];
    enabled?: boolean;
}
export interface UpdateTestCaseDTO {
    name?: string;
    description?: string;
    systemPrompt?: string;
    userPrompt?: string;
    inputData?: string;
    evalType?: EvalTypeENUM;
    outputFormat?: EvalOutputFormatENUM | null;
    outputSchema?: Record<string, unknown> | null;
    outputSample?: string | null;
    outputEnforcement?: EvalOutputEnforcementENUM;
    judgeModelProvider?: EvalProviderENUM | null;
    judgeModelId?: string | null;
    scheduleEnabled?: boolean;
    scheduleCron?: string | null;
    webhookEnabled?: boolean;
    expectedJson?: unknown;
    expectedText?: string;
    evalPrompt?: string;
    models?: ModelSelectionDTO[];
    fieldOverrides?: unknown;
    tags?: string[];
    attachments?: EvalAttachmentRefDTO[];
    enabled?: boolean;
}
export interface CloneTestCaseDTO {
    name: string;
}
export interface RotateWebhookTokenResponseDTO {
    token: string;
    webhookPath: string;
}
export interface TriggerWebhookDTO {
    triggeredBy?: string;
}
export interface TriggerWebhookResponseDTO {
    runId: string;
    testCaseId: string;
    kind: EvalRunKindENUM;
}
export interface ListTestCasesParams {
    tags?: string[];
    search?: string;
    evalType?: EvalTypeENUM;
    enabledOnly?: boolean;
    limit?: number;
    cursor?: string;
}
export type TestCasesPageDTO = PageResult<TestCaseDTO>;
export interface RunDTO {
    id: string;
    testCaseId: string;
    testCaseSnapshot: unknown;
    kind: EvalRunKindENUM;
    triggeredByUserId: string | null;
    status: EvalRunStatusENUM;
    totalCells: number;
    completedCells: number;
    passedCells: number;
    failedCells: number;
    erroredCells: number;
    totalCostUsd: number;
    startedAt: string | null;
    completedAt: string | null;
    createdAt: string;
}
export interface TriggerRunResponseDTO {
    runId: string;
}
export interface ListRunsParams {
    limit?: number;
    cursor?: string;
}
export type RunsPageDTO = PageResult<RunDTO>;
export interface JudgeVerdictDTO {
    equivalent: boolean;
    reasoning: string;
    unavailable?: boolean;
}
export interface ShapeDiffDTO {
    missingKeys: string[];
    extraKeys: string[];
    diffPaths: Array<{
        path: string;
        expected: unknown;
        actual: unknown;
    }>;
    truncated?: boolean;
}
export interface RunCellDTO {
    id: string;
    runId: string;
    provider: EvalProviderENUM;
    modelId: string;
    status: EvalRunCellStatusENUM;
    capturedOutput: string | null;
    capturedJson: unknown | null;
    judgeVerdict: unknown | null;
    diffSummary: unknown | null;
    tokensIn: number;
    tokensOut: number;
    latencyMs: number;
    costUsd: number | null;
    errorCode: string | null;
    errorMessage: string | null;
    attempt: number;
    createdAt: string;
    completedAt: string | null;
}
export interface RunCellSummaryDTO {
    id: string;
    runId: string;
    provider: EvalProviderENUM;
    modelId: string;
    status: EvalRunCellStatusENUM;
    tokensIn: number;
    tokensOut: number;
    latencyMs: number;
    costUsd: number | null;
    errorCode: string | null;
    errorMessage: string | null;
    attempt: number;
    createdAt: string;
    completedAt: string | null;
}
export interface CreateCellOnRunDTO {
    provider: EvalProviderENUM;
    modelId: string;
}
export interface ListRunCellsParams {
    status?: EvalRunCellStatusENUM;
    provider?: EvalProviderENUM;
    modelId?: string;
}
export type RunCellsPageDTO = PageResult<RunCellDTO>;
export interface EvalSettingsDTO {
    judgeModelProvider: EvalProviderENUM;
    judgeModelId: string;
    ollamaBaseUrl: string | null;
    hasAnthropicKey: boolean;
    hasOpenaiKey: boolean;
    hasGeminiKey: boolean;
    updatedAt: string;
}
export interface UpdateEvalSettingsDTO {
    judgeModelProvider?: EvalProviderENUM;
    judgeModelId?: string;
    ollamaBaseUrl?: string | null;
    anthropicApiKey?: string | null;
    openaiApiKey?: string | null;
    geminiApiKey?: string | null;
}
export interface EvalSettingsResolved {
    judgeModelProvider: EvalProviderENUM;
    judgeModelId: string;
    ollamaBaseUrl: string | null;
    anthropicApiKey: string | null;
    openaiApiKey: string | null;
    geminiApiKey: string | null;
}
export declare const EVAL_SETTINGS_SINGLETON_ID: "00000000-0000-0000-0000-000000000001";
export declare function apiKeyForProvider(settings: EvalSettingsResolved, provider: EvalProviderENUM): string | null;
export interface CatalogModelDTO {
    modelId: string;
    label: string;
    family?: string;
}
export interface CatalogProviderDTO {
    provider: EvalProviderENUM;
    configured: boolean;
    models: CatalogModelDTO[];
}
export interface CatalogResponseDTO {
    providers: CatalogProviderDTO[];
}
export interface TestProviderKeyDTO {
    provider: EvalProviderENUM;
    /** Optional unsaved key to test before saving; when omitted, tests the stored key. */
    apiKey?: string;
    /** Optional unsaved Ollama baseUrl to test before saving; when omitted, tests the stored URL. */
    ollamaBaseUrl?: string;
}
export interface TestProviderKeyResultDTO {
    provider: EvalProviderENUM;
    ok: boolean;
    latencyMs: number;
    /** Safe, human-readable status or sanitized failure message (never echoes API keys). */
    message: string;
}
export interface RunSnapshotSseEvent {
    type: 'run.snapshot';
    runId: string;
    status: EvalRunStatusENUM;
    totalCells: number;
    completedCells: number;
    passedCells: number;
    failedCells: number;
    erroredCells: number;
    totalCostUsd: number;
}
export interface CellStatusSseEvent {
    type: 'cell.status';
    cellId: string;
    status: EvalRunCellStatusENUM;
}
export interface CellCompletedSseEvent {
    type: 'cell.completed';
    cellId: string;
    status: EvalRunCellStatusENUM;
    passedDelta?: number;
    failedDelta?: number;
    erroredDelta?: number;
    costDelta?: number;
}
export interface RunCompletedSseEvent {
    type: 'run.completed';
    runId?: string;
    status: EvalRunStatusENUM;
    totalCells?: number;
    completedCells?: number;
    passedCells?: number;
    failedCells?: number;
    erroredCells?: number;
    totalCostUsd?: number;
}
export type EvalSseEvent = RunSnapshotSseEvent | CellStatusSseEvent | CellCompletedSseEvent | RunCompletedSseEvent;
export interface HealthStatusDTO {
    status: 'ok';
}
export interface HealthDetailsDTO {
    status: 'ok';
    service: string;
    timestamp: string;
}
export interface EvalAiStatusDTO {
    enabled: boolean;
    provider: EvalProviderENUM;
    model: string;
}
export interface EvalAiChatRequestDTO {
    messages: Array<Record<string, unknown>>;
}
export type EvalMcpRole = 'viewer' | 'operator' | 'admin';
export interface EvalApiKeyMetadataDTO {
    id: string;
    name: string;
    keyPrefix: string;
    role: EvalMcpRole;
    scopes: string[];
    lastUsedAt: string | null;
    revokedAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface CreateEvalApiKeyDTO {
    name: string;
    role: EvalMcpRole;
    scopes?: string[];
}
export interface IssuedEvalApiKeyDTO extends EvalApiKeyMetadataDTO {
    plaintext: string;
}
