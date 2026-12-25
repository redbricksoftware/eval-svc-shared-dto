export var EvalProviderENUM;
(function (EvalProviderENUM) {
    EvalProviderENUM["ANTHROPIC"] = "ANTHROPIC";
    EvalProviderENUM["OPENAI"] = "OPENAI";
    EvalProviderENUM["GEMINI"] = "GEMINI";
    EvalProviderENUM["OLLAMA"] = "OLLAMA";
})(EvalProviderENUM || (EvalProviderENUM = {}));
export var EvalTypeENUM;
(function (EvalTypeENUM) {
    EvalTypeENUM["JSON_EXACT"] = "JSON_EXACT";
    EvalTypeENUM["JSON_SCHEMA_ONLY"] = "JSON_SCHEMA_ONLY";
    EvalTypeENUM["JSON_REQUIRED_EXACT"] = "JSON_REQUIRED_EXACT";
    EvalTypeENUM["JSON_REQUIRED_CLOSE"] = "JSON_REQUIRED_CLOSE";
    EvalTypeENUM["JSON_EXACT_SHAPE_CLOSE"] = "JSON_EXACT_SHAPE_CLOSE";
    EvalTypeENUM["RUBRIC"] = "RUBRIC";
    EvalTypeENUM["TEXT_CLOSE"] = "TEXT_CLOSE";
})(EvalTypeENUM || (EvalTypeENUM = {}));
export var EvalRunKindENUM;
(function (EvalRunKindENUM) {
    EvalRunKindENUM["SCHEDULED"] = "SCHEDULED";
    EvalRunKindENUM["MANUAL"] = "MANUAL";
    EvalRunKindENUM["DRY_RUN"] = "DRY_RUN";
    EvalRunKindENUM["WEBHOOK"] = "WEBHOOK";
})(EvalRunKindENUM || (EvalRunKindENUM = {}));
export var EvalRunStatusENUM;
(function (EvalRunStatusENUM) {
    EvalRunStatusENUM["PENDING"] = "PENDING";
    EvalRunStatusENUM["RUNNING"] = "RUNNING";
    EvalRunStatusENUM["COMPLETED"] = "COMPLETED";
    EvalRunStatusENUM["ABORTED"] = "ABORTED";
    EvalRunStatusENUM["FAILED"] = "FAILED";
})(EvalRunStatusENUM || (EvalRunStatusENUM = {}));
export var EvalRunCellStatusENUM;
(function (EvalRunCellStatusENUM) {
    EvalRunCellStatusENUM["PENDING"] = "PENDING";
    EvalRunCellStatusENUM["RUNNING"] = "RUNNING";
    EvalRunCellStatusENUM["PASSED"] = "PASSED";
    EvalRunCellStatusENUM["FAILED"] = "FAILED";
    EvalRunCellStatusENUM["ERRORED"] = "ERRORED";
    EvalRunCellStatusENUM["SKIPPED"] = "SKIPPED";
})(EvalRunCellStatusENUM || (EvalRunCellStatusENUM = {}));
export var EvalErrorCodeENUM;
(function (EvalErrorCodeENUM) {
    EvalErrorCodeENUM["JUDGE_UNAVAILABLE"] = "JUDGE_UNAVAILABLE";
})(EvalErrorCodeENUM || (EvalErrorCodeENUM = {}));
export var EvalOutputFormatENUM;
(function (EvalOutputFormatENUM) {
    EvalOutputFormatENUM["JSON"] = "JSON";
    EvalOutputFormatENUM["XML"] = "XML";
    EvalOutputFormatENUM["TEXT"] = "TEXT";
})(EvalOutputFormatENUM || (EvalOutputFormatENUM = {}));
export var EvalOutputEnforcementENUM;
(function (EvalOutputEnforcementENUM) {
    EvalOutputEnforcementENUM["NONE"] = "NONE";
    EvalOutputEnforcementENUM["NATIVE"] = "NATIVE";
    EvalOutputEnforcementENUM["PROMPT"] = "PROMPT";
})(EvalOutputEnforcementENUM || (EvalOutputEnforcementENUM = {}));
