# Markdown Preview Live Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `markdown-preview`
- **Name**: `Universal Markdown Live Rendering & Processing Engine`
- **Description**: `Browser-native high-performance Markdown processing engine with GitHub Flavored Markdown (GFM), syntax highlighting, callout alert blocks, sanitized HTML generation, and statistical metrics`
- **Input**:
  - `markdown`: string (raw markdown source text)
  - `filename`: string (document name, default: `document.md` or `document.html`)
  - `sampleKey`: string (optional sample template key)
  - `exportType`: `'md' | 'html'` (target export format)
- **Output Data**:
  - `markdown`: string
  - `safeHtml`: string
  - `highlightedHtmlSource`: string
  - `standaloneHtml`: string
  - `metrics`: `{ chars: number; words: number; lines: number; headings: number; readMinutes: number }`
  - `blob`: Blob (optional generated export artifact)
- **Synchronous Execution**: `executeSync(input, options)` for immediate live rendering, GFM parsing, syntax highlighting, and statistical metrics calculation without layout flash or lag.
- **Asynchronous Execution**: `execute(input, options)` returning `ToolResult<MarkdownPreviewResultData>` containing the generated file Blob.

## 2. Universal State Hook
- `useMarkdownPreviewState(isFr: boolean)`
- Coordinates editor state, undo/redo history, split/full layouts, right pane mode ('preview' | 'html'), word wrap, synchronized scrolling, textarea format insertions, and SSOT exports via `@/lib/download` (`downloadBlob`).
- Re-exports `useMarkdownPreviewWorkflow` alias for 100% backward compatibility.
- Strictly < 300 LOC (SRP).
