import { ApiProperty } from '@nestjs/swagger';
import { EvalProviderENUM, EvalRunCellStatusENUM } from '../enums/index.js';

export class RunCellDTO {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  runId!: string;

  @ApiProperty({ enum: EvalProviderENUM })
  provider!: EvalProviderENUM;

  @ApiProperty()
  modelId!: string;

  @ApiProperty({ enum: EvalRunCellStatusENUM })
  status!: EvalRunCellStatusENUM;

  @ApiProperty({ nullable: true })
  capturedOutput!: string | null;

  @ApiProperty({ nullable: true, type: 'object', additionalProperties: true })
  capturedJson!: unknown | null;

  @ApiProperty({ nullable: true, type: 'object', additionalProperties: true, description: '{equivalent: bool, reasoning: string}' })
  judgeVerdict!: unknown | null;

  @ApiProperty({ nullable: true, type: 'object', additionalProperties: true, description: '{missingKeys, extraKeys, diffPaths}' })
  diffSummary!: unknown | null;

  @ApiProperty()
  tokensIn!: number;

  @ApiProperty()
  tokensOut!: number;

  @ApiProperty()
  latencyMs!: number;

  @ApiProperty({ nullable: true })
  costUsd!: number | null;

  @ApiProperty({ nullable: true })
  errorCode!: string | null;

  @ApiProperty({ nullable: true })
  errorMessage!: string | null;

  @ApiProperty()
  attempt!: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  completedAt!: string | null;
}

/**
 * Table-view variant — omits heavy payload fields (capturedOutput, capturedJson,
 * judgeVerdict, diffSummary). Used by the Runs list to keep responses lean.
 */
export class RunCellSummaryDTO {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  runId!: string;

  @ApiProperty({ enum: EvalProviderENUM })
  provider!: EvalProviderENUM;

  @ApiProperty()
  modelId!: string;

  @ApiProperty({ enum: EvalRunCellStatusENUM })
  status!: EvalRunCellStatusENUM;

  @ApiProperty()
  tokensIn!: number;

  @ApiProperty()
  tokensOut!: number;

  @ApiProperty()
  latencyMs!: number;

  @ApiProperty({ nullable: true })
  costUsd!: number | null;

  @ApiProperty({ nullable: true })
  errorCode!: string | null;

  @ApiProperty({ nullable: true })
  errorMessage!: string | null;

  @ApiProperty()
  attempt!: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  completedAt!: string | null;
}
