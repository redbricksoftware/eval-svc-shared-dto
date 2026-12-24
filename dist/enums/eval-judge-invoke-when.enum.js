/**
 * Controls when the payload-level LLM judge is invoked for an eval run cell.
 * ALWAYS — invoke the judge regardless of field-level validation results.
 * ANY_FIELD_FAIL — invoke the judge only when at least one field validation fails.
 */
export var EvalJudgeInvokeWhenENUM;
(function (EvalJudgeInvokeWhenENUM) {
    EvalJudgeInvokeWhenENUM["ALWAYS"] = "ALWAYS";
    EvalJudgeInvokeWhenENUM["ANY_FIELD_FAIL"] = "ANY_FIELD_FAIL";
})(EvalJudgeInvokeWhenENUM || (EvalJudgeInvokeWhenENUM = {}));
