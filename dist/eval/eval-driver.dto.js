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
export class EvalToolCallDTO {
    name;
    args;
    malformed;
}
__decorate([
    ApiProperty({ description: 'Tool name the LLM called' }),
    __metadata("design:type", String)
], EvalToolCallDTO.prototype, "name", void 0);
__decorate([
    ApiProperty({ description: 'Arguments object the LLM passed', type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalToolCallDTO.prototype, "args", void 0);
__decorate([
    ApiPropertyOptional({
        description: 'True when the model emitted tool args that were unparseable JSON or a non-object (distinct from "no args" → empty object). Lets the harness flag a malformed call instead of scoring it as empty-args.',
    }),
    __metadata("design:type", Boolean)
], EvalToolCallDTO.prototype, "malformed", void 0);
export class EvalDriverTokensDTO {
    in;
    out;
    cached;
}
__decorate([
    ApiProperty({ description: 'Input / prompt tokens' }),
    __metadata("design:type", Number)
], EvalDriverTokensDTO.prototype, "in", void 0);
__decorate([
    ApiProperty({ description: 'Output / completion tokens' }),
    __metadata("design:type", Number)
], EvalDriverTokensDTO.prototype, "out", void 0);
__decorate([
    ApiPropertyOptional({ description: 'Cached tokens (Anthropic / OpenAI prompt caching)' }),
    __metadata("design:type", Number)
], EvalDriverTokensDTO.prototype, "cached", void 0);
export class EvalDriverResultDTO {
    rawResponse;
    toolCalls;
    textContent;
    tokens;
    latencyMs;
}
__decorate([
    ApiProperty({ description: 'Provider raw response (for debug-without-rerun)', type: 'object', additionalProperties: true }),
    __metadata("design:type", Object)
], EvalDriverResultDTO.prototype, "rawResponse", void 0);
__decorate([
    ApiProperty({ type: [EvalToolCallDTO] }),
    __metadata("design:type", Array)
], EvalDriverResultDTO.prototype, "toolCalls", void 0);
__decorate([
    ApiProperty({ nullable: true, description: 'Free-text the model emitted alongside (or instead of) a tool call' }),
    __metadata("design:type", Object)
], EvalDriverResultDTO.prototype, "textContent", void 0);
__decorate([
    ApiProperty({ type: EvalDriverTokensDTO }),
    __metadata("design:type", EvalDriverTokensDTO)
], EvalDriverResultDTO.prototype, "tokens", void 0);
__decorate([
    ApiProperty({ description: 'Wall-clock duration of the provider call, ms' }),
    __metadata("design:type", Number)
], EvalDriverResultDTO.prototype, "latencyMs", void 0);
