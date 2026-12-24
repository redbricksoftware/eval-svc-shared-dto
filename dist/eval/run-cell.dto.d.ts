import { EvalProviderENUM, EvalRunCellStatusENUM } from '../enums/index.js';
export declare class RunCellDTO {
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
/**
 * Table-view variant — omits heavy payload fields (capturedOutput, capturedJson,
 * judgeVerdict, diffSummary). Used by the Runs list to keep responses lean.
 */
export declare class RunCellSummaryDTO {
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
