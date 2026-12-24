import { Relation } from 'typeorm';
import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalTestCaseTool } from './eval-test-case-tool.entity.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';
export declare class EvalTestCase {
    id: string;
    name: string;
    description: string | null;
    inputType: EvalInputTypeENUM;
    inputs: Record<string, unknown>;
    expectedToolName: string;
    expectedArgs: Record<string, unknown>;
    validationRules: EvalValidationRulesDTO;
    payloadJudge: EvalPayloadJudgeConfigDTO | null;
    tags: string[];
    enabled: boolean;
    createdBy: string | null;
    updatedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
    tools: Relation<EvalTestCaseTool[]>;
}
