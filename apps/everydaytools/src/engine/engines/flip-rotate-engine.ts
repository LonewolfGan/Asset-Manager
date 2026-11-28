import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type OutputFormat,
  FORMAT_OPTIONS,
  buildFlipRotateFormData,
  resolveDefaultOutputFormat,
} from '@/lib/flip-rotate-format-logic';
import {
  MAX_FLIP_ROTATE_BYTES,
  ACCEPTED_FLIP_ROTATE_MIMES,
  validateFlipRotateOptions,
  cleanErrorMessage,
  getOutputFilename,
  flipRotateImageInBrowser,
} from '@/lib/flip-rotate-logic';

export interface FlipRotateMetadata extends Record<string, unknown> {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  outputFormat: OutputFormat;
  sizeBefore: number;
  sizeAfter: number;
  filename: string;
}

export interface FlipRotateExecuteOptions extends ToolExecuteOptions {
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  outputFormat?: OutputFormat;
  quality?: number;
  isFr?: boolean;
}

export class FlipRotateEngine
  implements ToolEngineContract<File, FlipRotateExecuteOptions, Blob>
{
  readonly id = 'flip-rotate-image';
  readonly name = 'Flip & Rotate Engine';
  lastMetadata: FlipRotateMetadata | null = null;
  private defaultOptions?: FlipRotateExecuteOptions;

  constructor(defaultOptions?: FlipRotateExecuteOptions) {
    this.defaultOptions = defaultOptions;
  }

  async validate(file: File, options?: FlipRotateExecuteOptions): Promise<boolean> {
    if (!file || !(file instanceof File)) return false;
    if (file.size <= 0 || file.size > MAX_FLIP_ROTATE_BYTES) return false;

    const lowerName = file.name.toLowerCase();
    const isAccepted = ACCEPTED_FLIP_ROTATE_MIMES.some((m) =>
      m.startsWith('.') ? lowerName.endsWith(m) : file.type === m
    );
    if (!isAccepted && !file.type.startsWith('image/')) return false;

    const activeOpts = { ...this.defaultOptions, ...options };
    return validateFlipRotateOptions(activeOpts).valid;
  }

  async execute(
    file: File,
    options?: FlipRotateExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const merged: FlipRotateExecuteOptions = {
      ...this.defaultOptions,
      ...options,
    };
    const signal = merged.signal;
    const onProgress = merged.onProgress;
    const isFr = merged.isFr ?? true;

    if (signal?.aborted) {
      throw new DOMException('Flip and rotate operation was aborted', 'AbortError');
    }

    onProgress?.({ percent: 10, stage: 'validating' });

    const isValid = await this.validate(file, merged);
    if (!isValid) {
      throw new Error(
        cleanErrorMessage(
          new Error('Invalid image transformation parameters or unsupported format'),
          isFr
        )
      );
    }

    const rotation = merged.rotation ?? 0;
    const flipH = merged.flipH ?? false;
    const flipV = merged.flipV ?? false;
    const outputFormat =
      merged.outputFormat ?? resolveDefaultOutputFormat(file.type);
    const quality = merged.quality ?? 0.92;

    const currentOpt = FORMAT_OPTIONS.find((o) => o.value === outputFormat);
    const ext = currentOpt ? currentOpt.ext : 'png';
    const filename = getOutputFilename(file.name, ext);

    try {
      if (signal?.aborted) {
        throw new DOMException('Flip and rotate operation was aborted', 'AbortError');
      }

      onProgress?.({ percent: 25, stage: 'client-transform' });
      // Layer 1: In-browser execution via Canvas 2D
      try {
        const browserBlob = await flipRotateImageInBrowser(
          file,
          rotation,
          flipH,
          flipV,
          outputFormat,
          quality
        );

        if (signal?.aborted) {
          throw new DOMException('Flip and rotate operation was aborted', 'AbortError');
        }

        onProgress?.({ percent: 100, stage: 'complete' });
        const metadata: FlipRotateMetadata = {
          rotation,
          flipH,
          flipV,
          outputFormat,
          sizeBefore: file.size,
          sizeAfter: browserBlob.size,
          filename,
        };
        this.lastMetadata = metadata;

        return {
          data: browserBlob,
          filename,
          mimeType: outputFormat,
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

      // Layer 2: Server fallback via POST /api/tools/flip-rotate
      if (signal?.aborted) {
        throw new DOMException('Flip and rotate operation was aborted', 'AbortError');
      }
      onProgress?.({ percent: 50, stage: 'server-fallback' });

      const fd = buildFlipRotateFormData(
        file,
        rotation,
        flipH,
        flipV,
        outputFormat
      );

      const response = await fetch(apiUrl('/api/tools/flip-rotate'), {
        method: 'POST',
        body: fd,
        signal,
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as {
          error?: string | boolean;
          message?: string;
        };
        const message =
          (typeof errorData.message === 'string' && errorData.message) ||
          (typeof errorData.error === 'string' && errorData.error) ||
          'Server image transformation failed';
        throw new Error(message);
      }

      onProgress?.({ percent: 90, stage: 'finalizing' });
      const serverBlob = await response.blob();

      if (signal?.aborted) {
        throw new DOMException('Flip and rotate operation was aborted', 'AbortError');
      }

      onProgress?.({ percent: 100, stage: 'complete' });
      const metadata: FlipRotateMetadata = {
        rotation,
        flipH,
        flipV,
        outputFormat,
        sizeBefore: file.size,
        sizeAfter: serverBlob.size,
        filename,
      };
      this.lastMetadata = metadata;

      return {
        data: serverBlob,
        filename,
        mimeType: outputFormat,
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

export function createFlipRotateEngine(
  options?: FlipRotateExecuteOptions
): FlipRotateEngine {
  return new FlipRotateEngine(options);
}
