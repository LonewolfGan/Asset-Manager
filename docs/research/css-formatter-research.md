# CSS Formatter & Minifier Architecture Research

- **Tool**: Tool #4 of Sprint 15 (`css-formatter`).
- **Engine**: `CssFormatterEngine` implementing `ToolEngineContract<CssFormatterEngineInput, CssFormatterExecuteOptions, CssFormatterResultData>`.
- **Core Logic**:
  - CSS tokenizer & recursive AST tree parser (`formatCssAdvanced`).
  - Safe CSS Minifier preserving calc() operators and literal strings (`minifyCssAdvanced`).
  - Structural syntax issue detection: unclosed blocks, strings, comments (`detectCssIssues`).
  - Rule, declaration, and byte savings telemetry (`calculateCssMetrics`).
- **Hook**: `useCssFormatterState` managing reactive formatting, undo stack (Ctrl+Z), and interactive live sandbox generation.
- **Constraints**: Engine < 200 LOC, Hook < 250 LOC, 0 UI regression.
