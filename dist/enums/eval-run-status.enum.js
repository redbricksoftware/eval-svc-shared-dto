/**
 * Lifecycle of an eval run. PENDING → RUNNING → (COMPLETED | ABORTED | FAILED).
 * FAILED is reached at runtime when erroredCells == totalCells (e.g. all auth-failed).
 */
export var EvalRunStatusENUM;
(function (EvalRunStatusENUM) {
    EvalRunStatusENUM["PENDING"] = "PENDING";
    EvalRunStatusENUM["RUNNING"] = "RUNNING";
    EvalRunStatusENUM["COMPLETED"] = "COMPLETED";
    EvalRunStatusENUM["ABORTED"] = "ABORTED";
    EvalRunStatusENUM["FAILED"] = "FAILED";
})(EvalRunStatusENUM || (EvalRunStatusENUM = {}));
