import { EvalProviderENUM } from '../enums/eval-provider.enum.js';
export declare class EvalDryRunRequestDTO {
    provider: EvalProviderENUM;
    modelId: string;
    inputs?: Record<string, unknown>;
}
