/**
 * Field-value matcher for eval validation (spec §6.1).
 * EQUALS — strict deep-equal of value at path.
 * CONTAINS — substring (string) or includes (array).
 * REGEX — string fields only.
 * ONE_OF — value must be in `values`.
 * JSONPATH_EQUALS — run a JSONPath query in actual and compare to expected.
 * LLM_JUDGE — semantic equivalence via judge model.
 */
export var EvalMatcherENUM;
(function (EvalMatcherENUM) {
    EvalMatcherENUM["EQUALS"] = "EQUALS";
    EvalMatcherENUM["CONTAINS"] = "CONTAINS";
    EvalMatcherENUM["REGEX"] = "REGEX";
    EvalMatcherENUM["ONE_OF"] = "ONE_OF";
    EvalMatcherENUM["JSONPATH_EQUALS"] = "JSONPATH_EQUALS";
    EvalMatcherENUM["LLM_JUDGE"] = "LLM_JUDGE";
})(EvalMatcherENUM || (EvalMatcherENUM = {}));
