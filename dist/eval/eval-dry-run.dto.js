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
import { IsEnum, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { EvalProviderENUM } from '../enums/eval-provider.enum.js';
export class EvalDryRunRequestDTO {
    provider;
    modelId;
    inputs;
}
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    IsEnum(EvalProviderENUM),
    __metadata("design:type", String)
], EvalDryRunRequestDTO.prototype, "provider", void 0);
__decorate([
    ApiProperty({ minLength: 1, maxLength: 200, description: 'Provider-specific model id (e.g. claude-opus-5-6, gpt-6.2-sol, llama3.1:70b)' }),
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], EvalDryRunRequestDTO.prototype, "modelId", void 0);
__decorate([
    ApiPropertyOptional({
        type: 'object',
        additionalProperties: true,
        description: 'Optional override of the test case inputs (lets ops dry-run ad-hoc inputs without re-saving the test case)',
    }),
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], EvalDryRunRequestDTO.prototype, "inputs", void 0);
