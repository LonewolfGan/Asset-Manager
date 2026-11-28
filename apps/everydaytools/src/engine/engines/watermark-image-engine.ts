import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type WatermarkConfig,
  type OutputFormat,
  type WatermarkMode,
  type NinePointPosition,
  DEFAULT_WATERMARK_CONFIG,
  MAX_WATERMARK_IMAGE_BYTES,
  ACCEPTED_WATERMARK_IMAGE_MIMES,
  renderWatermarkedBlob,
  getWatermarkedFilename,
  cleanErrorMessage,
} from '@/lib/watermark-logic';

export interface ToolValidationResult {
  valid: boolean;
  error?: string;
}

export interface WatermarkImageEngineOptions {
  config?: WatermarkConfig;
  outputFormat?: OutputFormat;
  quality?: number;
  isFr?: boolean;
}

export interface WatermarkImageExecuteOptions extends ToolExecuteOptions {
  config?: WatermarkConfig;
  outputFormat?: OutputFormat;
  quality?: number;
}

export interface WatermarkImageMetadata extends Record<string, unknown> {
  originalWidth: number;
  originalHeight: number;
  format: OutputFormat;
  mode: WatermarkMode;
  positions: NinePointPosition[];
  fontSize: number;
  opacity: number;
  filename: string;
}

export class WatermarkImageEngine
  implements ToolEngineContract<File, WatermarkImageExecuteOptions, Blob>
{
  readonly id = 'watermark-image';
  readonly name = 'Watermark Image Engine';
  lastMetadata: WatermarkImageMetadata | null = null;

  constructor(public defaultOptions: WatermarkImageEngineOptions = {}) {}

  async validate(input: File): Promise<ToolValidationResult> {
    const isFr = this.defaultOptions.isFr ?? true;

    if (!input || !(input instanceof File)) {
      return {
        valid: false,
        error: isFr ? 'Aucun fichier fourni' : 'No file provided',
      };
    }

    if (input.size > MAX_WATERMARK_IMAGE_BYTES) {
      return {
        valid: false,
        error: isFr
          ? 'Le fichier dépasse la taille maximale autorisée (50 Mo).'
          : 'File exceeds maximum size limit (50 MB).',
      };
    }

    const type = input.type.toLowerCase();
    const name = input.name.toLowerCase();
    const isMimeValid = ACCEPTED_WATERMARK_IMAGE_MIMES.some((allowed) => {
      if (allowed.startsWith('.')) {
        return name.endsWith(allowed.toLowerCase());
      }
      return type === allowed.toLowerCase();
    });

    if (!isMimeValid) {
      return {
        valid: false,
        error: isFr
          ? 'Format de fichier non pris en charge. Veuillez sélectionner une image valide.'
          : 'Unsupported file format. Please select a valid image.',
      };
    }

    return { valid: true };
  }

  async execute(
    input: File,
    options?: WatermarkImageExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const isFr = this.defaultOptions.isFr ?? true;
    const signal = options?.signal;
    const onProgress = options?.onProgress;

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const validation = await this.validate(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const config: WatermarkConfig =
      options?.config ?? this.defaultOptions.config ?? { ...DEFAULT_WATERMARK_CONFIG };
    const outputFormat: OutputFormat =
      options?.outputFormat ?? this.defaultOptions.outputFormat ?? 'png';
    const quality = options?.quality ?? this.defaultOptions.quality ?? 0.94;

    onProgress?.({
      percent: 10,
      stage: 'reading',
      message: isFr ? 'Lecture de l’image...' : 'Reading image...',
    });

    let blob: Blob;

    try {
      // 1. Couche primaire : Rendu in-browser Canvas 2D
      onProgress?.({
        percent: 30,
        stage: 'processing',
        message: isFr
          ? 'Application du filigrane dans le navigateur...'
          : 'Applying watermark in browser...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      blob = await renderWatermarkedBlob(input, config, outputFormat, quality);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'finalizing',
        message: isFr ? 'Génération du fichier...' : 'Generating file...',
      });
    } catch {
      // 2. Couche de repli : Serveur Express 5 + Sharp libvips
      onProgress?.({
        percent: 40,
        stage: 'processing',
        message: isFr
          ? 'Basculement vers le moteur serveur haute fidélité...'
          : 'Falling back to high-fidelity server engine...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      try {
        const formData = new FormData();
        formData.append('file', input);
        formData.append('text', config.text);
        formData.append('opacity', String(config.opacity / 100));
        formData.append('mode', config.mode);
        formData.append('color', config.color);
        formData.append('fontSize', String(config.fontSize));
        formData.append('rotation', String(config.rotation));
        formData.append('position', config.positions.join(','));
        formData.append('hasShadow', String(config.hasShadow));
        formData.append('outputFormat', outputFormat);
        formData.append('quality', String(Math.round(quality * 100)));

        const response = await fetch(apiUrl('/api/tools/watermark-image'), {
          method: 'POST',
          body: formData,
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
          throw new Error(cleanErrorMessage(message, isFr));
        }

        blob = await response.blob();
      } catch (serverErr) {
        if (serverErr instanceof DOMException && serverErr.name === 'AbortError') {
          throw serverErr;
        }
        throw new Error(cleanErrorMessage(serverErr, isFr));
      }
    }

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    onProgress?.({
      percent: 100,
      stage: 'complete',
      message: isFr ? 'Terminé' : 'Complete',
    });

    const filename = getWatermarkedFilename(input.name, outputFormat);

    const metadata: WatermarkImageMetadata = {
      originalWidth: 0,
      originalHeight: 0,
      format: outputFormat,
      mode: config.mode,
      positions: config.positions,
      fontSize: config.fontSize,
      opacity: config.opacity,
      filename,
    };

    this.lastMetadata = metadata;

    return {
      data: blob,
      filename,
      metadata,
    };
  }
}

export function createWatermarkImageEngine(
  options?: WatermarkImageEngineOptions
): WatermarkImageEngine {
  return new WatermarkImageEngine(options);
}
