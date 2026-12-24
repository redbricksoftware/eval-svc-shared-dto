import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
export class EvalRunCellDTO {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid', nullable: true, description: 'NULL for DRY_RUN responses (no run row)' })
  runId!: string | null;

  @ApiProperty({ format: 'uuid', nullable: true, description: 'Source test case id (NULL if dry-run with overridden inputs)' })
  testCaseId!: string | null;

  @ApiProperty({ description: 'Snapshot of the test case JSON at execution time', type: 'object', additionalProperties: true })
  testCaseSnapshot!: Record<string, unknown>;

  @ApiProperty({ enum: EvalProviderENUM })
  provider!: EvalProviderENUM;

  @ApiProperty()
  modelId!: string;

  @ApiProperty({ enum: EvalRunCellStatusENUM })
  status!: EvalRunCellStatusENUM;

  @ApiProperty({ description: 'What we fed the model', type: 'object', additionalProperties: true })
  inputsSent!: Record<string, unknown>;

  @ApiProperty({ description: 'Tool catalog surfaced to the model', type: 'array' })
  toolCatalogExposed!: Record<string, unknown>[];

  @ApiProperty()
  promptSystem!: string;

  @ApiProperty()
  promptUser!: string;

  @ApiProperty({ description: 'Provider raw response', type: 'object', additionalProperties: true })
  rawProviderResponse!: unknown;

  @ApiProperty({ nullable: true })
  capturedToolName!: string | null;

  @ApiProperty({ nullable: true, type: 'object', additionalProperties: true })
  capturedToolArgs!: Record<string, unknown> | null;

  @ApiProperty({ type: EvalValidationResultDTO })
  validationDetail!: EvalValidationResultDTO;

  @ApiProperty()
  judgeUsed!: boolean;

  @ApiProperty({ nullable: true, description: 'Aggregated judge reasoning (field + payload)' })
  judgeReasoning!: string | null;

  @ApiProperty()
  tokensIn!: number;

  @ApiProperty()
  tokensOut!: number;

  @ApiProperty()
  tokensCached!: number;

  @ApiProperty()
  latencyProviderMs!: number;

  @ApiProperty()
  latencyTotalMs!: number;

  @ApiProperty({ nullable: true, description: 'NULL if cost calc unavailable' })
  costUsd!: number | null;

  @ApiProperty({ nullable: true, description: 'See spec §12.1 error taxonomy' })
  errorCode!: string | null;

  @ApiProperty({ nullable: true })
  errorMessage!: string | null;

  @ApiProperty()
  attempt!: number;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty({ nullable: true })
  completedAt!: string | null;

  /**
   * Convenience to expose the full driver result for debug. Optional because
   * Plan 3 entity rows will reconstruct it from the row columns rather than
   * persisting it twice.
   */
  @ApiPropertyOptional({ type: EvalDriverResultDTO, nullable: true })
  driverResult?: EvalDriverResultDTO | null;
}
