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
import { EvalProviderENUM, EvalRunCellStatusENUM } from '../enums/index.js';
export class RunCellDTO {
    id;
    runId;
    provider;
    modelId;
    status;
    capturedOutput;
    capturedJson;
    judgeVerdict;
    diffSummary;
    tokensIn;
    tokensOut;
    latencyMs;
    costUsd;
    errorCode;
    errorMessage;
    attempt;
    createdAt;
    completedAt;
}
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunCellDTO.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunCellDTO.prototype, "runId", void 0);
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    __metadata("design:type", String)
], RunCellDTO.prototype, "provider", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], RunCellDTO.prototype, "modelId", void 0);
__decorate([
    ApiProperty({ enum: EvalRunCellStatusENUM }),
    __metadata("design:type", String)
], RunCellDTO.prototype, "status", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "capturedOutput", void 0);
__decorate([
    ApiProperty({ nullable: true, type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "capturedJson", void 0);
__decorate([
    ApiProperty({ nullable: true, type: 'object', additionalProperties: true, description: '{equivalent: bool, reasoning: string}' }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "judgeVerdict", void 0);
__decorate([
    ApiProperty({ nullable: true, type: 'object', additionalProperties: true, description: '{missingKeys, extraKeys, diffPaths}' }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "diffSummary", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellDTO.prototype, "tokensIn", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellDTO.prototype, "tokensOut", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellDTO.prototype, "latencyMs", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "costUsd", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "errorCode", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "errorMessage", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellDTO.prototype, "attempt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time' }),
    __metadata("design:type", String)
], RunCellDTO.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time', nullable: true }),
    __metadata("design:type", Object)
], RunCellDTO.prototype, "completedAt", void 0);
/**
 * Table-view variant — omits heavy payload fields (capturedOutput, capturedJson,
 * judgeVerdict, diffSummary). Used by the Runs list to keep responses lean.
 */
export class RunCellSummaryDTO {
    id;
    runId;
    provider;
    modelId;
    status;
    tokensIn;
    tokensOut;
    latencyMs;
    costUsd;
    errorCode;
    errorMessage;
    attempt;
    createdAt;
    completedAt;
}
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "runId", void 0);
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "provider", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "modelId", void 0);
__decorate([
    ApiProperty({ enum: EvalRunCellStatusENUM }),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "status", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellSummaryDTO.prototype, "tokensIn", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellSummaryDTO.prototype, "tokensOut", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellSummaryDTO.prototype, "latencyMs", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellSummaryDTO.prototype, "costUsd", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellSummaryDTO.prototype, "errorCode", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunCellSummaryDTO.prototype, "errorMessage", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunCellSummaryDTO.prototype, "attempt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time' }),
    __metadata("design:type", String)
], RunCellSummaryDTO.prototype, "createdAt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time', nullable: true }),
    __metadata("design:type", Object)
], RunCellSummaryDTO.prototype, "completedAt", void 0);
