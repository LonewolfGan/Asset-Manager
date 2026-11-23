import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type CropRect,
  validateCropRect,
  cleanErrorMessage,
  cropImageInBrowser,
  MAX_IMAGE_CROP_BYTES,
  ACCEPTED_CROP_MIMES,
} from '@/lib/image-crop-logic';

export interface ImageCropMetadata extends Record<string, unknown> {
  finalW: number;
  finalH: number;
  sizeBefore: number;
  sizeAfter: number;
  filename: string;
}

export interface ImageCropExecuteOptions extends ToolExecuteOptions {
  crop?: CropRect;
  outputFormat?: string;
  quality?: number;
  isGraphic?: boolean;
  isFr?: boolean;
}

export class ImageCropEngine
  implements ToolEngineContract<File, ImageCropExecuteOptions, Blob>
{
  readonly id = 'image-crop';
  readonly name = 'Image Crop Engine';
  lastMetadata: ImageCropMetadata | null = null;
  private defaultOptions?: ImageCropExecuteOptions;

  constructor(defaultOptions?: ImageCropExecuteOptions) {
    this.defaultOptions = defaultOptions;
  }

  async validate(file: File, options?: ImageCropExecuteOptions): Promise<boolean> {
    if (!file || !(file instanceof File)) return false;
    if (file.size <= 0 || file.size > MAX_IMAGE_CROP_BYTES) return false;

    const lowerName = file.name.toLowerCase();
    const isAccepted = ACCEPTED_CROP_MIMES.some((m) =>
      m.startsWith('.') ? lowerName.endsWith(m) : file.type === m
    );
    if (!isAccepted && !file.type.startsWith('image/')) return false;

    const activeCrop = options?.crop ?? this.defaultOptions?.crop;
    if (!activeCrop) return false;
    return validateCropRect(activeCrop).valid;
  }

  async execute(
    file: File,
    options?: ImageCropExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const merged: ImageCropExecuteOptions = {
      ...this.defaultOptions,
      ...options,
    };
    const signal = merged.signal;
    const onProgress = merged.onProgress;
    const isFr = merged.isFr ?? true;

    if (signal?.aborted) {
      throw new DOMException('Crop operation was aborted', 'AbortError');
    }

    onProgress?.({ percent: 10, stage: 'validating' });

    const isValid = await this.validate(file, merged);
    if (!isValid) {
      throw new Error(
        cleanErrorMessage(
          new Error('Invalid crop bounds or unsupported image file format'),
          isFr
        )
      );
    }

    const crop = merged.crop ?? { x: 0, y: 0, w: 100, h: 100 };
    const finalW = Math.round(crop.w);
    const finalH = Math.round(crop.h);
    const outputMime = merged.outputFormat || file.type || 'image/jpeg';
    const extMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    };
    const targetExt = merged.outputFormat ? extMap[merged.outputFormat] : undefined;
    const baseName = file.name.replace(/\.[^.]+$/, '');
    const originalExt = file.name.split('.').pop() || 'jpg';
    const finalExt = targetExt || originalExt;
    const resultFilename = `${baseName}_cropped.${finalExt}`;

    try {
      if (signal?.aborted) {
        throw new DOMException('Crop operation was aborted', 'AbortError');
      }

      onProgress?.({ percent: 25, stage: 'client-crop' });
      // Layer 1: In-browser execution via Canvas 2D
      try {
        const browserBlob = await cropImageInBrowser(
          file,
          crop,
          outputMime,
          merged.quality ?? 0.92
        );

        if (signal?.aborted) {
          throw new DOMException('Crop operation was aborted', 'AbortError');
        }

        onProgress?.({ percent: 100, stage: 'complete' });
        const metadata: ImageCropMetadata = {
          finalW,
          finalH,
          sizeBefore: file.size,
          sizeAfter: browserBlob.size,
          filename: resultFilename,
        };
        this.lastMetadata = metadata;

        return {
          data: browserBlob,
          filename: resultFilename,
          mimeType: outputMime,
          originalSize: file.size,
          resultSize: browserBlob.size,
          metadata,
        };
      } catch (browserErr) {
        if (
          browserErr instanceof DOMException &&
          browserErr.name === 'AbortError'
        ) {
          throw browserErr;
        }
        // Fall back to server layer
      }

      // Layer 2: Server fallback via POST /api/tools/image-crop
      if (signal?.aborted) {
        throw new DOMException('Crop operation was aborted', 'AbortError');
      }
      onProgress?.({ percent: 50, stage: 'server-fallback' });

      const fd = new FormData();
      fd.append('file', file);
      fd.append('left', String(crop.x));
      fd.append('top', String(crop.y));
      fd.append('width', String(crop.w));
      fd.append('height', String(crop.h));
      if (merged.quality !== undefined) {
        fd.append('quality', String(Math.round(merged.quality * 100)));
      }
      if (merged.outputFormat) fd.append('outputFormat', merged.outputFormat);
      if (merged.isGraphic) fd.append('isGraphic', 'true');

      const response = await fetch(apiUrl('/api/tools/image-crop'), {
        method: 'POST',
        body: fd,
        signal,
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errorData.error ?? 'Server image crop processing failed');
      }

      onProgress?.({ percent: 90, stage: 'finalizing' });
      const serverBlob = await response.blob();

      if (signal?.aborted) {
        throw new DOMException('Crop operation was aborted', 'AbortError');
      }

      onProgress?.({ percent: 100, stage: 'complete' });
      const metadata: ImageCropMetadata = {
        finalW,
        finalH,
        sizeBefore: file.size,
        sizeAfter: serverBlob.size,
        filename: resultFilename,
      };
      this.lastMetadata = metadata;

      return {
        data: serverBlob,
        filename: resultFilename,
        mimeType: outputMime,
        originalSize: file.size,
        resultSize: serverBlob.size,
        metadata,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export function createImageCropEngine(
  options?: ImageCropExecuteOptions
): ImageCropEngine {
  return new ImageCropEngine(options);
}
