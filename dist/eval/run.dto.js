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
import { EvalRunKindENUM, EvalRunStatusENUM } from '../enums/index.js';
export class RunDTO {
    id;
    testCaseId;
    testCaseSnapshot;
    kind;
    triggeredByUserId;
    status;
    totalCells;
    completedCells;
    passedCells;
    failedCells;
    erroredCells;
    totalCostUsd;
    startedAt;
    completedAt;
    createdAt;
}
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunDTO.prototype, "id", void 0);
__decorate([
    ApiProperty({ format: 'uuid' }),
    __metadata("design:type", String)
], RunDTO.prototype, "testCaseId", void 0);
__decorate([
    ApiProperty({ type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], RunDTO.prototype, "testCaseSnapshot", void 0);
__decorate([
    ApiProperty({ enum: EvalRunKindENUM }),
    __metadata("design:type", String)
], RunDTO.prototype, "kind", void 0);
__decorate([
    ApiProperty({ nullable: true }),
    __metadata("design:type", Object)
], RunDTO.prototype, "triggeredByUserId", void 0);
__decorate([
    ApiProperty({ enum: EvalRunStatusENUM }),
    __metadata("design:type", String)
], RunDTO.prototype, "status", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "totalCells", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "completedCells", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "passedCells", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "failedCells", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "erroredCells", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Number)
], RunDTO.prototype, "totalCostUsd", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time', nullable: true }),
    __metadata("design:type", Object)
], RunDTO.prototype, "startedAt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time', nullable: true }),
    __metadata("design:type", Object)
], RunDTO.prototype, "completedAt", void 0);
__decorate([
    ApiProperty({ type: String, format: 'date-time' }),
    __metadata("design:type", String)
], RunDTO.prototype, "createdAt", void 0);
