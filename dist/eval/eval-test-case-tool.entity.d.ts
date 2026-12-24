import { Relation } from 'typeorm';
import { EvalTestCase } from './eval-test-case.entity.js';
export declare class EvalTestCaseTool {
    id: string;
    testCaseId: string;
    testCase: Relation<EvalTestCase>;
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    ordering: number;
}
