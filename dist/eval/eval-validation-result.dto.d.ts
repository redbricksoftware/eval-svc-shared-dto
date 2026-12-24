import { EvalMatcherENUM } from '../enums/eval-matcher.enum.js';
import { EvalPresenceENUM } from '../enums/eval-presence.enum.js';
export declare class EvalFieldValidationResultDTO {
    path: string;
    presence: EvalPresenceENUM;
    matcher: EvalMatcherENUM;
    expected?: unknown;
    actual?: unknown;
    passed: boolean;
    reason?: string;
    judgeReasoning?: string;
}
export declare class EvalValidationResultDTO {
    passed: boolean;
    toolNamePassed: boolean;
    fields: EvalFieldValidationResultDTO[];
    judgeUsed: boolean;
    payloadJudgeReasoning?: string;
    payloadJudgeOverridden?: boolean;
    payloadJudgeVetoed?: boolean;
}
