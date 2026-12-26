import { EvalRunStatusENUM } from '../types/enums.js';
import { EvalSvcApiError, toApiError } from './errors.js';
import { parseSseStream } from './sse.js';
const TERMINAL_RUN_STATUSES = new Set([
    EvalRunStatusENUM.COMPLETED,
    EvalRunStatusENUM.FAILED,
    EvalRunStatusENUM.ABORTED,
]);
export class EvalSvcClient {
    baseUrl;
    internalToken;
    userId;
    getHeaders;
    timeoutMs;
    fetchImpl;
    health;
    testCases;
    runs;
    catalog;
    settings;
    attachments;
    suites;
    ai;
    apiKeys;
    constructor(options) {
        if (!options?.baseUrl || typeof options.baseUrl !== 'string') {
            throw new Error('EvalSvcClient requires a non-empty baseUrl');
        }
        this.baseUrl = options.baseUrl.replace(/\/+$/, '');
        this.internalToken = options.internalToken;
        this.userId = options.userId;
        this.getHeaders = options.getHeaders;
        this.timeoutMs = options.timeoutMs ?? 15_000;
        this.fetchImpl = options.fetch ?? globalThis.fetch;
        this.health = {
            healthz: () => this.request('GET', '/healthz', { skipAuth: true }),
            readyz: () => this.request('GET', '/readyz', { skipAuth: true }),
            health: () => this.request('GET', '/health', { skipAuth: true }),
        };
        this.testCases = {
            list: (params) => this.request('GET', '/test-cases', {
                query: params
                    ? {
                        tags: params.tags?.length ? params.tags.join(',') : undefined,
                        search: params.search,
                        evalType: params.evalType,
                        enabledOnly: params.enabledOnly ? 'true' : undefined,
                        limit: params.limit !== undefined ? String(params.limit) : undefined,
                        cursor: params.cursor,
                    }
                    : undefined,
            }),
            get: (id) => this.request('GET', `/test-cases/${encodeURIComponent(id)}`),
            create: (dto) => this.request('POST', '/test-cases', { body: dto }),
            update: (id, dto) => this.request('PATCH', `/test-cases/${encodeURIComponent(id)}`, { body: dto }),
            clone: (id, name) => this.request('POST', `/test-cases/${encodeURIComponent(id)}/clone`, { body: { name } }),
            delete: (id) => this.request('DELETE', `/test-cases/${encodeURIComponent(id)}`),
            rotateWebhookToken: (id) => this.request('POST', `/test-cases/${encodeURIComponent(id)}/webhook-token/rotate`),
            revokeWebhookToken: (id) => this.request('DELETE', `/test-cases/${encodeURIComponent(id)}/webhook-token`),
            run: (id, opts) => this.request('POST', `/test-cases/${encodeURIComponent(id)}/run`, {
                userId: opts?.userId,
            }),
            listRuns: (id, params) => this.request('GET', `/test-cases/${encodeURIComponent(id)}/runs`, {
                query: params
                    ? {
                        limit: params.limit !== undefined ? String(params.limit) : undefined,
                        cursor: params.cursor,
                    }
                    : undefined,
            }),
            getLatestRun: (id) => this.request('GET', `/test-cases/${encodeURIComponent(id)}/runs/latest`),
        };
        this.runs = {
            get: (id) => this.request('GET', `/runs/${encodeURIComponent(id)}`),
            getLatestBatch: (testCaseIds) => testCaseIds.length === 0
                ? Promise.resolve([])
                : this.request('GET', '/runs/latest', {
                    query: { testCaseIds: testCaseIds.join(',') },
                }),
            listCells: (runId, params) => this.request('GET', `/runs/${encodeURIComponent(runId)}/cells`, {
                query: params
                    ? {
                        status: params.status,
                        provider: params.provider,
                        modelId: params.modelId,
                    }
                    : undefined,
            }),
            getCell: (runId, cellId) => this.request('GET', `/runs/${encodeURIComponent(runId)}/cells/${encodeURIComponent(cellId)}`),
            addCell: (runId, dto) => this.request('POST', `/runs/${encodeURIComponent(runId)}/cells`, { body: dto }),
            rerunCell: (runId, cellId) => this.request('POST', `/runs/${encodeURIComponent(runId)}/cells/${encodeURIComponent(cellId)}/rerun`),
            streamEvents: (runId, opts) => this.streamRunEvents(runId, opts),
            waitForCompletion: (runId, opts) => this.waitForRunCompletion(runId, opts),
        };
        this.catalog = {
            getModels: () => this.request('GET', '/catalog/models'),
            refreshOllama: () => this.request('POST', '/catalog/ollama/refresh'),
        };
        this.settings = {
            get: () => this.request('GET', '/settings'),
            update: (patch) => this.request('PATCH', '/settings', { body: patch }),
            testProvider: (dto) => this.request('POST', '/settings/test-provider', { body: dto }),
        };
        this.attachments = {
            upload: (input) => this.uploadAttachment(input),
            get: (id) => this.getAttachment(id),
        };
        this.suites = {
            summary: (tag) => this.request('GET', '/suites/summary', {
                query: { tag },
            }),
        };
        this.ai = {
            status: () => this.request('GET', '/ai/status'),
            chat: (body, opts) => this.requestStream('POST', '/ai/chat', body, opts),
        };
        this.apiKeys = {
            list: () => this.request('GET', '/api-keys'),
            create: (dto) => this.request('POST', '/api-keys', { body: dto }),
            revoke: (id) => this.request('DELETE', `/api-keys/${encodeURIComponent(id)}`),
        };
    }
    async uploadAttachment(input) {
        if ('dataBase64' in input) {
            return this.request('POST', '/attachments', {
                body: {
                    ...(input.filename !== undefined ? { filename: input.filename } : {}),
                    mimeType: input.mimeType,
                    dataBase64: input.dataBase64,
                },
            });
        }
        const form = new FormData();
        const blob = input.data instanceof Blob
            ? input.data
            : new Blob([input.data instanceof Uint8Array ? new Uint8Array(input.data) : input.data], { type: input.mimeType });
        form.append('file', blob, input.filename ?? 'upload');
        const headers = await this.buildHeaders({
            hasBody: false,
            accept: 'application/json',
        });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        let res;
        try {
            res = await this.fetchImpl(this.buildUrl('/attachments'), {
                method: 'POST',
                headers,
                body: form,
                redirect: 'manual',
                signal: controller.signal,
            });
            if (!res.ok) {
                const errBody = await readResponseBody(res);
                throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
            }
            return (await res.json());
        }
        finally {
            clearTimeout(timer);
        }
    }
    async getAttachment(id) {
        const headers = await this.buildHeaders({ accept: '*/*' });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
            const res = await this.fetchImpl(this.buildUrl(`/attachments/${encodeURIComponent(id)}`), {
                method: 'GET',
                headers,
                redirect: 'manual',
                signal: controller.signal,
            });
            if (!res.ok) {
                const errBody = await readResponseBody(res);
                throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
            }
            const data = await res.arrayBuffer();
            return {
                data,
                mimeType: res.headers.get('content-type') ?? 'application/octet-stream',
                byteSize: data.byteLength,
                cacheControl: res.headers.get('cache-control'),
            };
        }
        finally {
            clearTimeout(timer);
        }
    }
    async buildHeaders(opts) {
        const headers = {};
        if (opts.accept)
            headers['Accept'] = opts.accept;
        if (opts.hasBody)
            headers['Content-Type'] = 'application/json';
        if (!opts.skipAuth) {
            if (this.internalToken) {
                headers['Authorization'] = `Bearer ${this.internalToken}`;
            }
            if (this.getHeaders) {
                const dynamic = await this.getHeaders();
                Object.assign(headers, dynamic);
            }
        }
        const uid = opts.userId ?? this.userId;
        if (uid)
            headers['X-Kf-User-Id'] = uid;
        return headers;
    }
    buildUrl(path, query) {
        const url = new URL(`${this.baseUrl}${path}`);
        if (query) {
            for (const [k, v] of Object.entries(query)) {
                if (v !== undefined)
                    url.searchParams.set(k, v);
            }
        }
        return url.toString();
    }
    async request(method, path, opts = {}) {
        const hasBody = opts.body !== undefined;
        const headers = await this.buildHeaders({
            skipAuth: opts.skipAuth,
            hasBody,
            userId: opts.userId,
            accept: 'application/json',
        });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
            const res = await this.fetchImpl(this.buildUrl(path, opts.query), {
                method,
                headers,
                body: hasBody ? JSON.stringify(opts.body) : undefined,
                redirect: 'manual',
                signal: controller.signal,
            });
            if (!res.ok) {
                const errBody = await readResponseBody(res);
                throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
            }
            if (res.status === 204) {
                return undefined;
            }
            const text = await res.text();
            if (text === '') {
                return undefined;
            }
            return JSON.parse(text);
        }
        finally {
            clearTimeout(timer);
        }
    }
    async requestStream(method, path, body, opts) {
        const headers = await this.buildHeaders({
            hasBody: body !== undefined,
            accept: 'text/event-stream',
        });
        const res = await this.fetchImpl(this.buildUrl(path), {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            redirect: 'manual',
            signal: opts?.signal,
        });
        if (!res.ok) {
            const errBody = await readResponseBody(res);
            throw toApiError(res.status, errBody, `eval-svc returned HTTP ${res.status}`);
        }
        return res;
    }
    async *streamRunEvents(runId, opts) {
        const headers = await this.buildHeaders({ accept: 'text/event-stream' });
        const res = await this.fetchImpl(this.buildUrl(`/runs/${encodeURIComponent(runId)}/events`), {
            method: 'GET',
            headers,
            redirect: 'manual',
            signal: opts?.signal,
        });
        if (!res.ok) {
            const errBody = await readResponseBody(res);
            throw toApiError(res.status, errBody, `eval-svc SSE returned HTTP ${res.status}`);
        }
        if (!res.body) {
            throw new EvalSvcApiError({
                status: res.status,
                message: 'SSE response did not include a readable body',
            });
        }
        yield* parseSseStream(res.body);
    }
    async waitForRunCompletion(runId, opts) {
        const controller = new AbortController();
        const onExternalAbort = () => controller.abort(opts?.signal?.reason);
        if (opts?.signal) {
            if (opts.signal.aborted) {
                controller.abort(opts.signal.reason);
            }
            else {
                opts.signal.addEventListener('abort', onExternalAbort, { once: true });
            }
        }
        const timer = opts?.timeoutMs !== undefined
            ? setTimeout(() => controller.abort(new Error(`Timed out waiting for run ${runId}`)), opts.timeoutMs)
            : undefined;
        let completed = false;
        try {
            for await (const event of this.streamRunEvents(runId, { signal: controller.signal })) {
                if (event.type === 'run.completed') {
                    completed = true;
                    break;
                }
            }
        }
        finally {
            if (timer !== undefined)
                clearTimeout(timer);
            controller.abort();
            opts?.signal?.removeEventListener('abort', onExternalAbort);
        }
        const [run, cellsPage] = await Promise.all([this.runs.get(runId), this.runs.listCells(runId)]);
        if (!completed && !TERMINAL_RUN_STATUSES.has(run.status)) {
            throw new Error(`SSE stream closed before run ${runId} reached a terminal status (last status: ${run.status})`);
        }
        return { run, cells: cellsPage.items };
    }
}
async function readResponseBody(res) {
    const text = await res.text().catch(() => '');
    if (!text)
        return undefined;
    try {
        return JSON.parse(text);
    }
    catch {
        return { message: text };
    }
}
export function createEvalSvcClient(options) {
    return new EvalSvcClient(options);
}
