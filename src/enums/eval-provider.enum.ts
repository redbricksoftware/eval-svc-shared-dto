/**
 * LLM providers eval-svc supports for v1. Distinct from AssistProviderENUM
 * (which lists Assist-specific providers) and any token-svc provider tracking.
 */
export enum EvalProviderENUM {
  ANTHROPIC = 'ANTHROPIC',
  OPENAI = 'OPENAI',
  GEMINI = 'GEMINI',
  OLLAMA = 'OLLAMA',
}
