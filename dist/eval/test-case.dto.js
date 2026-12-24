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
import { Transform, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested, } from 'class-validator';
import { EvalTypeENUM } from '../enums/index.js';
import { ModelSelectionDTO } from './model-selection.dto.js';
export class TestCaseDTO {
    id;
    name;
    description;
    systemPrompt;
    userPrompt;
    inputData;
    evalType;
    expectedJson;
    expectedText;
    evalPrompt;
    models;
    fieldOverrides;
    tags;
    enabled;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
}
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "id", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "systemPrompt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "userPrompt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "inputData", void 0);
__decorate([
    ApiProperty({ enum: EvalTypeENUM }),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "evalType", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "expectedJson", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "expectedText", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "evalPrompt", void 0);
__decorate([
    ApiProperty({ type: [ModelSelectionDTO] }),
    __metadata("design:type", Array)
], TestCaseDTO.prototype, "models", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "fieldOverrides", void 0);
__decorate([
    ApiProperty({ type: [String] }),
    __metadata("design:type", Array)
], TestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], TestCaseDTO.prototype, "enabled", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "createdBy", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    __metadata("design:type", Object)
], TestCaseDTO.prototype, "updatedBy", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time' }),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time' }),
    __metadata("design:type", String)
], TestCaseDTO.prototype, "updatedAt", void 0);
export class CreateTestCaseDTO {
    name;
    description;
    systemPrompt;
    userPrompt;
    inputData;
    evalType;
    expectedJson;
    expectedText;
    evalPrompt;
    models;
    fieldOverrides;
    tags;
    enabled;
}
__decorate([
    ApiProperty()
    // Trim first (same as CloneTestCaseDTO) so a whitespace-only name (`'   '`)
    // collapses to `''` and is rejected by @IsNotEmpty rather than persisting a
    // blank name. Guarded by `typeof === 'string'` so a non-string flows through
    // to @IsString untouched and produces the right 400.
    ,
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    IsNotEmpty(),
    MaxLength(200),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "systemPrompt", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "userPrompt", void 0);
__decorate([
    ApiProperty(),
    IsString(),
    MaxLength(50000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "inputData", void 0);
__decorate([
    ApiProperty({ enum: EvalTypeENUM }),
    IsEnum(EvalTypeENUM),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "evalType", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    IsOptional(),
    __metadata("design:type", Object)
], CreateTestCaseDTO.prototype, "expectedJson", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    IsOptional(),
    IsString(),
    MaxLength(50000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "expectedText", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], CreateTestCaseDTO.prototype, "evalPrompt", void 0);
__decorate([
    ApiProperty({ type: [ModelSelectionDTO] }),
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => ModelSelectionDTO),
    __metadata("design:type", Array)
], CreateTestCaseDTO.prototype, "models", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    IsOptional(),
    __metadata("design:type", Object)
], CreateTestCaseDTO.prototype, "fieldOverrides", void 0);
__decorate([
    ApiPropertyOptional({ type: [String] }),
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateTestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiPropertyOptional({ default: true }),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateTestCaseDTO.prototype, "enabled", void 0);
export class UpdateTestCaseDTO {
    name;
    description;
    systemPrompt;
    userPrompt;
    inputData;
    evalType;
    expectedJson;
    expectedText;
    evalPrompt;
    models;
    fieldOverrides;
    tags;
    enabled;
}
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "description", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "systemPrompt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "userPrompt", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(50000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "inputData", void 0);
__decorate([
    ApiPropertyOptional({ enum: EvalTypeENUM }),
    IsOptional(),
    IsEnum(EvalTypeENUM),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "evalType", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    IsOptional(),
    __metadata("design:type", Object)
], UpdateTestCaseDTO.prototype, "expectedJson", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true }),
    IsOptional(),
    IsString(),
    MaxLength(50000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "expectedText", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsString(),
    MaxLength(20000),
    __metadata("design:type", String)
], UpdateTestCaseDTO.prototype, "evalPrompt", void 0);
__decorate([
    ApiPropertyOptional({ type: [ModelSelectionDTO] }),
    IsOptional(),
    IsArray(),
    ArrayMinSize(1),
    ValidateNested({ each: true }),
    Type(() => ModelSelectionDTO),
    __metadata("design:type", Array)
], UpdateTestCaseDTO.prototype, "models", void 0);
__decorate([
    ApiPropertyOptional({ nullable: true, type: 'object', additionalProperties: true }),
    IsOptional(),
    __metadata("design:type", Object)
], UpdateTestCaseDTO.prototype, "fieldOverrides", void 0);
__decorate([
    ApiPropertyOptional({ type: [String] }),
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], UpdateTestCaseDTO.prototype, "tags", void 0);
__decorate([
    ApiPropertyOptional(),
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateTestCaseDTO.prototype, "enabled", void 0);
/**
 * Body for `POST /test-cases/:id/clone`. The clone copies every field from the
 * source case except `name`, which the caller supplies here. Validated by
 * class-validator so an empty/whitespace/non-string name is rejected with 400
 * rather than persisting a blank name or 500-ing on a non-string (H16).
 */
export class CloneTestCaseDTO {
    name;
}
__decorate([
    ApiProperty()
    // Trim first so a whitespace-only name (`'   '`) collapses to `''` and is
    // rejected by @IsNotEmpty (which otherwise treats whitespace as non-empty).
    // Guarded by `typeof === 'string'` so a non-string value flows through to
    // @IsString untouched and produces the right 400 instead of a transform throw.
    ,
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    IsNotEmpty(),
    MaxLength(200),
    __metadata("design:type", String)
], CloneTestCaseDTO.prototype, "name", void 0);
