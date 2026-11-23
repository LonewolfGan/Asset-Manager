# State of the Art: High-Fidelity Hybrid Image Cropping (2026)

## 1. Executive Summary & Core Challenges
Image cropping in modern web workflows is deceptively complex. While intuitive in the UI, photographic cropping must address four technical challenges:
1. **EXIF Orientation Asymmetry**: Mobile devices frequently save portrait photos with landscape raster geometry and an EXIF orientation flag (values 5 to 8). Naive coordinate cropping without prior rotation cuts into unintended areas.
2. **Sub-Pixel Blur & Resampling Artifacts**: Unaligned canvas blits (`drawImage` with floating-point coordinates) induce bilinear interpolation blur along edges. Integer pixel alignment ensures pixel-perfect lossless extracts.
3. **Color Profile Preservation & Gamut Mapping**: Wide-gamut captures (Display P3, Adobe RGB) can suffer color shifts or banding when drawn into standard sRGB Canvas 2D without color space awareness.
4. **Resilient Dual-Layer Execution**: Browser-first Canvas 2D execution provides instant, private, offline client processing with zero cloud compute cost; seamless server-side fallback (Sharp / libvips 0.34) handles heavy payloads, memory limits, or non-browser environments.

---

## 2. Browser-First Canvas 2D Execution Architecture
In modern evergreen browsers, HTML5 Canvas 2D provides efficient bitmap slicing:
```typescript
const canvas = document.createElement('canvas');
canvas.width = Math.round(crop.w);
canvas.height = Math.round(crop.h);
const ctx = canvas.getContext('2d', { willReadFrequently: false });
if (ctx) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
}
```

### Key Principles for Client Blitting:
- **Integer Clamping**: Bounding box coordinates $(x, y, w, h)$ are strictly rounded to integer pixel values prior to blitting.
- **Ratio Preservation & Aspect Presets**: Free, 1:1 (Square), 16:9 (Landscape), 9:16 (Story/Reel), 4:5 (Portrait), 4:3 (Standard), 3:2 (35mm Reflex), and 2:3 (Poster).
- **Format Consistency**: Retains source MIME type (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) whenever supported by `canvas.toBlob()`, falling back to standard `image/jpeg` with quality $0.92$.

---

## 3. Server-Side Pipeline (Sharp libvips 0.34)
When browser execution fails (e.g., memory exhaustion on low-end mobile devices, Canvas context loss, or headless automation), the engine delegates to Express 5 `POST /api/tools/image-crop`:

```mermaid
flowchart TD
    A["Raw Input File"] --> B["EXIF Auto-Orient & sRGB Pipeline"]
    B --> C["Metadata Extraction (True Width/Height)"]
    C --> D["Bounding Box Clamping"]
    D --> E["Sharp .extract({ left, top, width, height })"]
    E --> F["Format Encoder (MozJPEG / WebP / AVIF / PNG)"]
    F --> G["Cropped Image Buffer Output"]
```

### Server Hardening Mechanisms:
- **Auto-Orient Prior to Extract**: Rotates the pixel buffer according to EXIF before extracting coordinates, ensuring $(x, y, w, h)$ map to visible orientations.
- **Safety Clamping**: Clamps coordinates strictly within $[0, \text{imgW} - 1]$ and $[0, \text{imgH} - 1]$ to prevent libvips out-of-bounds exceptions.
- **Color Gamut Management**: Normalizes ICC color profiles to sRGB, preventing color drift across displays.

---

## 4. Error Sanitization & Zero Technical Leaks
Neither internal system paths, nor Sharp/libvips C++ stack traces, nor library names are ever exposed to the client. The bilingual sanitization layer translates raw engine exceptions into human-friendly messages:
- *C++ / Sharp / libvips / memory exceptions* $\rightarrow$ `"Une erreur interne est survenue lors du recadrage."` / `"An internal error occurred while cropping the image."`
- *Invalid dimensions / negative bounds* $\rightarrow$ `"Les dimensions de recadrage sont invalides ou hors limites."` / `"Crop dimensions are invalid or out of bounds."`
- *Canvas context failures* $\rightarrow$ `"Impossible de traiter le recadrage graphique dans ce navigateur."` / `"Unable to process image crop in this browser."`

---

## 5. Architectural Contract & Sizing
- `image-crop-presets.ts`: Format metadata, aspect presets, bilingual labels (< 100 LOC).
- `image-crop-logic.ts`: Geometry clamping, swap orientation, aspect calculation, and sanitization (< 300 LOC).
- `image-crop-engine.ts`: `ToolEngineContract<File, ImageCropExecuteOptions, Blob>` with Canvas 2D + Sharp fallback (< 300 LOC).
- `image-crop.tsx`: Clean UI wired to `useToolWorkflow<File, Blob>` (< 300 LOC).
