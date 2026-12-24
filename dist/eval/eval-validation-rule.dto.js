var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString, ValidateNested, } from 'class-validator';
import { EvalMatcherENUM } from '../enums/eval-matcher.enum.js';
import { EvalPresenceENUM } from '../enums/eval-presence.enum.js';
import { EvalJudgeInvokeWhenENUM } from '../enums/eval-judge-invoke-when.enum.js';
import { EvalToolNameMatcherENUM } from '../enums/eval-tool-name-matcher.enum.js';
export class EvalValidationRuleDTO {
    path;
    presence;
    matcher;
    expected;
    values;
    pattern;
    flags;
    jsonPathExpression;
    judgePrompt;
    judgeModel;
}
__decorate([
    ApiProperty({ description: 'JSONPath into expectedArgs, e.g. "$.customer.email"' }),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "path", void 0);
__decorate([
    ApiProperty({ enum: EvalPresenceENUM }),
    IsEnum(EvalPresenceENUM),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "presence", void 0);
__decorate([
    ApiProperty({ enum: EvalMatcherENUM }),
    IsEnum(EvalMatcherENUM),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "matcher", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Expected value for EQUALS / ALLOW_NULL fallback' }),
    IsOptional(),
    __metadata("design:type", Object)
], EvalValidationRuleDTO.prototype, "expected", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Allowed values for ONE_OF', type: [Object] }),
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], EvalValidationRuleDTO.prototype, "values", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Regex pattern for REGEX' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "pattern", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Regex flags for REGEX' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "flags", void 0);
__decorate([
    ApiPropertyOptional({ description: 'JSONPath query for JSONPATH_EQUALS' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "jsonPathExpression", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Override default judge prompt for LLM_JUDGE' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "judgePrompt", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Override default judge model for LLM_JUDGE' }),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalValidationRuleDTO.prototype, "judgeModel", void 0);
export class EvalPayloadJudgeConfigDTO {
    enabled;
    invokeWhen;
    judgePrompt;
    judgeModel;
}
__decorate([
    ApiProperty(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], EvalPayloadJudgeConfigDTO.prototype, "enabled", void 0);
__decorate([
    ApiProperty({ enum: EvalJudgeInvokeWhenENUM }),
    IsEnum(EvalJudgeInvokeWhenENUM),
    __metadata("design:type", String)
], EvalPayloadJudgeConfigDTO.prototype, "invokeWhen", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalPayloadJudgeConfigDTO.prototype, "judgePrompt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EvalPayloadJudgeConfigDTO.prototype, "judgeModel", void 0);
export class EvalValidationRulesDTO {
    toolNameMatcher;
    toolNameOneOf;
    fields;
    payloadJudge;
}
__decorate([
    ApiPropertyOptional({ enum: EvalToolNameMatcherENUM, description: 'How to validate the tool name itself' }),
    IsOptional(),
    IsEnum(EvalToolNameMatcherENUM),
    __metadata("design:type", String)
], EvalValidationRulesDTO.prototype, "toolNameMatcher", void 0);
__decorate([
    ApiPropertyOptional({ type: [String] }),
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], EvalValidationRulesDTO.prototype, "toolNameOneOf", void 0);
__decorate([
    ApiProperty({ type: [EvalValidationRuleDTO] }),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => EvalValidationRuleDTO),
    __metadata("design:type", Array)
], EvalValidationRulesDTO.prototype, "fields", void 0);
__decorate([
    ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO }),
    IsOptional(),
    ValidateNested(),
    Type(() => EvalPayloadJudgeConfigDTO),
    __metadata("design:type", EvalPayloadJudgeConfigDTO)
], EvalValidationRulesDTO.prototype, "payloadJudge", void 0);
