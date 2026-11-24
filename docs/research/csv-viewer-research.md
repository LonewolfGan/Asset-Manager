# CSV Viewer Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `csv-viewer`
- **Name**: `Universal Tabular CSV & Spreadsheet Viewer Engine`
- **Description**: `Browser-native high-performance tabular parser and processor for CSV, TSV, and Excel spreadsheets with auto-delimiter detection and structured metadata extraction`
- **Input**:
  - `content`: string (raw CSV/TSV text)
  - `buffer`: ArrayBuffer | Uint8Array (binary Excel file buffer)
  - `filename`: string (source file name, e.g. `data.csv`, `report.xlsx`)
  - `delimiter`: string (optional delimiter override)
- **Output Data**:
  - `headers`: string[]
  - `rows`: string[][]
  - `documentName`: string
  - `detectedDelimiter`: string
  - `isExcel`: boolean
  - `rowCount`: number
  - `columnCount`: number
  - `fileSizeBytes`: number
  - `fileSizeFormatted`: string
- **Synchronous Execution**: `executeSync(input, options)` for immediate parsing of text, samples, and clipboard inputs without asynchronous UI flickering.

## 2. Universal State Hook
- `useCsvViewerState({ isFr, onResetView })`
- Coordinates file upload, drag-and-drop, sample loading, paste input, and state transitions (`isReady`).
- Interacts seamlessly with `useCsvViewerData` (searching, sorting, pagination) and `useCsvViewerExport` (SSOT `@/lib/download`).
- Re-exports `useCsvViewerWorkflow` alias for 100% backward compatibility.
- Strictly < 300 LOC (SRP).
