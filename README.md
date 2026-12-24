# @redbricksoftware/eval-svc-shared-dto

Shared TypeScript DTOs, contract entities, and enums for `eval-svc` and `eval-svc-ui`.

- Zero runtime dependencies.
- Native ESM (`"type": "module"`, `moduleResolution: nodenext`).
- Prebuilt `dist/` is committed so consumers can install directly from GitHub URLs.
- All NestJS / Swagger / class-validator / class-transformer / TypeORM peer dependencies are marked **optional** so browser consumers (`eval-svc-ui`) can import enums and types without bundling backend runtimes.

## Exports

| Subpath | Contents |
| --- | --- |
| `@redbricksoftware/eval-svc-shared-dto` | Full barrel (`enums` + `eval`) |
| `@redbricksoftware/eval-svc-shared-dto/enums/<name>.enum` | Individual enums (`eval-provider.enum`, `eval-type.enum`, `eval-run-status.enum`, `eval-run-cell-status.enum`, `eval-run-kind.enum`, `eval-input-type.enum`, `eval-judge-invoke-when.enum`, `eval-matcher.enum`, `eval-presence.enum`, `eval-tool-name-matcher.enum`, `evalErrorCode.enum`) |
| `@redbricksoftware/eval-svc-shared-dto/eval/<file>` | DTOs and contract entities (`test-case.dto`, `run.dto`, `run-cell.dto`, `eval-settings.dto`, `catalog.dto`, `create-cell-on-run.dto`, `model-selection.dto`, `eval-driver.dto`, `eval-dry-run.dto`, `eval-run-cell.dto`, `eval-test-case.dto`, `eval-test-case.entity`, `eval-test-case-tool.entity`, `eval-validation-rule.dto`, `eval-validation-result.dto`, `evalErrorCode.enum`) |

## Scripts

```bash
npm run buildProd      # clean tsc build to dist/
npm run typecheck      # tsc --noEmit (src)
npm run typecheck:test # tsc --noEmit (src + tests)
npm run lint           # eslint src tests
npm test               # typecheck:test + jest unit tests
npm run check:dist     # rebuild dist/ and fail if git diff detects drift
```
