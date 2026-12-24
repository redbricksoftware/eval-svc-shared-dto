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
import { IsEnum, IsOptional, IsString, IsUrl, MaxLength, } from 'class-validator';
import { EvalProviderENUM } from '../enums/index.js';
/**
 * Platform-wide eval-svc configuration. Singleton — one row in
 * `eval_settings`. PLATFORM_ADMIN-only via the /admin/eval-svc/* proxy.
 *
 * API keys are NEVER returned in this DTO (only the `hasXKey` booleans).
 * Use UpdateEvalSettingsDTO to set/clear them.
 */
export class EvalSettingsDTO {
    judgeModelProvider;
    judgeModelId;
    ollamaBaseUrl;
    hasAnthropicKey;
    hasOpenaiKey;
    hasGeminiKey;
    updatedAt;
}
__decorate([
    ApiProperty({ enum: EvalProviderENUM }),
    __metadata("design:type", String)
], EvalSettingsDTO.prototype, "judgeModelProvider", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalSettingsDTO.prototype, "judgeModelId", void 0);
__decorate([
    ApiProperty({ nullable: true, description: 'Ollama base URL when provider=OLLAMA' }),
    __metadata("design:type", Object)
], EvalSettingsDTO.prototype, "ollamaBaseUrl", void 0);
__decorate([
    ApiProperty({ description: 'true if an Anthropic API key is stored (value never returned)' }),
    __metadata("design:type", Boolean)
], EvalSettingsDTO.prototype, "hasAnthropicKey", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], EvalSettingsDTO.prototype, "hasOpenaiKey", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", Boolean)
], EvalSettingsDTO.prototype, "hasGeminiKey", void 0);
__decorate([
    ApiProperty(),
    __metadata("design:type", String)
], EvalSettingsDTO.prototype, "updatedAt", void 0);
/**
 * Partial update — only fields included in the request body are applied.
 * For API keys: `null` clears the stored value, a string sets it,
 * field absence is a no-op.
 */
export class UpdateEvalSettingsDTO {
    judgeModelProvider;
    judgeModelId;
    // M10: reject a non-URL at ingest (SSRF write-path). @IsOptional skips both
    // `null` (clears the value) and `undefined` (no-op), so only a non-null string
    // is URL-validated. require_tld:false permits bare hosts like
    // http://localhost:11434 / http://ollama.internal:11434.
    ollamaBaseUrl;
    anthropicApiKey;
    openaiApiKey;
    geminiApiKey;
}
__decorate([
    ApiProperty({ enum: EvalProviderENUM, required: false }),
    IsOptional(),
    IsEnum(EvalProviderENUM),
    __metadata("design:type", String)
], UpdateEvalSettingsDTO.prototype, "judgeModelProvider", void 0);
__decorate([
    ApiProperty({ required: false }),
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], UpdateEvalSettingsDTO.prototype, "judgeModelId", void 0);
__decorate([
    ApiProperty({ required: false, nullable: true }),
    IsOptional(),
    IsString(),
    IsUrl({ protocols: ['http', 'https'], require_tld: false }),
    MaxLength(500),
    __metadata("design:type", Object)
], UpdateEvalSettingsDTO.prototype, "ollamaBaseUrl", void 0);
__decorate([
    ApiProperty({ required: false, nullable: true, description: 'null clears the key; a string sets it' }),
    IsOptional(),
    __metadata("design:type", Object)
], UpdateEvalSettingsDTO.prototype, "anthropicApiKey", void 0);
__decorate([
    ApiProperty({ required: false, nullable: true }),
    IsOptional(),
    __metadata("design:type", Object)
], UpdateEvalSettingsDTO.prototype, "openaiApiKey", void 0);
__decorate([
    ApiProperty({ required: false, nullable: true }),
    IsOptional(),
    __metadata("design:type", Object)
], UpdateEvalSettingsDTO.prototype, "geminiApiKey", void 0);
// Used by both eval-svc (entity PrimaryColumn default) and the seeder to
// resolve the singleton row id.
export const EVAL_SETTINGS_SINGLETON_ID = '00000000-0000-0000-0000-000000000001';
// Convenience for picking the right field from EvalSettingsResolved.
export function apiKeyForProvider(settings, provider) {
    switch (provider) {
        case EvalProviderENUM.ANTHROPIC:
            return settings.anthropicApiKey;
        case EvalProviderENUM.OPENAI:
            return settings.openaiApiKey;
        case EvalProviderENUM.GEMINI:
            return settings.geminiApiKey;
        case EvalProviderENUM.OLLAMA:
            return null;
    }
}
