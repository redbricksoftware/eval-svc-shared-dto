/**
 * Controls when the payload-level LLM judge is invoked for an eval run cell.
 * ALWAYS — invoke the judge regardless of field-level validation results.
 * ANY_FIELD_FAIL — invoke the judge only when at least one field validation fails.
 */
export declare enum EvalJudgeInvokeWhenENUM {
    ALWAYS = "ALWAYS",
    ANY_FIELD_FAIL = "ANY_FIELD_FAIL"
}
