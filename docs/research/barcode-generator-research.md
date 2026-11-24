# State of the Art: Barcode Generator & Vector Symbology Engine (2026)

## 1. GS1 & Linear 1D Symbologies
- **EAN-13 & UPC-A (GS1 Standards)**:
  - EAN-13: 13 digits (12 data digits + 1 Modulo 10 check digit). Weight sequence alternates: odd positions $\times 1$, even positions $\times 3$ from right-to-left. Country prefix identification via GS1 prefix tables.
  - UPC-A: 12 digits (11 data digits + 1 Modulo 10 check digit, weight 3:1).
  - EAN-8: Compact 8-digit GS1 barcode for small items (7 data + 1 check digit).
  - ITF-14: Interleaved 2 of 5 with 14 numeric digits, used on packaging cartons and outer cases.
- **High-Density Alphanumeric (CODE128 & CODE39)**:
  - CODE128 (ISO/IEC 15417): High-density barcode encoding all 128 ASCII characters via code subsets A, B, and C with weighted Modulo 103 checksum.
  - CODE39 (ISO/IEC 16388): Alphanumeric symbology (digits 0-9, capital letters A-Z, symbols `- . $ / + %` and space).
- **Specialized Symbologies**:
  - Pharmacode (Laetus): Used in pharmaceutical packaging, encodes integers from 3 to 131070 without start/stop characters.

## 2. In-Browser Vector Rendering Architecture
- **Pure SVG Generation (`JsBarcode`)**:
  - Direct headless SVG rendering into in-memory `SVGSVGElement` or DOM node.
  - XML serialization with proper namespaces (`xmlns="http://www.w3.org/2000/svg"`, `xmlns:xlink="http://www.w3.org/1999/xlink"`).
  - Strict Anti-Slop color compliance: Non-pure black ink (`#18181b` Zinc-900) instead of `#000000`.
  - Configurable quiet zones (margins), bar dimensions (width, height), and font metrics.

## 3. Engine Design (`ToolEngineContract`)
- Clean separation between pure vector calculation engine (`barcode-generator-engine.ts`) and reactive studio workbench hook (`use-barcode-generator-state.ts`).
- Full support for `AbortSignal`, input validation (`validateBarcodeGeneratorInput`), error sanitization (`cleanErrorMessage`), and undo/redo history.
