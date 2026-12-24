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
import { ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsEnum, IsObject, IsOptional, IsString, MaxLength, MinLength, ValidateNested, } from 'class-validator';
import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';
export class EvalTestCaseToolInputDTO {
    name;
    description;
    inputSchema;
    ordering;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 200 }),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], EvalTestCaseToolInputDTO.prototype, "name", void 0);
__decorate([
    ApiProperty({ minLength: 1 }),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], EvalTestCaseToolInputDTO.prototype, "description", void 0);
__decorate([
    ApiProperty({ description: 'JSON Schema for the tool args', type: 'object', additionalProperties: true }),
    IsObject(),
    __metadata("design:type", Object)
], EvalTestCaseToolInputDTO.prototype, "inputSchema", void 0);
__decorate([
    ApiPropertyOptional({ default: 0 }),
    IsOptional(),
    __metadata("design:type", Number)
], EvalTestCaseToolInputDTO.prototype, "ordering", void 0);
export class CreateEvalTestCaseDTO {
    name;
    description;
    inputType;
    inputs;
    expectedToolName;
    expectedArgs;
    validationRules;
    payloadJudge;
    tags;
    enabled;
    tools;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 200 }),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], CreateEvalTestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional({ maxLength: 2000 }),
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateEvalTestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiProperty({ enum: EvalInputTypeENUM }),
    IsEnum(EvalInputTypeENUM),
    __metadata("design:type", String)
], CreateEvalTestCaseDTO.prototype, "inputType", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    IsObject(),
    __metadata("design:type", Object)
], CreateEvalTestCaseDTO.prototype, "inputs", void 0);
__decorate([
    ApiProperty({ minLength: 1, maxLength: 200 }),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], CreateEvalTestCaseDTO.prototype, "expectedToolName", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    IsObject(),
    __metadata("design:type", Object)
], CreateEvalTestCaseDTO.prototype, "expectedArgs", void 0);
__decorate([
    ApiProperty({ type: EvalValidationRulesDTO }),
    ValidateNested(),
    Type(() => EvalValidationRulesDTO),
    __metadata("design:type", EvalValidationRulesDTO)
], CreateEvalTestCaseDTO.prototype, "validationRules", void 0);
__decorate([
    ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO }),
    IsOptional(),
    ValidateNested(),
    Type(() => EvalPayloadJudgeConfigDTO),
    __metadata("design:type", EvalPayloadJudgeConfigDTO)
], CreateEvalTestCaseDTO.prototype, "payloadJudge", void 0);
__decorate([
    ApiPropertyOptional({ type: [String] }),
    IsOptional(),
    IsArray(),
    ArrayUnique(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateEvalTestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiPropertyOptional({ default: true }),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateEvalTestCaseDTO.prototype, "enabled", void 0);
__decorate([
    ApiProperty({ type: [EvalTestCaseToolInputDTO], minItems: 1 }),
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => EvalTestCaseToolInputDTO),
    __metadata("design:type", Array)
], CreateEvalTestCaseDTO.prototype, "tools", void 0);
export class UpdateEvalTestCaseDTO {
    name;
    description;
    inputType;
    inputs;
    expectedToolName;
    expectedArgs;
    validationRules;
    payloadJudge;
    tags;
    enabled;
    tools;
}
__decorate([
    ApiPropertyOptional({ minLength: 1, maxLength: 200 }),
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], UpdateEvalTestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional({ maxLength: 2000 }),
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], UpdateEvalTestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiPropertyOptional({ enum: EvalInputTypeENUM }),
    IsOptional(),
    IsEnum(EvalInputTypeENUM),
    __metadata("design:type", String)
], UpdateEvalTestCaseDTO.prototype, "inputType", void 0);
__decorate([
    ApiPropertyOptional({ type: 'object', additionalProperties: true }),
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], UpdateEvalTestCaseDTO.prototype, "inputs", void 0);
__decorate([
    ApiPropertyOptional({ minLength: 1, maxLength: 200 }),
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], UpdateEvalTestCaseDTO.prototype, "expectedToolName", void 0);
__decorate([
    ApiPropertyOptional({ type: 'object', additionalProperties: true }),
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], UpdateEvalTestCaseDTO.prototype, "expectedArgs", void 0);
__decorate([
    ApiPropertyOptional({ type: EvalValidationRulesDTO }),
    IsOptional(),
    ValidateNested(),
    Type(() => EvalValidationRulesDTO),
    __metadata("design:type", EvalValidationRulesDTO)
], UpdateEvalTestCaseDTO.prototype, "validationRules", void 0);
__decorate([
    ApiPropertyOptional({ type: EvalPayloadJudgeConfigDTO }),
    IsOptional(),
    ValidateNested(),
    Type(() => EvalPayloadJudgeConfigDTO),
    __metadata("design:type", EvalPayloadJudgeConfigDTO)
], UpdateEvalTestCaseDTO.prototype, "payloadJudge", void 0);
__decorate([
    ApiPropertyOptional({ type: [String] }),
    IsOptional(),
    IsArray(),
    ArrayUnique(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], UpdateEvalTestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateEvalTestCaseDTO.prototype, "enabled", void 0);
__decorate([
    ApiPropertyOptional({
        type: [EvalTestCaseToolInputDTO],
        description: 'When provided, replaces the entire tool list (delete + insert).',
    }),
    IsOptional(),
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => EvalTestCaseToolInputDTO),
    __metadata("design:type", Array)
], UpdateEvalTestCaseDTO.prototype, "tools", void 0);
export class CloneEvalTestCaseDTO {
    name;
}
__decorate([
    ApiProperty({ minLength: 1, maxLength: 200 }),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], CloneEvalTestCaseDTO.prototype, "name", void 0);
export class EvalTestCaseToolDTO {
    id;
    testCaseId;
    name;
    description;
    inputSchema;
    ordering;
    static fromEntity(t) {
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
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCaseToolDTO.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCaseToolDTO.prototype, "testCaseId", void 0);
__decorate([
    ApiProperty({ maxLength: 200 }),
    __metadata("design:type", String)
], EvalTestCaseToolDTO.prototype, "name", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalTestCaseToolDTO.prototype, "description", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalTestCaseToolDTO.prototype, "inputSchema", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalTestCaseToolDTO.prototype, "ordering", void 0);
export class EvalTestCaseDTO {
    id;
    name;
    description;
    inputType;
    inputs;
    expectedToolName;
    expectedArgs;
    validationRules;
    payloadJudge;
    tags;
    enabled;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
    tools;
    static fromEntity(tc) {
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
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiProperty({ enum: EvalInputTypeENUM }),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "inputType", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "inputs", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "expectedToolName", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "expectedArgs", void 0);
__decorate([
    ApiProperty({ type: EvalValidationRulesDTO }),
    __metadata("design:type", EvalValidationRulesDTO)
], EvalTestCaseDTO.prototype, "validationRules", void 0);
__decorate([
    ApiProperty({ type: EvalPayloadJudgeConfigDTO, nullable: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "payloadJudge", void 0);
__decorate([
    ApiProperty({ type: [String] }),
    __metadata("design:type", Array)
], EvalTestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], EvalTestCaseDTO.prototype, "enabled", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "createdBy", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalTestCaseDTO.prototype, "updatedBy", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalTestCaseDTO.prototype, "updatedAt", void 0);
__decorate([
    ApiProperty({ type: [EvalTestCaseToolDTO] }),
    __metadata("design:type", Array)
], EvalTestCaseDTO.prototype, "tools", void 0);
