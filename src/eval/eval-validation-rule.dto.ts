import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { EvalMatcherENUM } from '../enums/eval-matcher.enum.js';
import { EvalPresenceENUM } from '../enums/eval-presence.enum.js';
import { EvalJudgeInvokeWhenENUM } from '../enums/eval-judge-invoke-when.enum.js';
import { EvalToolNameMatcherENUM } from '../enums/eval-tool-name-matcher.enum.js';

export class EvalValidationRuleDTO {
  @ApiProperty({ description: 'JSONPath into expectedArgs, e.g. "$.customer.email"' })
  @IsString()
  path!: string;

  @ApiProperty({ enum: EvalPresenceENUM })
  @IsEnum(EvalPresenceENUM)
  presence!: EvalPresenceENUM;

  @ApiProperty({ enum: EvalMatcherENUM })
  @IsEnum(EvalMatcherENUM)
  matcher!: EvalMatcherENUM;

  @ApiPropertyOptional({ description: 'Expected value for EQUALS / ALLOW_NULL fallback' })
  @IsOptional()
  expected?: unknown;

  @ApiPropertyOptional({ description: 'Allowed values for ONE_OF', type: [Object] })
  @IsOptional()
  @IsArray()
  values?: unknown[];

  @ApiPropertyOptional({ description: 'Regex pattern for REGEX' })
  @IsOptional()
  @IsString()
  pattern?: string;

  @ApiPropertyOptional({ description: 'Regex flags for REGEX' })
  @IsOptional()
  @IsString()
  flags?: string;

  @ApiPropertyOptional({ description: 'JSONPath query for JSONPATH_EQUALS' })
  @IsOptional()
  @IsString()
  jsonPathExpression?: string;

  @ApiPropertyOptional({ description: 'Override default judge prompt for LLM_JUDGE' })
  @IsOptional()
  @IsString()
  judgePrompt?: string;

  @ApiPropertyOptional({ description: 'Override default judge model for LLM_JUDGE' })
  @IsOptional()
  @IsString()
  judgeModel?: string;
}

export class EvalPayloadJudgeConfigDTO {
  @ApiProperty()
  @IsBoolean()
  enabled!: boolean;

  @ApiProperty({ enum: EvalJudgeInvokeWhenENUM })
  @IsEnum(EvalJudgeInvokeWhenENUM)
  invokeWhen!: EvalJudgeInvokeWhenENUM;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  judgePrompt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  judgeModel?: string;
}

export class EvalValidationRulesDTO {
  @ApiPropertyOptional({ enum: EvalToolNameMatcherENUM, description: 'How to validate the tool name itself' })
  @IsOptional()
  @IsEnum(EvalToolNameMatcherENUM)
  toolNameMatcher?: EvalToolNameMatcherENUM;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  toolNameOneOf?: string[];

  @ApiProperty({ type: [EvalValidationRuleDTO] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EvalValidationRuleDTO)
  fields!: EvalValidationRuleDTO[];

  @ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO })
  @IsOptional()
  @ValidateNested()
  @Type(() => EvalPayloadJudgeConfigDTO)
  payloadJudge?: EvalPayloadJudgeConfigDTO;
}
