/**
 * Lifecycle of an eval run. PENDING → RUNNING → (COMPLETED | ABORTED | FAILED).
 * FAILED is reached at runtime when erroredCells == totalCells (e.g. all auth-failed).
 */
export declare enum EvalRunStatusENUM {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    COMPLETED = "COMPLETED",
    ABORTED = "ABORTED",
    FAILED = "FAILED"
}
