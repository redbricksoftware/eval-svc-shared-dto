// TWO DISTINCT EVAL MODALITIES (NOT duplicates — verified 2026-06-03, M14).
// The similar names ("EvalTestCaseDTO" vs "TestCaseDTO", "EvalRunCellDTO" vs
// "RunCellDTO") invite a "consolidate the duplicates" reflex; resist it. Their
// domain fields are disjoint — only metadata (id/name/tags/timestamps) overlaps
// — so there is nothing to merge, and BOTH families must survive:
//   - prompt/mapping eval:  TestCaseDTO/CreateTestCaseDTO (test-case.dto) +
//       RunCellDTO/RunCellSummaryDTO (run-cell.dto). Fields: systemPrompt/
//       userPrompt/inputData/evalType/expectedJson/expectedText/evalPrompt/
//       models/fieldOverrides. This is the SHIPPED REST CRUD + eval-svc-ui
//       surface, backed by eval-svc's own local test-case entity.
//   - MCP tool-call eval:   EvalTestCaseDTO/CreateEvalTestCaseDTO (eval-test-
//       case.dto) + EvalRunCellDTO (eval-run-cell.dto) + EvalDriver*/
//       EvalValidationRules. Fields: inputType/inputs/expectedToolName/
//       expectedArgs/validationRules/payloadJudge/tools. The EvalRunCell /
//       EvalDriver / EvalValidation pieces are live in eval-svc's llmMcpClient
//       harness (cellLoop.ts, types.ts, validation.service.ts); the
//       EvalTestCase* authoring DTOs + EvalTestCase/EvalTestCaseTool entities
//       are a reserved in-progress contract (eval H1/M24, commit 0e98d97) whose
//       REST CRUD is not yet wired. Do not delete them as "dead duplicates".
// M14 (the proposed merge) was closed as an invalid premise — see
// todo_and_plans/2026-06-02-eval-dto-family-consolidation.md.
export * from './eval-test-case.entity.js';
export * from './eval-test-case-tool.entity.js';
export * from './eval-validation-rule.dto.js';
export * from './eval-test-case.dto.js';
export * from './eval-driver.dto.js';
export * from './eval-validation-result.dto.js';
export * from './eval-dry-run.dto.js';
export * from './eval-run-cell.dto.js';
export * from './model-selection.dto.js';
export * from './test-case.dto.js';
export * from './run.dto.js';
export * from './run-cell.dto.js';
export * from './catalog.dto.js';
export * from './eval-settings.dto.js';
export * from './create-cell-on-run.dto.js';
export * from './evalErrorCode.enum.js';
