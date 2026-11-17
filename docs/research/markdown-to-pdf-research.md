# Research & Empirical Architecture: Markdown to PDF (2026)

## 1. Context & Identified Problem
In EverydayTools Hub, `markdown-to-pdf` is a core document conversion tool.
Prior state:
- Page `apps/everydaytools/src/pages/markdown-to-pdf.tsx` used a custom monolithic hook `use-markdown-to-pdf-workflow.ts` (227 LOC) instead of `useToolWorkflow`.
- Options were hardcoded without user controls for paper geometry (A4 vs Letter), page orientation (portrait vs landscape), margins, or typographic themes.
- Server route was placed in a generic legacy file `html-markdown-to-pdf.ts` without dedicated handler in `src/routes/convert/`, lacking RFC 5987 content-disposition and stats headers.

## 2. Engine Benchmark & Technological Comparison (2026)

| Approach | Rendering Fidelity | CSS Paged Media Support | Performance / Overhead | Portability |
| :--- | :--- | :--- | :--- | :--- |
| **Gotenberg Chromium (Selected)** | **100% (Native WebKit/Blink)** | Full `@page`, page breaks, fonts | ~150-300ms via Docker microservice | Server-side microservice |
| **PDFKit Fallback (Selected)** | **85% (Clean vector text/tables)** | Core page sizing & margins | ~40-80ms in Node.js process | 100% standalone fallback |
| **Client jsPDF / html2canvas** | Low-Medium (Rasterized canvas blurs, CSS pagination issues) | Poor (no CSS `@page`, broken page cuts) | High CPU spike in browser | In-browser only |
| **LibreOffice headless** | Medium (requires converting MD->HTML->DOCX->PDF) | Cumbersome template management | ~1200ms subprocess | Heavy dependency |

**Architectural Decision:**
- **Hybrid High-Fidelity**: Backend uses Gotenberg Chromium (Docker service on production) with automated, resilient fallback to `htmlToPdfBuffer` (PDFKit) if Gotenberg is unavailable or unhealthy.
- **HTML5 Print Document Generator**: Generates clean HTML5 with CSS `@page`, configurable margins, themes (GitHub, Academic, Minimalist), GFM tables, and code formatting.

## 3. Typographic Themes & Layout Matrix

1. **Paper Sizes**:
   - `A4`: 210mm × 297mm (Standard International)
   - `Letter`: 8.5in × 11in (US Standard)
2. **Orientations**:
   - `portrait`: Vertical flow
   - `landscape`: Horizontal flow (ideal for wide tables)
3. **Margins**:
   - `normal`: 20mm top/bottom, 15mm left/right
   - `compact`: 10mm top/bottom, 10mm left/right
   - `wide`: 25mm top/bottom, 25mm left/right
4. **Themes**:
   - `github`: Modern GitHub Markdown print styles, `-apple-system, Segoe UI`, `#24292f` text, `#f6f8fa` code blocks, `#d0d7de` borders.
   - `academic`: Classical serif (`Georgia, Times New Roman`), 1.65 line-height, formal headings, justified body text.
   - `minimalist`: Clean grotesque sans (`Inter, Roboto`), high-contrast typography, crisp borders, generous whitespace.

## 4. Metadata & Computed Statistics
- `words`: Total word count
- `characters`: Total character count
- `lines`: Line count
- `headings`: Heading count (`H1` to `H6`)
- `tables`: Number of GFM tables
