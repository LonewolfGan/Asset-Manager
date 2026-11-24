# Research: Image Matrix Universal Conversion Engine

## Executive Summary
EverydayTools provides 28 pairwise image format conversion routes (`jpg-to-png`, `png-to-jpg`, `webp-to-jpg`, `heic-to-pdf`, `avif-to-png`, `svg-to-png`, etc.) routed through a single component `ImageConvertPage.tsx` and hook `use-image-batch-convert.ts`. This research specifies `ImageConvertEngine`, unifying client-side (Canvas 2D, jSquash, PDF-lib) and backend (Sharp, HEIC decoder, PDF convert) into a single standard engine.

## Architectural Decision & Flow
1. **Arbitration Strategy**:
   - Client-side when input size <= 15MB and target is standard (`jpeg`, `png`, `webp`, `pdf`): zero network bandwidth, instant turnaround.
   - Fallback / Dedicated backend when input is HEIC/HEIF, TIFF, or AVIF (or when client canvas fails): processed via Oracle backend with Sharp libvips.
2. **Contract Conformance**:
   - `ImageConvertEngine` implements `ToolEngineContract<ImageConvertEngineInput, ImageConvertExecuteOptions, ImageConvertResultData>`.
   - Unified support for `AbortSignal`, progress reporting (`onProgress`), quality control (0.01 - 1.0), and sanitized error messaging.
3. **Batch Handling**:
   - `use-image-batch-convert.ts` delegates individual file conversions to `imageConvertEngine.execute()`, keeping multi-file queue and ZIP package export (`JSZip`) decoupled and maintainable.
