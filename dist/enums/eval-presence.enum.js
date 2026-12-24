/**
 * Field-presence rule for eval validation (spec §6.1).
 * REQUIRED — must be present in actual; absent → fail.
 * OPTIONAL — if present, must match; absent → pass.
 * FORBIDDEN — must NOT be present; present → fail.
 * ALLOW_NULL — present, may be null OR match.
 */
export var EvalPresenceENUM;
(function (EvalPresenceENUM) {
    EvalPresenceENUM["REQUIRED"] = "REQUIRED";
    EvalPresenceENUM["OPTIONAL"] = "OPTIONAL";
    EvalPresenceENUM["FORBIDDEN"] = "FORBIDDEN";
    EvalPresenceENUM["ALLOW_NULL"] = "ALLOW_NULL";
})(EvalPresenceENUM || (EvalPresenceENUM = {}));
