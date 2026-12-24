/**
 * Field-value matcher for eval validation (spec §6.1).
 * EQUALS — strict deep-equal of value at path.
 * CONTAINS — substring (string) or includes (array).
 * REGEX — string fields only.
 * ONE_OF — value must be in `values`.
 * JSONPATH_EQUALS — run a JSONPath query in actual and compare to expected.
 * LLM_JUDGE — semantic equivalence via judge model.
 */
export declare enum EvalMatcherENUM {
    EQUALS = "EQUALS",
    CONTAINS = "CONTAINS",
    REGEX = "REGEX",
    ONE_OF = "ONE_OF",
    JSONPATH_EQUALS = "JSONPATH_EQUALS",
    LLM_JUDGE = "LLM_JUDGE"
}
