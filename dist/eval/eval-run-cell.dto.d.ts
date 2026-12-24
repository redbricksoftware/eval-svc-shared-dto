import { EvalProviderENUM } from '../enums/eval-provider.enum.js';
import { EvalRunCellStatusENUM } from '../enums/eval-run-cell-status.enum.js';
import { EvalDriverResultDTO } from './eval-driver.dto.js';
import { EvalValidationResultDTO } from './eval-validation-result.dto.js';
/**
 * Per-cell capture (one (test_case, model) pair, one execution attempt).
 *
 * Plan 2 returns this shape inline as the dry-run response (no DB row).
 * Plan 3 will add the run_cells table + EvalRunCell entity and a
 * RunCellsService.fromEntity() that produces this exact same shape.
 *
 * Fields tied to async-run state (id, runId, attempt, createdAt, completedAt)
 * are present so the contract is stable across Plans 2 and 3. For dry-run
 * responses they hold synthetic UUIDs / `null` / current timestamp.
 */
export declare class EvalRunCellDTO {
    id: string;
    runId: string | null;
    testCaseId: string | null;
    testCaseSnapshot: Record<string, unknown>;
    provider: EvalProviderENUM;
    modelId: string;
    status: EvalRunCellStatusENUM;
    inputsSent: Record<string, unknown>;
    toolCatalogExposed: Record<string, unknown>[];
    promptSystem: string;
    promptUser: string;
    rawProviderResponse: unknown;
    capturedToolName: string | null;
    capturedToolArgs: Record<string, unknown> | null;
    validationDetail: EvalValidationResultDTO;
    judgeUsed: boolean;
    judgeReasoning: string | null;
    tokensIn: number;
    tokensOut: number;
    tokensCached: number;
    latencyProviderMs: number;
    latencyTotalMs: number;
    costUsd: number | null;
    errorCode: string | null;
    errorMessage: string | null;
    attempt: number;
    createdAt: string;
    completedAt: string | null;
    /**
     * Convenience to expose the full driver result for debug. Optional because
     * Plan 3 entity rows will reconstruct it from the row columns rather than
     * persisting it twice.
     */
    driverResult?: EvalDriverResultDTO | null;
}
