# PDF to Word (DOCX) Conversion — State of the Art & Architecture (2026)

## 1. Executive Summary & Objective

Converting Adobe PDF files to Microsoft Word (.docx) requires bridging the fundamental architectural divide between **fixed-position vector page descriptions** (PDF / PostScript model) and **semantic flow-based document structures** (OpenXML / ISO/IEC 29500).

In PDF, text exists as absolute coordinate placements `(x, y)` on a canvas, often without word boundaries, paragraph breaks, or table structures. A naive text dump loses document hierarchy, multi-column flow, and tabular alignments.

Tool #49 (`pdf-to-word`) utilizes a deep layout-analysis engine (`pdf2docx` built on PyMuPDF) to reconstruct semantic OpenXML structures:
- Fluid paragraphs (`<w:p>`) with margin and indentation detection.
- Typography preservation (font metrics, bold, italic, RGB color).
- True structured tables (`<w:tbl>`, `<w:tr>`, `<w:tc>`) rather than fragmented tabs.
- Inline and anchored graphics (`<w:drawing>`).

---

## 2. Technical Reconstruction Pipeline

```
  +------------------+
  |    Input PDF     |  (%PDF- header validation, <= 50MB limit)
  +--------+---------+
           |
           v
  +------------------+
  | PyMuPDF / FitZ   |  Extract page layout: glyph boxes, text baselines,
  | Layout Analysis  |  vector path coordinates, image xrefs
  +--------+---------+
           |
           v
  +------------------+
  | Semantic Parsing |  1. Line & paragraph grouping (inter-line leading)
  | (pdf2docx)       |  2. Table lattice detection (horizontal & vertical lines)
  |                  |  3. Column and margin segmentation
  +--------+---------+
           |
           v
  +------------------+
  | OpenXML Builder  |  Generate ISO/IEC 29500 DOCX package:
  |                  |  [Content_Types].xml, word/document.xml, word/styles.xml
  +--------+---------+
           |
           v
  +------------------+
  | Output .docx     |  Standard ZIP container (magic bytes PK\x03\x04)
  +------------------+
```

### Table Reconstruction
`pdf2docx` inspects vector stroke paths and text bounding boxes to reconstruct grid cells:
- Border lines define cell boundaries.
- Adjacent text lines falling within cell boundaries are collected into cell paragraphs.
- OpenXML `<w:tblGrid>`, `<w:tr>`, and `<w:tc>` nodes are synthesized with explicit widths.

### Typography & Styling
- Font size is mapped from PDF points to half-points in OpenXML (`<w:sz w:val="...">`).
- Color is converted from PDF RGB/CMYK to hex (`<w:color w:val="RRGGBB"/>`).
- Boldness and italic properties are set via `<w:b/>` and `<w:i/>` run properties.

---

## 3. Server Architecture & Security Boundaries

### Ephemeral Isolation
- Operations run inside temporary workspaces: `/tmp/everydaytools/<uuid>` managed by `ProcessPool`.
- Cleaned up automatically upon completion or error (guaranteed zero leftover files).
- Subprocess execution with strict timeout (120s) and buffer caps (50MB).

### Telemetry & Privacy Standards
- Server response headers:
  - `X-Original-Size`: Input file byte count.
  - `X-Converted-Size`: Output DOCX byte count.
  - `X-Conversion-Engine: document-pdf-word-engine`: Abstracted identifier (zero internal tool leaks).
  - `Content-Disposition`: RFC 5987 compliant UTF-8 filename.
- Error sanitization: Internal stack traces and binary paths are stripped; generic friendly errors returned.

---

## 4. Frontend Continuum & UX

- **Canonical 4-Scene Layout**:
  1. *Scene 1 (Dropzone)*: Dual format dropzone (PDF -> DOCX).
  2. *Scene 2 (Staging)*: File summary, DOCX restitution configuration card, and conversion action.
  3. *Scene 3 (Conduit)*: Real-time progress bar (20% -> 50% -> 85% -> 100%) and pulse animations.
  4. *Scene 4 (Result)*: Download button and `DocumentNextActionModal` continuum.
- **Workflow Continuum**:
  Upon generating a `.docx`, the user can seamlessly pivot to:
  - `word-to-pdf` (roundtrip test)
  - `word-to-text`
  - `word-to-markdown`
  - `word-to-html`
