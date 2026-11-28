import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  calculateUpscaleDimensions,
  getUpscaleOutputFilename,
  validateImageUpscaleFile,
  cleanErrorMessage,
  upscaleCanvasClientSide,
} from '@/lib/image-upscale-logic';

export interface ImageUpscaleEngineOptions {
  scale?: 2 | 4;
  sharpen?: boolean;
  outputFormat?: string;
  quality?: number;
  dimensions?: { width: number; height: number };
  isFr?: boolean;
}

export interface ImageUpscaleExecuteOptions extends ToolExecuteOptions {
  scale?: 2 | 4;
  sharpen?: boolean;
  outputFormat?: string;
  quality?: number;
  dimensions?: { width: number; height: number };
}

export interface ImageUpscaleMetadata extends Record<string, unknown> {
  originalWidth: number;
  originalHeight: number;
  targetWidth: number;
  targetHeight: number;
  scale: 2 | 4;
  sharpen: boolean;
  format: string;
  filename: string;
}

async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return { width: 800, height: 600 };
  }
  let url = '';
  try {
    url = URL.createObjectURL(file);
  } catch {
    return { width: 800, height: 600 };
  }

  return new Promise<{ width: number; height: number }>((resolve) => {
    let settled = false;
    const finish = (w: number, h: number) => {
      if (!settled) {
        settled = true;
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
        resolve({ width: w || 800, height: h || 600 });
      }
    };

    const timer = setTimeout(() => {
      finish(800, 600);
    }, 150);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        clearTimeout(timer);
        finish(img.naturalWidth || img.width || 800, img.naturalHeight || img.height || 600);
      };
      img.onerror = () => {
        clearTimeout(timer);
        finish(800, 600);
      };
      img.src = url;
    } catch {
      clearTimeout(timer);
      finish(800, 600);
    }
  });
}

export class ImageUpscaleEngine
  implements ToolEngineContract<File, ImageUpscaleExecuteOptions, Blob>
{
  readonly id = 'image-upscale';
  readonly name = 'Image Upscale Engine';
  lastMetadata: ImageUpscaleMetadata | null = null;

  constructor(public defaultOptions: ImageUpscaleEngineOptions = {}) {}

  async validate(input: File): Promise<{ valid: boolean; error?: string }> {
    const isFr = this.defaultOptions.isFr ?? true;
    return validateImageUpscaleFile(input, isFr);
  }

  async execute(
    input: File,
    options?: ImageUpscaleExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const signal = options?.signal;
    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const isFr = this.defaultOptions.isFr ?? true;
    const validation = await this.validate(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const scale = options?.scale ?? this.defaultOptions.scale ?? 2;
    const sharpen = options?.sharpen ?? this.defaultOptions.sharpen ?? true;
    const outputFormat =
      options?.outputFormat || this.defaultOptions.outputFormat || input.type || 'image/png';
    const quality = options?.quality ?? this.defaultOptions.quality ?? 92;

    options?.onProgress?.({
      percent: 10,
      stage: 'reading',
      message: isFr ? 'Lecture du fichier image...' : 'Reading image file...',
    });

    const origDims =
      options?.dimensions ||
      this.defaultOptions.dimensions ||
      (await getImageDimensions(input));
    const origW = origDims.width;
    const origH = origDims.height;
    const target = calculateUpscaleDimensions(origW, origH, scale);

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    options?.onProgress?.({
      percent: 30,
      stage: 'processing',
      message: isFr
        ? `Agrandissement haute définition ${scale}x...`
        : `Upscaling image to ${scale}x in high definition...`,
    });

    let resultBlob: Blob | null = null;
    let serverErr: unknown = null;

    // 1. Couche primaire : Serveur Express 5 avec Sharp Lanczos3
    try {
      const fd = new FormData();
      fd.append('file', input);
      fd.append('scale', String(scale));
      fd.append('sharpen', String(sharpen));
      fd.append('outputFormat', outputFormat);
      fd.append('quality', String(quality));

      const res = await fetch(apiUrl('/api/tools/image-upscale'), {
        method: 'POST',
        body: fd,
        signal,
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      resultBlob = await res.blob();
    } catch (e) {
      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }
      serverErr = e;
    }

    // 2. Couche de repli : In-browser Canvas 2D
    if (!resultBlob) {
      try {
        options?.onProgress?.({
          percent: 60,
          stage: 'fallback',
          message: isFr
            ? 'Traitement local de secours via Canvas 2D...'
            : 'Local fallback processing via Canvas 2D...',
        });

        const tempUrl = URL.createObjectURL(input);
        try {
          resultBlob = await upscaleCanvasClientSide(
            tempUrl,
            origW,
            origH,
            scale,
            outputFormat,
            isFr
          );
        } finally {
          URL.revokeObjectURL(tempUrl);
        }
      } catch (clientErr) {
        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }
        const finalErr = cleanErrorMessage(clientErr || serverErr, isFr);
        throw new Error(finalErr);
      }
    }

    options?.onProgress?.({
      percent: 100,
      stage: 'complete',
      message: isFr
        ? 'Agrandissement terminé avec succès.'
        : 'Upscale completed successfully.',
    });

    const outputFilename = getUpscaleOutputFilename(input.name, scale);

    const metadata: ImageUpscaleMetadata = {
      originalWidth: origW,
      originalHeight: origH,
      targetWidth: target.targetW,
      targetHeight: target.targetH,
      scale,
      sharpen,
      format: resultBlob.type || outputFormat,
      filename: outputFilename,
    };
    this.lastMetadata = metadata;

    return {
      data: resultBlob,
      filename: outputFilename,
      mimeType: resultBlob.type || outputFormat,
      originalSize: input.size,
      resultSize: resultBlob.size,
      metadata,
    };
  }
}

export function createImageUpscaleEngine(
  options?: ImageUpscaleEngineOptions
): ImageUpscaleEngine {
  return new ImageUpscaleEngine(options);
}
