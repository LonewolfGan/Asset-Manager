import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  extForMime,
  canConvertClientSide,
  fileToCanvas,
  canvasToBlob,
} from '@/lib/image-convert-logic';

export interface ImageConvertEngineInput {
  file: File;
  toMime: string;
  quality?: number; // 0..1 (default 0.9)
}

export interface ImageConvertExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface ImageConvertResultData {
  blob: Blob;
  filename: string;
  mimeType: string;
  resultSize: number;
}

export function cleanErrorMessage(error: unknown, isFr: boolean = false): string {
  if (!error) return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
}

export function validateImageConvertInput(
  input: ImageConvertEngineInput,
  isFr: boolean = false
): { isValid: boolean; error?: string } {
  if (!input || !input.file) {
    return { isValid: false, error: isFr ? 'Aucun fichier fourni' : 'No file provided' };
  }
  if (!input.toMime) {
    return { isValid: false, error: isFr ? 'Format cible requis' : 'Target format required' };
  }
  if (input.file.size > 50 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? `Le fichier dépasse la limite maximale de 50 Mo`
        : `File exceeds maximum limit of 50 MB`,
    };
  }
  return { isValid: true };
}

export class ImageConvertEngine
  implements
    ToolEngineContract<
      ImageConvertEngineInput,
      ImageConvertExecuteOptions,
      ImageConvertResultData
    >
{
  readonly id = 'image-convert';
  readonly name = 'Universal Image Matrix Conversion Engine';
  readonly description =
    'High-performance client & server multi-format image converter supporting 28 matrix routes';

  protected async convertClientSide(file: File, toMime: string, quality: number): Promise<Blob> {
    const canvas = await fileToCanvas(file);
    return canvasToBlob(canvas, toMime, quality);
  }

  protected isHeic(file: File): boolean {
    const m = file.type.toLowerCase();
    return m === 'image/heic' || m === 'image/heif' || !!file.name.match(/\.(heic|heif)$/i);
  }

  protected async convertServerSide(
    file: File,
    toMime: string,
    quality: number,
    signal?: AbortSignal
  ): Promise<Blob> {
    const fd = new FormData();
    fd.append('file', file);

    if (this.isHeic(file)) {
      fd.append('format', toMime === 'image/svg+xml' ? 'image/png' : toMime);
      const res = await fetch(apiUrl('/api/convert/heic'), { method: 'POST', body: fd, signal });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errData.message ?? 'HEIC conversion failed');
      }
      return res.blob();
    }

    if (toMime === 'application/pdf') {
      const res = await fetch(apiUrl('/api/convert/image-to-pdf'), { method: 'POST', body: fd, signal });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? 'Conversion failed');
      }
      return res.blob();
    }

    fd.append('format', toMime);
    fd.append('quality', quality.toString());
    if (toMime === 'image/gif') {
      fd.append('animated', 'true');
    }
    const res = await fetch(apiUrl('/api/convert/image'), { method: 'POST', body: fd, signal });

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string; clientFallback?: boolean };
      if (errData.clientFallback) {
        return this.convertClientSide(file, toMime, quality);
      }
      throw new Error(errData.error ?? 'Conversion failed');
    }
    return res.blob();
  }

  async execute(
    input: ImageConvertEngineInput,
    options: ImageConvertExecuteOptions = {}
  ): Promise<ToolResult<ImageConvertResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const validation = validateImageConvertInput(input, isFr);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      options.onProgress?.({ percent: 10, stage: 'init' });

      const { file, toMime } = input;
      const quality = input.quality !== undefined ? (input.quality > 1 ? input.quality / 100 : input.quality) : 0.9;
      const toExt = extForMime(toMime);
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      const filename = `${baseName}.${toExt}`;

      options.onProgress?.({ percent: 30, stage: 'converting' });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      let blob: Blob;
      const isClientEligible = canConvertClientSide(file.type, toMime, file.size);

      if (isClientEligible) {
        try {
          blob = await this.convertClientSide(file, toMime, quality);
        } catch {
          blob = await this.convertServerSide(file, toMime, quality, options.signal);
        }
      } else if (toMime === 'image/svg+xml') {
        try {
          blob = await this.convertServerSide(file, toMime, quality, options.signal);
        } catch {
          blob = await this.convertClientSide(file, toMime, quality);
        }
      } else {
        blob = await this.convertServerSide(file, toMime, quality, options.signal);
      }

      options.onProgress?.({ percent: 100, stage: 'complete' });

      return {
        data: {
          blob,
          filename,
          mimeType: toMime,
          resultSize: blob.size,
        },
        filename,
        mimeType: toMime,
        resultSize: blob.size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const imageConvertEngine = new ImageConvertEngine();
