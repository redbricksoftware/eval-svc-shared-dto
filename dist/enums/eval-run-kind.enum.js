/**
 * Distinguishes how an eval run was created. DRY_RUN runs are excluded from
 * trends and the default Runs list (per spec §8.1).
 */
export var EvalRunKindENUM;
(function (EvalRunKindENUM) {
    EvalRunKindENUM["SCHEDULED"] = "SCHEDULED";
    EvalRunKindENUM["MANUAL"] = "MANUAL";
    EvalRunKindENUM["DRY_RUN"] = "DRY_RUN";
})(EvalRunKindENUM || (EvalRunKindENUM = {}));
