/**
 * Per-cell outcome. PASSED/FAILED are validation outcomes; ERRORED is a real
 * error in the provider/judge call; SKIPPED means CostGuard drained this cell.
 */
export var EvalRunCellStatusENUM;
(function (EvalRunCellStatusENUM) {
    EvalRunCellStatusENUM["PENDING"] = "PENDING";
    EvalRunCellStatusENUM["RUNNING"] = "RUNNING";
    EvalRunCellStatusENUM["PASSED"] = "PASSED";
    EvalRunCellStatusENUM["FAILED"] = "FAILED";
    EvalRunCellStatusENUM["ERRORED"] = "ERRORED";
    EvalRunCellStatusENUM["SKIPPED"] = "SKIPPED";
})(EvalRunCellStatusENUM || (EvalRunCellStatusENUM = {}));
