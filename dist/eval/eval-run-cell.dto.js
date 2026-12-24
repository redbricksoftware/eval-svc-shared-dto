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
    id;
    runId;
    testCaseId;
    testCaseSnapshot;
    provider;
    modelId;
    status;
    inputsSent;
    toolCatalogExposed;
    promptSystem;
    promptUser;
    rawProviderResponse;
    capturedToolName;
    capturedToolArgs;
    validationDetail;
    judgeUsed;
    judgeReasoning;
    tokensIn;
    tokensOut;
    tokensCached;
    latencyProviderMs;
    latencyTotalMs;
    costUsd;
    errorCode;
    errorMessage;
    attempt;
    createdAt;
    completedAt;
    /**
     * Convenience to expose the full driver result for debug. Optional because
     * Plan 3 entity rows will reconstruct it from the row columns rather than
     * persisting it twice.
     */
    driverResult;
}
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid', nullable: true, description: 'NULL for DRY_RUN responses (no run row)' }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "runId", void 0);
__decorate([
    ApiProperty({ format: 'uuid', nullable: true, description: 'Source test case id (NULL if dry-run with overridden inputs)' }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "testCaseId", void 0);
__decorate([
    ApiProperty({ description: 'Snapshot of the test case JSON at execution time', type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "testCaseSnapshot", void 0);
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "provider", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "modelId", void 0);
__decorate([
    ApiProperty({ enum: EvalRunCellStatusENUM }),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "status", void 0);
__decorate([
    ApiProperty({ description: 'What we fed the model', type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "inputsSent", void 0);
__decorate([
    ApiProperty({ description: 'Tool catalog surfaced to the model', type: 'array' }),
    __metadata("design:type", Array)
], EvalRunCellDTO.prototype, "toolCatalogExposed", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "promptSystem", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "promptUser", void 0);
__decorate([
    ApiProperty({ description: 'Provider raw response', type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "rawProviderResponse", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "capturedToolName", void 0);
__decorate([
    ApiProperty({ nullable: true, type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "capturedToolArgs", void 0);
__decorate([
    ApiProperty({ type: EvalValidationResultDTO }),
    __metadata("design:type", EvalValidationResultDTO)
], EvalRunCellDTO.prototype, "validationDetail", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], EvalRunCellDTO.prototype, "judgeUsed", void 0);
__decorate([
    ApiProperty({ nullable: true, description: 'Aggregated judge reasoning (field + payload)' }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "judgeReasoning", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "tokensIn", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "tokensOut", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "tokensCached", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "latencyProviderMs", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "latencyTotalMs", void 0);
__decorate([
    ApiProperty({ nullable: true, description: 'NULL if cost calc unavailable' }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "costUsd", void 0);
__decorate([
    ApiProperty({ nullable: true, description: 'See spec §12.1 error taxonomy' }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "errorCode", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "errorMessage", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], EvalRunCellDTO.prototype, "attempt", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalRunCellDTO.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "completedAt", void 0);
__decorate([
    ApiPropertyOptional({ type: EvalDriverResultDTO, nullable: true }),
    __metadata("design:type", Object)
], EvalRunCellDTO.prototype, "driverResult", void 0);
