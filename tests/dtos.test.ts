import { describe, expect, it } from '@jest/globals';
import { apiKeyForProvider, EvalProviderENUM, EVAL_SETTINGS_SINGLETON_ID } from '../src/index.js';

describe('dtos helpers', () => {
  it('resolves provider API keys cleanly and returns null for OLLAMA', () => {
    const settings = {
      judgeModelProvider: EvalProviderENUM.ANTHROPIC,
      judgeModelId: 'claude-sonnet-4',
      ollamaBaseUrl: null,
      anthropicApiKey: 'sk-ant',
      openaiApiKey: 'sk-oai',
      geminiApiKey: 'aiza-gem',
    };
    expect(EVAL_SETTINGS_SINGLETON_ID).toBe('00000000-0000-0000-0000-000000000001');
    expect(apiKeyForProvider(settings, EvalProviderENUM.ANTHROPIC)).toBe('sk-ant');
    expect(apiKeyForProvider(settings, EvalProviderENUM.OPENAI)).toBe('sk-oai');
    expect(apiKeyForProvider(settings, EvalProviderENUM.GEMINI)).toBe('aiza-gem');
    expect(apiKeyForProvider(settings, EvalProviderENUM.OLLAMA)).toBeNull();
  });
});
