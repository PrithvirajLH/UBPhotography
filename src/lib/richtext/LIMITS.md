# Rich-text limits (C-A-0010-3)

Source of truth: `limits.ts` (`RICH_TEXT_LIMITS`). Enforced by `schema.ts`; boundary tests in
`tests/unit/sanitise/richtext-schema.test.ts` (exactly at each limit accepted, one over rejected).

| Limit | Value |
| --- | --- |
| maxBlocks (top-level) | 100 |
| maxNodes (all nodes) | 500 |
| maxDepth (block 1, inline 2, link text 3) | 3 |
| maxChars (code points, whole document) | 20,000 |
| maxTextNodeChars | 2,000 |
| inline nodes per block / list item | 100 |
| list items per list | 50 |
| text nodes per link | 20 |
| href length | 2,048 |

Field-level limits (`strictRichText({ maxChars, maxBlocks, maxNodes })`) may only tighten these ceilings.

## Local benchmark (LOCAL machine output, NOT a deployed measurement; deployed re-measure is S3-005)

`tests/unit/sanitise/benchmark.test.ts`, run with `BENCH=1 npx vitest run tests/unit/sanitise/benchmark.test.ts --reporter=verbose`.
Document: 100 blocks, 500 nodes, 20,000 chars (all ceilings at once). `parseRichText` (guard + Zod parse + measure), 50 runs after warm-up,
Node v26.15.0, Windows 11, 3 invocations:

| Run | median | p95 | max |
| --- | --- | --- | --- |
| 1 | 0.577 ms | 1.209 ms | 1.693 ms |
| 2 | 0.554 ms | 1.252 ms | 1.733 ms |
| 3 | 0.573 ms | 1.145 ms | 1.817 ms |
