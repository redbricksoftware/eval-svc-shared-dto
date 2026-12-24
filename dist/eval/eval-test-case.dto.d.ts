import { EvalInputTypeENUM } from '../enums/eval-input-type.enum.js';
import { EvalValidationRulesDTO, EvalPayloadJudgeConfigDTO } from './eval-validation-rule.dto.js';
import { EvalTestCase } from './eval-test-case.entity.js';
import { EvalTestCaseTool } from './eval-test-case-tool.entity.js';
export declare class EvalTestCaseToolInputDTO {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    ordering?: number;
}
export declare class CreateEvalTestCaseDTO {
    name: string;
    description?: string;
    inputType: EvalInputTypeENUM;
    inputs: Record<string, unknown>;
    expectedToolName: string;
    expectedArgs: Record<string, unknown>;
    validationRules: EvalValidationRulesDTO;
    payloadJudge?: EvalPayloadJudgeConfigDTO;
    tags?: string[];
    enabled?: boolean;
    tools: EvalTestCaseToolInputDTO[];
}
export declare class UpdateEvalTestCaseDTO {
    name?: string;
    description?: string;
    inputType?: EvalInputTypeENUM;
    inputs?: Record<string, unknown>;
    expectedToolName?: string;
    expectedArgs?: Record<string, unknown>;
    validationRules?: EvalValidationRulesDTO;
    payloadJudge?: EvalPayloadJudgeConfigDTO;
    tags?: string[];
    enabled?: boolean;
    tools?: EvalTestCaseToolInputDTO[];
}
export declare class CloneEvalTestCaseDTO {
    name: string;
}
export declare class EvalTestCaseToolDTO {
    id: string;
    testCaseId: string;
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    ordering: number;
    static fromEntity(t: EvalTestCaseTool): EvalTestCaseToolDTO;
}
export declare class EvalTestCaseDTO {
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
    createdAt: string;
    updatedAt: string;
    tools: EvalTestCaseToolDTO[];
    static fromEntity(tc: EvalTestCase): EvalTestCaseDTO;
}
