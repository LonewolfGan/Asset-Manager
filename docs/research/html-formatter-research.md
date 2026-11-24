# HTML Formatter & Minifier Architecture Research

- **Tool**: Tool #3 of Sprint 15 (`html-formatter`).
- **Engine**: `HtmlFormatterEngine` implementing `ToolEngineContract<HtmlFormatterEngineInput, HtmlFormatterExecuteOptions, HtmlFormatterResultData>`.
- **Core Logic**:
  - HTML Tokenizer preserving script, style, pre, void tags (`formatHtml`).
  - Safe HTML Minifier preserving verbatim blocks and whitespace boundaries (`minifyHtml`).
  - Tag parity and hierarchy issue detection (`detectHtmlIssues`).
  - Character, byte, and tag metrics calculation (`calculateHtmlMetrics`).
- **Hook**: `useHtmlFormatterState` managing reactive execution, undo history, synchronized vertical drag resizing, and file operations.
- **Constraints**: Engine < 200 LOC, Hook < 250 LOC, 0 UI regression.
