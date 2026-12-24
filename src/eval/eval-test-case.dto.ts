import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';
import { EvalTestCase } from './eval-test-case.entity.js';
import { EvalTestCaseTool } from './eval-test-case-tool.entity.js';

export class EvalTestCaseToolInputDTO {
  @ApiProperty({ minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @ApiProperty({ minLength: 1 })
  @IsString()
  @MinLength(1)
  description!: string;

  @ApiProperty({ description: 'JSON Schema for the tool args', type: 'object', additionalProperties: true })
  @IsObject()
  inputSchema!: Record<string, unknown>;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  ordering?: number;
}

export class CreateEvalTestCaseDTO {
  @ApiProperty({ minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({ maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ enum: EvalInputTypeENUM })
  @IsEnum(EvalInputTypeENUM)
  inputType!: EvalInputTypeENUM;

  @ApiProperty({ type: 'object', additionalProperties: true })
  @IsObject()
  inputs!: Record<string, unknown>;

  @ApiProperty({ minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  expectedToolName!: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  @IsObject()
  expectedArgs!: Record<string, unknown>;

  @ApiProperty({ type: EvalValidationRulesDTO })
  @ValidateNested()
  @Type(() => EvalValidationRulesDTO)
  validationRules!: EvalValidationRulesDTO;

  @ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO })
  @IsOptional()
  @ValidateNested()
  @Type(() => EvalPayloadJudgeConfigDTO)
  payloadJudge?: EvalPayloadJudgeConfigDTO;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({ type: [EvalTestCaseToolInputDTO], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => EvalTestCaseToolInputDTO)
  tools!: EvalTestCaseToolInputDTO[];
}

export class UpdateEvalTestCaseDTO {
  @ApiPropertyOptional({ minLength: 1, maxLength: 200 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional({ maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ enum: EvalInputTypeENUM })
  @IsOptional()
  @IsEnum(EvalInputTypeENUM)
  inputType?: EvalInputTypeENUM;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  inputs?: Record<string, unknown>;

  @ApiPropertyOptional({ minLength: 1, maxLength: 200 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  expectedToolName?: string;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  expectedArgs?: Record<string, unknown>;

  @ApiPropertyOptional({ type: EvalValidationRulesDTO })
  @IsOptional()
  @ValidateNested()
  @Type(() => EvalValidationRulesDTO)
  validationRules?: EvalValidationRulesDTO;

  @ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO })
  @IsOptional()
  @ValidateNested()
  @Type(() => EvalPayloadJudgeConfigDTO)
  payloadJudge?: EvalPayloadJudgeConfigDTO;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({
    type: [EvalTestCaseToolInputDTO],
    description: 'When provided, replaces the entire tool list (delete + insert).',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => EvalTestCaseToolInputDTO)
  tools?: EvalTestCaseToolInputDTO[];
}

export class CloneEvalTestCaseDTO {
  @ApiProperty({ minLength: 1, maxLength: 200 })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
}

export class EvalTestCaseToolDTO {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  testCaseId!: string;

  @ApiProperty({ maxLength: 200 })
  name!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  inputSchema!: Record<string, unknown>;

  @ApiProperty()
  ordering!: number;

  static fromEntity(t: EvalTestCaseTool): EvalTestCaseToolDTO {
    return {
      id: t.id,
      testCaseId: t.testCaseId,
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
      ordering: t.ordering,
    };
  }
}

export class EvalTestCaseDTO {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ enum: EvalInputTypeENUM })
  inputType!: EvalInputTypeENUM;

  @ApiProperty({ type: 'object', additionalProperties: true })
  inputs!: Record<string, unknown>;

  @ApiProperty()
  expectedToolName!: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  expectedArgs!: Record<string, unknown>;

  @ApiProperty({ type: EvalValidationRulesDTO })
  validationRules!: EvalValidationRulesDTO;

  @ApiProperty({ type: EvalPayloadJudgeConfigDTO, nullable: true })
  payloadJudge!: EvalPayloadJudgeConfigDTO | null;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty()
  enabled!: boolean;

  @ApiProperty({ nullable: true })
  createdBy!: string | null;

  @ApiProperty({ nullable: true })
  updatedBy!: string | null;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;

  @ApiProperty({ type: [EvalTestCaseToolDTO] })
  tools!: EvalTestCaseToolDTO[];

  static fromEntity(tc: EvalTestCase): EvalTestCaseDTO {
    return {
      id: tc.id,
      name: tc.name,
      description: tc.description,
      inputType: tc.inputType,
      inputs: tc.inputs,
      expectedToolName: tc.expectedToolName,
      expectedArgs: tc.expectedArgs,
      validationRules: tc.validationRules,
      payloadJudge: tc.payloadJudge ?? null,
      tags: tc.tags,
      enabled: tc.enabled,
      createdBy: tc.createdBy,
      updatedBy: tc.updatedBy,
      createdAt: tc.createdAt.toISOString(),
      updatedAt: tc.updatedAt.toISOString(),
      tools: (tc.tools ?? []).map((t) => EvalTestCaseToolDTO.fromEntity(t)),
    };
  }
}
