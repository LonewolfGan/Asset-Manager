import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type Level,
  getCompressionPresets,
  generateCompressedFilename,
  validateImageCompressFile,
  calculateCompressionGain,
  cleanErrorMessage,
} from '@/lib/image-compress-logic';

export interface ImageCompressMetadata extends Record<string, unknown> {
  originalSize: number;
  compressedSize: number;
  sizeBefore: number;
  sizeAfter: number;
  gain: number;
  level: string;
}

export interface ImageCompressExecuteOptions extends ToolExecuteOptions {
  level?: Level | string;
  customQuality?: number;
  isFr?: boolean;
}

/**
 * Creates a high-fidelity Image Compress Engine conforming to ToolEngineContract.
 */
export function createImageCompressEngine(
  defaultOptions?: ImageCompressExecuteOptions
): ToolEngineContract<File, ImageCompressExecuteOptions, Blob> {
  return {
    id: 'image-compress',
    name: 'Compress Image',

    async execute(file: File, options?: ImageCompressExecuteOptions): Promise<ToolResult<Blob>> {
      if (!file) {
        throw new Error('Image file is required.');
      }

      const mergedOptions = { ...defaultOptions, ...options };
      const level = (mergedOptions.level as Level) ?? 'balanced';
      const isFr = mergedOptions.isFr ?? false;

      if (mergedOptions.signal?.aborted) {
        throw new DOMException('Operation aborted by user.', 'AbortError');
      }

      const validation = validateImageCompressFile(file);
      if (!validation.valid) {
        if (validation.error === 'file_too_large') {
          throw new Error(
            isFr
              ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
              : 'The file exceeds the maximum allowed size of 50 MB.'
          );
        }
        throw new Error(
          isFr
            ? 'Format non pris en charge. Veuillez sélectionner une image valide.'
            : 'Unsupported format. Please select a valid image file.'
        );
      }

      mergedOptions.onProgress?.({ percent: 15, stage: 'reading' });

      // Resolve quality from preset level or custom quality
      const presets = getCompressionPresets(isFr);
      const selectedPreset = presets.find((p) => p.id === level) ?? presets[1];
      const quality = mergedOptions.customQuality ?? selectedPreset.quality;

      const fd = new FormData();
      fd.append('file', file);
      fd.append('quality', String(quality));
      fd.append('stripMeta', 'true');
      fd.append('resizeMode', 'none');

      mergedOptions.onProgress?.({ percent: 45, stage: 'compressing' });

      const res = await fetch(apiUrl('/api/tools/image-compress'), {
        method: 'POST',
        body: fd,
        signal: mergedOptions.signal,
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
          message?: string;
        };
        const rawErr = errJson.message ?? errJson.error ?? 'Compression failed.';
        throw new Error(cleanErrorMessage(rawErr, isFr));
      }

      mergedOptions.onProgress?.({ percent: 85, stage: 'optimizing' });

      const blob = await res.blob();
      const headerOrig = res.headers.get('X-Original-Size');
      const headerComp = res.headers.get('X-Compressed-Size');
      const headerGain = res.headers.get('X-Compression-Gain');

      const originalSize = headerOrig ? parseInt(headerOrig, 10) : file.size;
      const compressedSize = headerComp ? parseInt(headerComp, 10) : blob.size;
      const parsedGain = headerGain ? parseInt(headerGain, 10) : NaN;
      const gain = Number.isFinite(parsedGain)
        ? parsedGain
        : calculateCompressionGain(originalSize, compressedSize);

      const filename = generateCompressedFilename(file.name);
      const mimeType = res.headers.get('Content-Type') || file.type || 'image/jpeg';

      mergedOptions.onProgress?.({ percent: 100, stage: 'done' });

      return {
        data: blob,
        filename,
        originalSize,
        resultSize: compressedSize,
        mimeType,
        metadata: {
          originalSize,
          compressedSize,
          sizeBefore: originalSize,
          sizeAfter: compressedSize,
          gain,
          level,
        } as ImageCompressMetadata,
      };
    },
  };
}

export const imageCompressEngine = createImageCompressEngine();
