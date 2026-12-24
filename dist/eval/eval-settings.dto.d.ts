import { EvalProviderENUM } from '../enums/index.js';
/**
 * Platform-wide eval-svc configuration. Singleton — one row in
 * `eval_settings`. PLATFORM_ADMIN-only via the /admin/eval-svc/* proxy.
 *
 * API keys are NEVER returned in this DTO (only the `hasXKey` booleans).
 * Use UpdateEvalSettingsDTO to set/clear them.
 */
export declare class EvalSettingsDTO {
    judgeModelProvider: EvalProviderENUM;
    judgeModelId: string;
    ollamaBaseUrl: string | null;
    hasAnthropicKey: boolean;
    hasOpenaiKey: boolean;
    hasGeminiKey: boolean;
    updatedAt: string;
}
/**
 * Partial update — only fields included in the request body are applied.
 * For API keys: `null` clears the stored value, a string sets it,
 * field absence is a no-op.
 */
export declare class UpdateEvalSettingsDTO {
    judgeModelProvider?: EvalProviderENUM;
    judgeModelId?: string;
    ollamaBaseUrl?: string | null;
    anthropicApiKey?: string | null;
    openaiApiKey?: string | null;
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
export declare const EVAL_SETTINGS_SINGLETON_ID: "00000000-0000-0000-0000-000000000001";
export declare function apiKeyForProvider(settings: EvalSettingsResolved, provider: EvalProviderENUM): string | null;
