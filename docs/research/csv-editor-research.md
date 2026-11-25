# CSV Editor Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `csv-editor`
- **Name**: `Universal Tabular Spreadsheet & CSV Editor Engine`
- **Description**: `Browser-native tabular manipulation engine supporting spreadsheet creation, bidirectional parsing (CSV/TSV/Excel), row/column operations, and structured exports`
- **Input**:
  - `content`: string (raw CSV/TSV text)
  - `buffer`: ArrayBuffer | Uint8Array (binary Excel file buffer)
  - `filename`: string (document name, e.g. `data.csv`, `spreadsheet.xlsx`)
  - `delimiter`: string (optional delimiter override for CSV)
  - `mode`: `'blank' | 'sample' | 'parse'`
  - `headers`: string[] (optional explicit headers)
  - `rows`: string[][] (optional explicit rows)
  - `exportFormat`: `'csv' | 'xlsx'`
- **Output Data**:
  - `headers`: string[]
  - `rows`: string[][]
  - `documentName`: string
  - `rowCount`: number
  - `columnCount`: number
  - `format`: `'csv' | 'xlsx' | 'tsv' | 'blank' | 'sample'`
- **Synchronous Execution**: `executeSync(input, options)` for immediate parsing, blank initialization, sample data loading, and instant UI state computation without flickering.
- **Asynchronous Execution**: `execute(input, options)` returning `ToolResult<CsvEditorResultData>` containing the generated file Blob (CSV or XLSX).

## 2. Universal State Hook
- `useCsvEditorState(isFr: boolean)`
- Coordinates table mutations (`useCsvTableState`), undo/redo history (`useCsvHistory`), file upload, drag-and-drop, and SSOT exports via `@/lib/download` (`downloadBlob`).
- Re-exports `useCsvEditorWorkflow` alias for 100% backward compatibility.
- Strictly < 300 LOC (SRP).
