export class EvalSvcApiError extends Error {
    status;
    code;
    field;
    body;
    constructor(opts) {
        super(opts.message);
        this.name = 'EvalSvcApiError';
        this.status = opts.status;
        this.code = opts.code ?? 'UNKNOWN';
        this.field = opts.field ?? null;
        this.body = opts.body;
    }
}
export function toApiError(status, body, fallbackMessage) {
    if (body && typeof body === 'object' && !Array.isArray(body)) {
        const rec = body;
        const msg = Array.isArray(rec.message)
            ? rec.message.join('; ')
            : typeof rec.message === 'string'
                ? rec.message
                : fallbackMessage;
        return new EvalSvcApiError({
            status,
            message: msg,
            code: typeof rec.code === 'string' ? rec.code : 'UNKNOWN',
            field: typeof rec.field === 'string' ? rec.field : null,
            body,
        });
    }
    return new EvalSvcApiError({ status, message: fallbackMessage, body });
}
