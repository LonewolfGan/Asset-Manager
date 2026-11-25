# Speed Test Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `speed-test`
- **Name**: `Universal Carrier-Grade Network Speed & Latency Benchmark Engine`
- **Description**: `Browser-native carrier-grade network performance benchmark measuring download bandwidth, upload throughput, ping latency, and jitter with multi-tier streaming and suitability diagnostics`
- **Input**:
  - `mockMetrics`: `{ downloadMbps: number; uploadMbps: number; pingMs: number; jitterMs: number }` (optional for deterministic testing or offline evaluation)
  - `filename`: string (document name for export, default: `speed-test-report.json`)
  - `format`: `'json' | 'text'` (report output format)
- **Output Data**:
  - `downloadMbps`: number
  - `uploadMbps`: number
  - `pingMs`: number
  - `jitterMs`: number
  - `assessment`: `SpeedTestAssessment`
  - `reportSummary`: string
  - `blob`: Blob (generated report artifact)
- **Synchronous Execution**: `executeSync(input, options)` for immediate offline assessment, SLA grading, and text report generation given existing or mock network metrics.
- **Asynchronous Execution**: `execute(input, options)` executing the multi-tier ping, download stream, and upload benchmark with progressive status reporting and returning a `ToolResult`.

## 2. Universal State Hook
- `useSpeedTestState(isFr: boolean)`
- Coordinates live state (`phase`, `currentSpeed`, `ping`, `jitter`, `downloadSpeed`, `uploadSpeed`, `assessment`, `waveform`, `errorMessage`), abort controller lifecycle, and diagnostic cockpit metrics.
- Re-exports `useSpeedTestWorkflow` alias for 100% backward compatibility.
- Strictly < 300 LOC (SRP).
