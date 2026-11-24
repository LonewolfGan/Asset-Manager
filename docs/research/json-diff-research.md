# JSON Diff Engine Architecture Research

- **Tool**: Tool #2 of Sprint 15 (`json-diff`).
- **Engine**: `JsonDiffEngine` implementing `ToolEngineContract<JsonDiffInput, JsonDiffOptions, JsonDiffResult>`.
- **Core Logic**:
  - Semantic AST delta tree diff (`computeSemanticDeltas`: add, remove, modify with exact JSON paths).
  - Aligned split-view line diff (`computeAlignedLineDiff`: LCS matching, same, add, remove, modify).
  - Unified patch-style line diff (`computeUnifiedDiff`).
  - Key normalization recursive sorting (`sortObjectKeysRecursively`).
- **Hook**: `useJsonDiffState` managing reactive parsing, height drag resizing, swap, clear, auto-repair, and file uploads.
- **Constraints**: Engine < 200 LOC, Hook < 300 LOC, 0 UI regression.
