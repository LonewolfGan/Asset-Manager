# Word to Text State-of-the-Art Research & Technical Architecture (2026)

## 1. Context & Objectives
The goal of Tool #24 (`word-to-text`) is to extract clean, unformatted plain text from Microsoft Word documents (`.docx`, `.doc`) with zero data leakage, high throughput, and accurate statistics calculation (word count, character count with/without spaces, and line count).

## 2. Empirical Benchmark & Edge-Case Findings
We tested both modern `.docx` files and legacy `.doc` files across multiple parser configurations:

1. **Table Handling**:
   - `mammoth.extractRawText` inserts `\n\n` between cells and paragraphs, ensuring adjacent table columns (e.g., "Header A" and "Header B") do not merge into "Header AHeader B".
   - LibreOffice `--convert-to "txt:Text (encoded):UTF8"` outputs table cells with tabulations `\t` and linebreaks `\n`, producing clean TSV-style representations.
2. **Byte Order Mark (BOM)**:
   - LibreOffice's `txt:Text (encoded):UTF8` filter prefixes output with the UTF-8 BOM (`\ufeff`).
   - Production requirement: The handler MUST strip any leading BOM (`\ufeff`) so that extracted text is pristine standard UTF-8 without invisible zero-width artifacts.
3. **Legacy Binary `.doc` (Word 97-2003 OLE2)**:
   - Mammoth rejects `.doc` files because they are not OpenXML ZIP archives.
   - LibreOffice headless in an isolated `ProcessPool` workspace `/tmp/everydaytools/<uuid>` safely parses and extracts `.doc` binary structures into clean UTF-8 text.

## 3. Architecture Specification
| Document Format | Execution Path | Technology | Latency | Resiliency |
|---|---|---|---|---|
| Modern `.docx` | **Client-First In-Browser** | `mammoth.extractRawText` | < 15ms | In-memory, zero network egress |
| Legacy `.doc` | **Server-Side Fallback** | LibreOffice `txt:Text (encoded):UTF8` under `ProcessPool` | ~1.2s | Isolated workspace, auto-cleanup in `finally` |
| Fallback on failure | Server Endpoint | `POST /convert/word-to-text` | ~1.5s | Handled transparently by frontend engine |

## 4. Contract Specifications
- **MIME Type**: `text/plain; charset=utf-8`
- **Headers**:
  - `Content-Disposition: attachment; filename="document.txt"; filename*=UTF-8''document.txt`
  - `Cache-Control: no-store`
- **Rate Limit**: `mediumRateLimit` on `/convert/word-to-text`, `/convert/docx-to-text`, and `/tools/word-to-text`.
- **Constraint**: All executable files strictly < 300 LOC (Single Responsibility Principle).
