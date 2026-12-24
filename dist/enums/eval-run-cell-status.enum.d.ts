/**
 * Per-cell outcome. PASSED/FAILED are validation outcomes; ERRORED is a real
 * error in the provider/judge call; SKIPPED means CostGuard drained this cell.
 */
export declare enum EvalRunCellStatusENUM {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    PASSED = "PASSED",
    FAILED = "FAILED",
    ERRORED = "ERRORED",
    SKIPPED = "SKIPPED"
}
