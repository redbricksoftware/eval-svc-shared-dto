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
import { EvalMatcherENUM } from '../enums/eval-matcher.enum.js';
import { EvalPresenceENUM } from '../enums/eval-presence.enum.js';
export class EvalFieldValidationResultDTO {
    path;
    presence;
    matcher;
    expected;
    actual;
    passed;
    reason;
    judgeReasoning;
}
__decorate([
    ApiProperty({ description: 'JSONPath into expectedArgs' }),
    __metadata("design:type", String)
], EvalFieldValidationResultDTO.prototype, "path", void 0);
__decorate([
    ApiProperty({ enum: EvalPresenceENUM }),
    __metadata("design:type", String)
], EvalFieldValidationResultDTO.prototype, "presence", void 0);
__decorate([
    ApiProperty({ enum: EvalMatcherENUM }),
    __metadata("design:type", String)
], EvalFieldValidationResultDTO.prototype, "matcher", void 0);
__decorate([
    ApiPropertyOptional(),
    __metadata("design:type", Object)
], EvalFieldValidationResultDTO.prototype, "expected", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Actual value at path, or undefined if absent' }),
    __metadata("design:type", Object)
], EvalFieldValidationResultDTO.prototype, "actual", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], EvalFieldValidationResultDTO.prototype, "passed", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Why the rule failed (or judge reasoning if matcher=LLM_JUDGE)' }),
    __metadata("design:type", String)
], EvalFieldValidationResultDTO.prototype, "reason", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Free-text judge reasoning when matcher=LLM_JUDGE' }),
    __metadata("design:type", String)
], EvalFieldValidationResultDTO.prototype, "judgeReasoning", void 0);
export class EvalValidationResultDTO {
    passed;
    toolNamePassed;
    fields;
    judgeUsed;
    payloadJudgeReasoning;
    payloadJudgeOverridden;
    payloadJudgeVetoed;
}
__decorate([
    ApiProperty({ description: 'true when toolName matched + every field rule passed (after optional judge override)' }),
    __metadata("design:type", Boolean)
], EvalValidationResultDTO.prototype, "passed", void 0);
__decorate([
    ApiProperty({ description: 'Whether the captured tool name matched the expected (or expected ONE_OF list)' }),
    __metadata("design:type", Boolean)
], EvalValidationResultDTO.prototype, "toolNamePassed", void 0);
__decorate([
    ApiProperty({ type: [EvalFieldValidationResultDTO] }),
    __metadata("design:type", Array)
], EvalValidationResultDTO.prototype, "fields", void 0);
__decorate([
    ApiProperty({ description: 'true if any field judge OR payload judge ran' }),
    __metadata("design:type", Boolean)
], EvalValidationResultDTO.prototype, "judgeUsed", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Aggregated payload-judge reasoning, if invoked' }),
    __metadata("design:type", String)
], EvalValidationResultDTO.prototype, "payloadJudgeReasoning", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Whether payload judge flipped a strict-fail to pass' }),
    __metadata("design:type", Boolean)
], EvalValidationResultDTO.prototype, "payloadJudgeOverridden", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Whether payload judge vetoed a strict-pass (fields passed but judge said not equivalent)' }),
    __metadata("design:type", Boolean)
], EvalValidationResultDTO.prototype, "payloadJudgeVetoed", void 0);
