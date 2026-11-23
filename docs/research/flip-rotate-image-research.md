# State of the Art: High-Fidelity Hybrid Image Flip & Rotate (2026)

## 1. Executive Summary & Core Challenges
Image rotation and mirror reflection are fundamental photographic corrections. While seemingly basic, an engineering-grade implementation must address four core technical challenges:
1. **EXIF vs Raster Rotation Desynchronization**: Mobile captures contain EXIF orientation tags (1 to 8). If user rotations or flips are applied without first normalizing EXIF, the visual preview and final rendered output can desynchronize or invert axes.
2. **Arbitrary Angle Bounding Box Trigonometry**: When rotating by arbitrary angles $\theta$ (free rotation), the rectangular bounding box must expand to prevent clipping image corners:
   $$W_{\text{new}} = \mathrm{round}(W \cdot |\cos \theta| + H \cdot |\sin \theta|)$$
   $$H_{\text{new}} = \mathrm{round}(W \cdot |\sin \theta| + H \cdot |\cos \theta|)$$
   For orthogonal angles ($\theta \in \{90^\circ, 270^\circ\}$), dimensions swap directly ($W_{\text{new}} = H, H_{\text{new}} = W$).
3. **Background Matte & Alpha Channel Management**: Rotating images by non-orthogonal angles introduces triangular corner voids. For alpha-supporting formats (PNG, WebP), these areas remain transparent (`rgba(0,0,0,0)`). For JPEG, which lacks an alpha channel, a solid matte (pure white `#FFFFFF`) must be explicitly flattened to avoid unsightly black void borders.
4. **Dual-Layer Hybrid Execution**: Instant client-side execution via Canvas 2D eliminates server load, provides zero-latency feedback, and maintains complete privacy. A server-side Sharp/libvips 0.34 fallback ensures high-fidelity processing even when memory limits or mobile browser constraints occur.

---

## 2. Browser-First Canvas 2D Execution Architecture
In evergreen browsers, the HTML5 Canvas 2D matrix transformation pipeline provides sub-millisecond affine transformations:

```typescript
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const norm = normalizeRotation(rotation);
const { w: newW, h: newH } = getSwappedDimensions(img.naturalWidth, img.naturalHeight, norm);

canvas.width = newW;
canvas.height = newH;

// If target format is JPEG, fill canvas with solid white background
if (mimeType === 'image/jpeg') {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, newW, newH);
}

ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';

// Center origin, apply affine matrix, and draw centered
ctx.translate(newW / 2, newH / 2);
ctx.rotate((norm * Math.PI) / 180);
ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
```

---

## 3. Server-Side Pipeline (Sharp libvips 0.34)
When browser execution is unavailable or memory fails, the client delegates to Express 5 `POST /api/tools/flip-rotate`:

```mermaid
flowchart TD
    A["Raw Input File"] --> B["EXIF Auto-Orient & sRGB Normalization"]
    B --> C["User Rotation (.rotate(angle, { background }))"]
    C --> D["Horizontal Mirror (.flop() if flipH)"]
    D --> E["Vertical Mirror (.flip() if flipV)"]
    E --> F["Pareto Codec Optimization (MozJPEG / WebP / PNG / AVIF)"]
    F --> G["Transformed Buffer Output"]
```

### Server Hardening Details:
- **Rotational Background Fill**: Uses `{ r: 255, g: 255, b: 255, alpha: 1 }` for JPEG and `{ r: 0, g: 0, b: 0, alpha: 0 }` for transparent targets.
- **Orientation Tags**: Auto-rotates via EXIF before applying explicit user transforms.
- **Output Formats**: Supports PNG, JPEG, and WebP with adaptive filtering and Pareto quality.

---

## 4. Error Sanitization & Security Boundary
Client-facing errors must never expose internal system paths or Sharp/libvips engine details:
- *C++ / Sharp / libvips / memory exceptions* $\rightarrow$ `"Une erreur interne est survenue lors de la transformation."` / `"An internal error occurred during image transformation."`
- *Filesystem paths* $\rightarrow$ Stripped via `/([a-zA-Z]:)?[\\/]([a-zA-Z0-9_.-]+[\\/])+[a-zA-Z0-9_.-]*/g`.
- *Canvas failures* $\rightarrow$ `"Impossible de traiter l'image dans ce navigateur."` / `"Unable to process image in this browser."`

---

## 5. Architectural Contract & Sizing (< 300 LOC)
- `flip-rotate-logic.ts`: Affine matrix math, bounding box calculation, error sanitization (< 300 LOC).
- `flip-rotate-format-logic.ts`: Format pills, presets, manual drag delta (< 100 LOC).
- `flip-rotate-engine.ts`: `ToolEngineContract<File, FlipRotateExecuteOptions, Blob>` (< 300 LOC).
- `use-flip-rotate-state.ts`: Interactive angle drag, flip toggles, keyboard navigation (< 150 LOC).
- `flip-rotate-image.tsx`: UI wired to `useToolWorkflow<File, Blob>` (< 300 LOC).
