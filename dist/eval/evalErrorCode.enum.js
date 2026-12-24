/**
 * Structured error codes the eval-svc cell worker stamps onto a run cell when an
 * evaluation could not be completed for a reason OTHER than a normal pass/fail
 * verdict. Consumers (eval-svc backend, eval-svc-ui) branch on these instead of
 * sniffing free-text reasoning strings.
 *
 * SYNC: producers live in `eval-svc/src/evaluator/evaluator.service.ts` and
 * `eval-svc/src/judge/judge.service.ts`; the UI consumer is
 * `eval-svc-ui/.../ResultsTab/JudgeVerdictView.tsx`.
 */
export var EvalErrorCodeENUM;
(function (EvalErrorCodeENUM) {
    /**
     * The judge model itself could not be reached or returned an unusable result
     * (no API key, provider 5xx/down, malformed record_verdict tool args). This is
     * NOT a verdict — the cell has no equivalent/not-equivalent answer.
     */
    EvalErrorCodeENUM["JUDGE_UNAVAILABLE"] = "JUDGE_UNAVAILABLE";
})(EvalErrorCodeENUM || (EvalErrorCodeENUM = {}));
