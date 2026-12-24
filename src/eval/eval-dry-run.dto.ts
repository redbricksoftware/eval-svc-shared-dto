import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { EvalProviderENUM } from '../enums/eval-provider.enum.js';

export class EvalDryRunRequestDTO {
  @ApiProperty({ enum: EvalProviderENUM })
  @IsEnum(EvalProviderENUM)
  provider!: EvalProviderENUM;

  @ApiProperty({ minLength: 1, maxLength: 200, description: 'Provider-specific model id (e.g. claude-opus-5-6, gpt-6.2-sol, llama3.1:70b)' })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  modelId!: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: true,
    description: 'Optional override of the test case inputs (lets ops dry-run ad-hoc inputs without re-saving the test case)',
  })
  @IsOptional()
  @IsObject()
  inputs?: Record<string, unknown>;
}
