export declare class EvalSvcApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly field: string | null;
    readonly body: unknown;
    constructor(opts: {
        status: number;
        message: string;
        code?: string;
        field?: string | null;
        body?: unknown;
    });
}
export declare function toApiError(status: number, body: unknown, fallbackMessage: string): EvalSvcApiError;
