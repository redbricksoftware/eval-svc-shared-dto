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
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn, } from 'typeorm';
import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalTestCaseTool } from './eval-test-case-tool.entity.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';
let EvalTestCase = class EvalTestCase {
    // PK strategy (M24): eval-svc generates ids application-side via `uuidv7()`
    // (see eval-svc test-cases.service.ts `const id = uuidv7()`) and registers its
    // OWN local TestCaseEntity for schema/migrations — this shared-dto class is a
    // CONTRACT type, not a live TypeORM entity in any DB. We deliberately keep a
    // bare `@PrimaryColumn` here (no DB-side `DEFAULT uuidv7()`): adding one would
    // demand the `pg_uuidv7` extension in the eval DB for a default that never
    // fires, so `@PrimaryUuidV7Column` is intentionally NOT used. See N7.
    id;
    name;
    description;
    inputType;
    inputs;
    expectedToolName;
    expectedArgs;
    // M15: the JSONB columns carry the validation-rules / payload-judge envelopes;
    // typing them as the concrete DTOs (instead of Record<string, unknown>) removes
    // the two `as unknown as` casts in EvalTestCaseDTO.fromEntity.
    validationRules;
    payloadJudge;
    tags;
    enabled;
    createdBy;
    updatedBy;
    createdAt;
    updatedAt;
    tools;
};
__decorate([
    ApiProperty({ format: 'uuid' }),
    PrimaryColumn({ type: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCase.prototype, "id", void 0);
__decorate([
    ApiProperty({ maxLength: 200 }),
    Column({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], EvalTestCase.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional(),
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "description", void 0);
__decorate([
    ApiProperty({ enum: EvalInputTypeENUM, enumName: 'EvalInputTypeENUM' }),
    Column({ type: 'enum', enum: EvalInputTypeENUM, enumName: 'eval_input_type_enum' }),
    __metadata("design:type", String)
], EvalTestCase.prototype, "inputType", void 0);
__decorate([
    ApiProperty({ description: 'JSON object for inputType=JSON, or { text: string } for TEXT', type: 'object', additionalProperties: true }),
    Column({ type: 'jsonb' }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "inputs", void 0);
__decorate([
    ApiProperty({ maxLength: 200 }),
    Column({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], EvalTestCase.prototype, "expectedToolName", void 0);
__decorate([
    ApiProperty({ description: 'Expected MCP tool args object', type: 'object', additionalProperties: true }),
    Column({ type: 'jsonb' }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "expectedArgs", void 0);
__decorate([
    ApiProperty({ description: 'Per-field validation rules envelope (see spec §6)', type: EvalValidationRulesDTO }),
    Column({ type: 'jsonb' }),
    __metadata("design:type", EvalValidationRulesDTO)
], EvalTestCase.prototype, "validationRules", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Optional payload-level judge fallback config', type: EvalPayloadJudgeConfigDTO, nullable: true }),
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "payloadJudge", void 0);
__decorate([
    ApiProperty({ type: [String] }),
    Column({ type: 'text', array: true, default: () => "'{}'::text[]" }),
    __metadata("design:type", Array)
], EvalTestCase.prototype, "tags", void 0);
__decorate([
    ApiProperty(),
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], EvalTestCase.prototype, "enabled", void 0);
__decorate([
    ApiPropertyOptional({ description: 'User ID who created this test case' }),
    Column({ type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "createdBy", void 0);
__decorate([
    ApiPropertyOptional({ description: 'User ID who last updated this test case' }),
    Column({ type: 'varchar', length: 64, nullable: true }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "updatedBy", void 0);
__decorate([
    ApiProperty(),
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], EvalTestCase.prototype, "createdAt", void 0);
__decorate([
    ApiProperty(),
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], EvalTestCase.prototype, "updatedAt", void 0);
__decorate([
    OneToMany(() => EvalTestCaseTool, (tool) => tool.testCase, { cascade: ['insert', 'update'] }),
    __metadata("design:type", Object)
], EvalTestCase.prototype, "tools", void 0);
EvalTestCase = __decorate([
    Entity('test_cases'),
    Index('IDX_test_cases_name', ['name'], { unique: true })
    // M4: `tags` is text[]. The prior `(enabled, tags)` btree could not serve
    // `tags @> ARRAY[...]` containment — GIN is the right method for array search.
    // BUT as of this review eval-svc does NOT filter test_cases by tags anywhere
    // (no @>/&& query), so NO tags index is warranted yet; adding one would be
    // speculative. When tag filtering ships, add `USING gin (tags)` in eval-svc.
    // NOTE: this shared-dto class is a CONTRACT type — not materialized in any DB.
    ,
    Index('IDX_test_cases_enabled', ['enabled'])
], EvalTestCase);
export { EvalTestCase };
