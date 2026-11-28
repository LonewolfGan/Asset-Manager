import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type Mode,
  validateImageFile,
  validateResizeDimensions,
  generateResizedFilename,
  cleanErrorMessage,
  resizeImageInBrowser,
} from '@/lib/image-resize-logic';

export interface ImageResizeMetadata extends Record<string, unknown> {
  targetW: number;
  targetH: number;
  finalW: number;
  finalH: number;
  sizeBefore: number;
  sizeAfter: number;
}

export interface ImageResizeExecuteOptions extends ToolExecuteOptions {
  targetW?: number;
  targetH?: number;
  mode?: Mode;
  percentage?: number;
  quality?: number;
  mimeType?: string;
  isFr?: boolean;
  preferServer?: boolean;
}

/**
 * Creates a high-fidelity Image Resize Engine conforming to ToolEngineContract.
 */
export function createImageResizeEngine(
  defaultOptions?: ImageResizeExecuteOptions
): ToolEngineContract<File, ImageResizeExecuteOptions, Blob> {
  return {
    id: 'image-resize',
    name: 'Resize Image',

    async execute(file: File, options?: ImageResizeExecuteOptions): Promise<ToolResult<Blob>> {
      if (!file) {
        throw new Error('Image file is required.');
      }

      const mergedOptions = { ...defaultOptions, ...options };
      const isFr = mergedOptions.isFr ?? false;
      const targetW = mergedOptions.targetW ?? 0;
      const targetH = mergedOptions.targetH ?? 0;

      if (mergedOptions.signal?.aborted) {
        throw new DOMException('Operation aborted by user.', 'AbortError');
      }

      const fileValidationErr = validateImageFile(file, isFr);
      if (fileValidationErr) {
        throw new Error(fileValidationErr);
      }

      const dimensionValidation = validateResizeDimensions(targetW, targetH);
      if (!dimensionValidation.valid) {
        if (dimensionValidation.error === 'dimension_too_large') {
          throw new Error(
            isFr
              ? 'Les dimensions doivent être comprises entre 1 et 10 000 px.'
              : 'Dimensions must be between 1 and 10,000 px.'
          );
        }
        throw new Error(
          isFr
            ? 'Les dimensions cibles doivent être strictement positives.'
            : 'Target dimensions must be strictly positive.'
        );
      }

      mergedOptions.onProgress?.({ percent: 15, stage: 'reading' });

      // Niveau 1 : In-browser Canvas 2D (si non forcé serveur)
      if (!mergedOptions.preferServer && typeof document !== 'undefined') {
        try {
          mergedOptions.onProgress?.({ percent: 50, stage: 'resizing' });
          const blob = await resizeImageInBrowser(
            file,
            targetW,
            targetH,
            mergedOptions.mimeType || file.type,
            mergedOptions.quality ?? 0.92
          );

          mergedOptions.onProgress?.({ percent: 100, stage: 'done' });
          const filename = generateResizedFilename(file.name, targetW, targetH);

          return {
            data: blob,
            filename,
            mimeType: blob.type || file.type || 'image/jpeg',
            originalSize: file.size,
            resultSize: blob.size,
            metadata: {
              targetW,
              targetH,
              finalW: targetW,
              finalH: targetH,
              sizeBefore: file.size,
              sizeAfter: blob.size,
            } as ImageResizeMetadata,
          };
        } catch {
          // Si le traitement in-browser échoue, basculer sans friction sur le serveur
        }
      }

      // Niveau 2 : Fallback serveur dédié Express 5 (Sharp libvips)
      mergedOptions.onProgress?.({ percent: 45, stage: 'resizing' });

      const fd = new FormData();
      fd.append('file', file);
      fd.append('width', String(targetW));
      fd.append('height', String(targetH));

      const res = await fetch(apiUrl('/api/tools/image-resize'), {
        method: 'POST',
        body: fd,
        signal: mergedOptions.signal,
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
          message?: string;
        };
        const rawErr = errJson.message ?? errJson.error ?? 'Resize failed.';
        throw new Error(cleanErrorMessage(rawErr, isFr));
      }

      mergedOptions.onProgress?.({ percent: 85, stage: 'finalizing' });

      const blob = await res.blob();
      const contentDisposition = res.headers.get('Content-Disposition') || '';
      const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const filename = filenameMatch ? filenameMatch[1] : generateResizedFilename(file.name, targetW, targetH);

      const origSizeHeader = res.headers.get('X-Original-Size');
      const sizeBefore = origSizeHeader ? parseInt(origSizeHeader, 10) : file.size;
      const mimeType = res.headers.get('Content-Type') || file.type || 'image/jpeg';

      mergedOptions.onProgress?.({ percent: 100, stage: 'done' });

      return {
        data: blob,
        filename,
        originalSize: sizeBefore,
        resultSize: blob.size,
        mimeType,
        metadata: {
          targetW,
          targetH,
          finalW: targetW,
          finalH: targetH,
          sizeBefore,
          sizeAfter: blob.size,
        } as ImageResizeMetadata,
      };
    },
  };
}

export const imageResizeEngine = createImageResizeEngine();
