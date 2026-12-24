/**
 * Distinguishes how an eval run was created. DRY_RUN runs are excluded from
 * trends and the default Runs list (per spec §8.1).
 */
export declare enum EvalRunKindENUM {
    SCHEDULED = "SCHEDULED",
    MANUAL = "MANUAL",
    DRY_RUN = "DRY_RUN"
}
