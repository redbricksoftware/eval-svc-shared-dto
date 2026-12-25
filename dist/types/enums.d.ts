export declare enum EvalProviderENUM {
    ANTHROPIC = "ANTHROPIC",
    OPENAI = "OPENAI",
    GEMINI = "GEMINI",
    OLLAMA = "OLLAMA"
}
export declare enum EvalTypeENUM {
    JSON_EXACT = "JSON_EXACT",
    JSON_SCHEMA_ONLY = "JSON_SCHEMA_ONLY",
    JSON_REQUIRED_EXACT = "JSON_REQUIRED_EXACT",
    JSON_REQUIRED_CLOSE = "JSON_REQUIRED_CLOSE",
    JSON_EXACT_SHAPE_CLOSE = "JSON_EXACT_SHAPE_CLOSE",
    RUBRIC = "RUBRIC",
    TEXT_CLOSE = "TEXT_CLOSE"
}
export declare enum EvalRunKindENUM {
    SCHEDULED = "SCHEDULED",
    MANUAL = "MANUAL",
    DRY_RUN = "DRY_RUN",
    WEBHOOK = "WEBHOOK"
}
export declare enum EvalRunStatusENUM {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    COMPLETED = "COMPLETED",
    ABORTED = "ABORTED",
    FAILED = "FAILED"
}
export declare enum EvalRunCellStatusENUM {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    PASSED = "PASSED",
    FAILED = "FAILED",
    ERRORED = "ERRORED",
    SKIPPED = "SKIPPED"
}
export declare enum EvalErrorCodeENUM {
    JUDGE_UNAVAILABLE = "JUDGE_UNAVAILABLE"
}
export declare enum EvalOutputFormatENUM {
    JSON = "JSON",
    XML = "XML",
    TEXT = "TEXT"
}
export declare enum EvalOutputEnforcementENUM {
    NONE = "NONE",
    NATIVE = "NATIVE",
    PROMPT = "PROMPT"
}
