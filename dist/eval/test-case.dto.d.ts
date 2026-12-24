import { EvalTypeENUM } from '../enums/index.js';
import { ModelSelectionDTO } from './model-selection.dto.js';
export declare class TestCaseDTO {
    id: string;
    name: string;
    description: string | null;
    systemPrompt: string;
    userPrompt: string;
    inputData: string;
    evalType: EvalTypeENUM;
    expectedJson: unknown | null;
    expectedText: string | null;
    evalPrompt: string | null;
    models: ModelSelectionDTO[];
    fieldOverrides: unknown | null;
    tags: string[];
    enabled: boolean;
    createdBy: string | null;
    updatedBy: string | null;
    createdAt: string;
    updatedAt: string;
}
export declare class CreateTestCaseDTO {
    name: string;
    description?: string;
    systemPrompt: string;
    userPrompt: string;
    inputData: string;
    evalType: EvalTypeENUM;
    expectedJson?: unknown;
    expectedText?: string;
    evalPrompt?: string;
    models: ModelSelectionDTO[];
    fieldOverrides?: unknown;
    tags?: string[];
    enabled?: boolean;
}
export declare class UpdateTestCaseDTO {
    name?: string;
    description?: string;
    systemPrompt?: string;
    userPrompt?: string;
    inputData?: string;
    evalType?: EvalTypeENUM;
    expectedJson?: unknown;
    expectedText?: string;
    evalPrompt?: string;
    models?: ModelSelectionDTO[];
    fieldOverrides?: unknown;
    tags?: string[];
    enabled?: boolean;
}
/**
 * Body for `POST /test-cases/:id/clone`. The clone copies every field from the
 * source case except `name`, which the caller supplies here. Validated by
 * class-validator so an empty/whitespace/non-string name is rejected with 400
 * rather than persisting a blank name or 500-ing on a non-string (H16).
 */
export declare class CloneTestCaseDTO {
    name: string;
}
