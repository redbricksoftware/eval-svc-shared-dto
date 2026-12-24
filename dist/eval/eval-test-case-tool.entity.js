var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { EvalTestCase } from './eval-test-case.entity.js';
let EvalTestCaseTool = class EvalTestCaseTool {
    id;
    testCaseId;
    testCase;
    name;
    description;
    inputSchema;
    ordering;
};
__decorate([
    ApiProperty({ format: 'uuid' }),
    PrimaryColumn({ type: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCaseTool.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid' }),
    Column({ type: 'uuid' }),
    __metadata("design:type", String)
], EvalTestCaseTool.prototype, "testCaseId", void 0);
__decorate([
    ManyToOne(() => EvalTestCase, (tc) => tc.tools, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'testCaseId' }),
    __metadata("design:type", Object)
], EvalTestCaseTool.prototype, "testCase", void 0);
__decorate([
    ApiProperty({ maxLength: 200, description: 'Tool name surfaced via MCP tools/list' }),
    Column({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], EvalTestCaseTool.prototype, "name", void 0);
__decorate([
    ApiProperty({ description: 'Description shown to the LLM' }),
    Column({ type: 'text' }),
    __metadata("design:type", String)
], EvalTestCaseTool.prototype, "description", void 0);
__decorate([
    ApiProperty({ description: 'JSON Schema for the tool args', type: 'object', additionalProperties: true }),
    Column({ type: 'jsonb' }),
    __metadata("design:type", Object)
], EvalTestCaseTool.prototype, "inputSchema", void 0);
__decorate([
    ApiProperty({ description: 'Stable display order' }),
    Column({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], EvalTestCaseTool.prototype, "ordering", void 0);
EvalTestCaseTool = __decorate([
    Entity('test_case_tools'),
    Index('IDX_test_case_tools_unique_name', ['testCaseId', 'name'], { unique: true })
], EvalTestCaseTool);
export { EvalTestCaseTool };
