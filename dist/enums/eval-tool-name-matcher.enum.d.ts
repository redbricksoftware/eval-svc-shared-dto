/**
 * How to match the tool name when validating an eval run cell.
 * EQUALS — the tool name must exactly equal the expected tool name.
 * ONE_OF — the tool name must be one of the values listed in `toolNameOneOf`.
 */
export declare enum EvalToolNameMatcherENUM {
    EQUALS = "EQUALS",
    ONE_OF = "ONE_OF"
}
