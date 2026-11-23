# Research: Image Watermarking Architecture (2026)

## 1. Technical Context & Domain Problem
Visual watermarking applies typographic signatures, copyright notices, or diagonal anti-theft grids onto user-uploaded images.
Key engineering challenges addressed in this implementation:

1. **Resolution & Density Parity**:
   Interactive viewports operate at scaled dimensions ($300\text{--}800\text{px}$) for responsiveness, while the final export must process at 100% native image resolution (up to $8000\text{px}$ and $50\text{MB}$) with identical relative font size, padding, and shadow offsets.

2. **Contrast & Legibility on Dynamic Backgrounds**:
   Images have varying luminance (dark shadows, bright highlights). A static white watermark vanishes over snow or clouds; a dark watermark vanishes over night scenes. The system implements luminance calculation (`isColorLight`) with adaptive drop shadows:
   $$\text{Luminance} = \frac{299 R + 587 G + 114 B}{1000}$$
   If $\text{Luminance} > 128$, an inverse dark shadow ($\text{rgba}(0, 0, 0, 0.7)$) is rendered; otherwise, a light highlight ($\text{rgba}(255, 255, 255, 0.8)$) is projected.

3. **Multi-Point Grid & Tiled Diagonal Matrix Math**:
   - **9-Point Position Grid**: Accurate bounding box calculations with responsive padding ($\max(16, \min(W, H) \times 0.04)$) placing stamps across cardinal and ordinal anchors (`top-left` through `bottom-right`).
   - **Diagonal Tiled Grid (Anti-Theft Mesh)**: Rotated text repeated across an expanded diagonal domain:
     $$\text{Diagonal} = \sqrt{W^2 + H^2}$$
     Iterating from $-\text{Diagonal}$ to $+\text{Diagonal}$ with alternating row offsets ($\frac{\text{stepX}}{2}$) guarantees seamless pattern coverage regardless of image aspect ratio.

4. **Dual-Layer Execution Pipeline**:
   - **Primary Layer (In-Browser Canvas 2D)**: Full-resolution offscreen canvas execution utilizing `ctx.drawImage` and `ctx.fillText` with `imageSmoothingQuality = 'high'`. Zero latency, 100% private.
   - **Fallback Layer (Express 5 + Sharp libvips 0.34)**: If Canvas 2D context fails (browser memory constraint or unsupported image format), requests automatically fall back to `POST /api/tools/watermark-image` using multipart FormData and SVG vector overlay composition.

5. **Error Sanitization & Zero Leakage**:
   All internal filesystem paths (`/tmp/...`, `C:\...`) and library markers (`sharp`, `libvips`, `c++`, memory addresses) are purged via regex before errors reach client UI banners.

## 2. API Contract & Options Schema
```typescript
export interface WatermarkImageExecuteOptions {
  config?: WatermarkConfig;
  outputFormat?: OutputFormat;
  quality?: number;
}

export interface WatermarkImageMetadata {
  originalWidth: number;
  originalHeight: number;
  format: OutputFormat;
  mode: WatermarkMode;
  positions: NinePointPosition[];
  fontSize: number;
  opacity: number;
}
```

## 3. Architecture Overview
- `watermark-logic.ts`: Configuration defaults, nine-point grid definitions, color swatches, constants (`MAX_WATERMARK_IMAGE_BYTES`, `ACCEPTED_WATERMARK_IMAGE_MIMES`), and `cleanErrorMessage` sanitization.
- `watermark-render.ts`: Core Canvas 2D drawing routines (`drawWatermarkOnContext`, `renderWatermarkedBlob`, `calculateWatermarkCoordinates`, `isColorLight`).
- `watermark-image-engine.ts`: `ToolEngineContract<File, WatermarkImageExecuteOptions, Blob>` implementation with client Canvas 2D primary path and Express 5 Sharp server fallback.
- `use-watermark-image-state.ts`: Modular state hook managing configuration, spacebar original preview hold, format selection, and font choices (< 150 LOC).
- `watermark-image.tsx`: Page component wired directly to `useToolWorkflow<File, Blob>` (< 300 LOC).
