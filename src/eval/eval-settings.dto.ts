import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { EvalProviderENUM } from '../enums/index.js';

/**
 * Platform-wide eval-svc configuration. Singleton — one row in
 * `eval_settings`. PLATFORM_ADMIN-only via the /admin/eval-svc/* proxy.
 *
 * API keys are NEVER returned in this DTO (only the `hasXKey` booleans).
 * Use UpdateEvalSettingsDTO to set/clear them.
 */
export class EvalSettingsDTO {
  @ApiProperty({ enum: EvalProviderENUM })
  judgeModelProvider!: EvalProviderENUM;

  @ApiProperty()
  judgeModelId!: string;

  @ApiProperty({ nullable: true, description: 'Ollama base URL when provider=OLLAMA' })
  ollamaBaseUrl!: string | null;

  @ApiProperty({ description: 'true if an Anthropic API key is stored (value never returned)' })
  hasAnthropicKey!: boolean;

  @ApiProperty()
  hasOpenaiKey!: boolean;

  @ApiProperty()
  hasGeminiKey!: boolean;

  @ApiProperty()
  updatedAt!: string;
}

/**
 * Partial update — only fields included in the request body are applied.
 * For API keys: `null` clears the stored value, a string sets it,
 * field absence is a no-op.
 */
export class UpdateEvalSettingsDTO {
  @ApiProperty({ enum: EvalProviderENUM, required: false })
  @IsOptional()
  @IsEnum(EvalProviderENUM)
  judgeModelProvider?: EvalProviderENUM;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  judgeModelId?: string;

  // M10: reject a non-URL at ingest (SSRF write-path). @IsOptional skips both
  // `null` (clears the value) and `undefined` (no-op), so only a non-null string
  // is URL-validated. require_tld:false permits bare hosts like
  // http://localhost:11434 / http://ollama.internal:11434.
  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  @IsString()
  @IsUrl({ protocols: ['http', 'https'], require_tld: false })
  @MaxLength(500)
  ollamaBaseUrl?: string | null;

  @ApiProperty({ required: false, nullable: true, description: 'null clears the key; a string sets it' })
  @IsOptional()
  anthropicApiKey?: string | null;

  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  openaiApiKey?: string | null;

  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  geminiApiKey?: string | null;
}

/**
 * In-process shape used by JudgeService and the cell worker — includes the
 * actual API keys. NEVER serialize this to clients; the DTO above is what
 * goes over the wire.
 */
export interface EvalSettingsResolved {
  judgeModelProvider: EvalProviderENUM;
  judgeModelId: string;
  ollamaBaseUrl: string | null;
  anthropicApiKey: string | null;
  openaiApiKey: string | null;
  geminiApiKey: string | null;
}

// Used by both eval-svc (entity PrimaryColumn default) and the seeder to
// resolve the singleton row id.
export const EVAL_SETTINGS_SINGLETON_ID =
  '00000000-0000-0000-0000-000000000001' as const;

// Convenience for picking the right field from EvalSettingsResolved.
export function apiKeyForProvider(
  settings: EvalSettingsResolved,
  provider: EvalProviderENUM,
): string | null {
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
