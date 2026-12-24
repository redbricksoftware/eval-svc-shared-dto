/**
 * LLM providers eval-svc supports for v1. Distinct from AssistProviderENUM
 * (which lists Assist-specific providers) and any token-svc provider tracking.
 */
export var EvalProviderENUM;
(function (EvalProviderENUM) {
    EvalProviderENUM["ANTHROPIC"] = "ANTHROPIC";
    EvalProviderENUM["OPENAI"] = "OPENAI";
    EvalProviderENUM["GEMINI"] = "GEMINI";
    EvalProviderENUM["OLLAMA"] = "OLLAMA";
})(EvalProviderENUM || (EvalProviderENUM = {}));
