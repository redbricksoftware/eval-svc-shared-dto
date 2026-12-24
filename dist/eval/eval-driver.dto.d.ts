export declare class EvalToolCallDTO {
    name: string;
    args: Record<string, unknown>;
    malformed?: boolean;
}
export declare class EvalDriverTokensDTO {
    in: number;
    out: number;
    cached?: number;
}
export declare class EvalDriverResultDTO {
    rawResponse: unknown;
    toolCalls: EvalToolCallDTO[];
    textContent: string | null;
    tokens: EvalDriverTokensDTO;
    latencyMs: number;
}
