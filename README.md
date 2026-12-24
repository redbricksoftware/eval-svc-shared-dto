# @redbricksoftware/eval-svc-sdk

Zero-dependency TypeScript SDK, wire types/enums, and drop-in server reverse-proxy helpers for [`@redbricksoftware/eval-svc`](https://github.com/redbricksoftware/eval-svc).

- **Zero runtime dependencies** and **zero framework peer dependencies** (no NestJS, TypeORM, or `class-validator`).
- **Native ESM** (`"type": "module"`, works in Node 20+, Bun, Deno, Edge, and modern browsers).
- **Prebuilt `dist/` committed** for GitHub installs, and structured cleanly for npmjs publishing.

## Exports

| Subpath | Contents |
| --- | --- |
| `@redbricksoftware/eval-svc-sdk` | Typed `fetch`-based `EvalSvcClient`, `createEvalSvcClient`, `EvalSvcApiError`, `parseSseStream`, plus all types & enums |
| `@redbricksoftware/eval-svc-sdk/types` | Pure TypeScript interfaces, enums, and helpers (`EVAL_SETTINGS_SINGLETON_ID`, `apiKeyForProvider`) with zero client/Node runtime code |
| `@redbricksoftware/eval-svc-sdk/proxy` | Drop-in reverse-proxy handlers: `createNodeProxyHandler` (Express/Nest/Fastify/`node:http`), `createFetchProxyHandler` (Next.js/Remix/Edge), and `validateAndStripProxyPath` |

## Client Usage

```ts
import { createEvalSvcClient, EvalTypeENUM, EvalProviderENUM } from '@redbricksoftware/eval-svc-sdk';

const client = createEvalSvcClient({
  baseUrl: 'http://eval-svc:3002',
  internalToken: process.env.EVAL_INTERNAL_TOKEN!,
});

const tc = await client.testCases.create({
  name: 'invoice-extraction-v1',
  systemPrompt: 'Return ONLY JSON: {"customer": string, "amount": number}',
  userPrompt: 'Bill Acme $100',
  inputData: '{}',
  evalType: EvalTypeENUM.JSON_EXACT,
  expectedJson: { customer: 'Acme', amount: 100 },
  models: [{ provider: EvalProviderENUM.ANTHROPIC, modelId: 'claude-sonnet-5-6' }],
});

const { runId } = await client.testCases.run(tc.id);
const { run, cells } = await client.runs.waitForCompletion(runId);
console.log(run.status, run.passedCells, '/', run.totalCells, cells);
```

## Reverse Proxy Helpers

Never expose `eval-svc` directly to browsers — it has no user auth and no CORS. Mount one of the built-in proxy handlers behind your app's own auth middleware. Both automatically:
- Strip the mount prefix
- Inject `Authorization: Bearer <EVAL_INTERNAL_TOKEN>` and drop inbound cookies
- Optionally set `X-Kf-User-Id` when `getUserId` returns a valid UUID
- Decode & normalize paths and reject `/internal` and `/internal/*` with `403`
- Pass through 4xx errors and scrub 5xx responses
- Stream `GET /runs/:id/events` as SSE with no body timeout, `X-Accel-Buffering: no`, `: ping\n\n` heartbeats, and upstream abort on client disconnect

### Express / NestJS / Node (`createNodeProxyHandler`)

```ts
import express from 'express';
import { createNodeProxyHandler } from '@redbricksoftware/eval-svc-sdk/proxy';

const app = express();
app.use(
  '/admin/eval-svc',
  requireAdmin, // your auth/RBAC middleware
  createNodeProxyHandler({
    baseUrl: process.env.EVAL_SVC_URL!,
    internalToken: process.env.EVAL_INTERNAL_TOKEN!,
    stripPrefix: '/admin/eval-svc',
    getUserId: (req) => req.user?.id,
  }),
);
```

### Next.js App Router / Edge (`createFetchProxyHandler`)

```ts
// app/api/admin/eval-svc/[...path]/route.ts
import { createFetchProxyHandler } from '@redbricksoftware/eval-svc-sdk/proxy';

const proxy = createFetchProxyHandler({
  baseUrl: process.env.EVAL_SVC_URL!,
  internalToken: process.env.EVAL_INTERNAL_TOKEN!,
  stripPrefix: '/api/admin/eval-svc',
  getUserId: async () => (await getSession())?.userId,
});

async function handler(req: Request) {
  await assertAdmin(req);
  return proxy(req);
}

export { handler as GET, handler as POST, handler as PATCH, handler as PUT, handler as DELETE };
```

## Development

```bash
npm run buildProd      # clean tsc build to dist/
npm run typecheck      # tsc --noEmit (src)
npm run typecheck:test # tsc --noEmit (src + tests)
npm run lint           # eslint src tests
npm test               # typecheck:test + jest unit tests
npm run check:dist     # rebuild dist/ and fail if git diff detects drift
```

## License

MIT
