import { EvalProviderENUM, } from './enums.js';
export const EVAL_SETTINGS_SINGLETON_ID = '00000000-0000-0000-0000-000000000001';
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
