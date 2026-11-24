# JavaScript & TypeScript Beautifier Architecture Research

- **Tool**: Tool #5 of Sprint 15 (`js-formatter`).
- **Engine**: `JsFormatterEngine` implementing `ToolEngineContract<JsFormatterEngineInput, JsFormatterExecuteOptions, JsFormatterResultData>`.
- **Core Logic**:
  - JS/TS Lexical Tokenizer (`tokenizeJs`).
  - AST-style Indenter with semicolon enforcement and quote style transformations (`beautifyJs`).
  - JavaScript Minifier with comment stripping (`minifyJs`).
  - Syntax anomaly detection: unclosed braces, mismatched brackets, unclosed strings (`detectJsIssues`).
  - AST metrics telemetry: functions, variables, byte savings (`computeJsMetrics`).
- **Hook**: `useJsFormatterState` managing reactive beautification, undo history, console execution sandbox, and download.
- **Constraints**: Engine < 200 LOC, Hook < 250 LOC, 0 UI regression.
