import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type FilterSettings,
  DEFAULT_FILTER_SETTINGS,
  MAX_IMAGE_FILTERS_BYTES,
  ACCEPTED_IMAGE_FILTERS_MIMES,
  renderFilteredBlob,
  getFilteredFilename,
  cleanErrorMessage,
} from '@/lib/image-filters-logic';
import type { OutputFormat } from '@/lib/image-filters-export';

export interface ToolValidationResult {
  valid: boolean;
  error?: string;
}

export interface ImageFiltersEngineOptions {
  settings?: FilterSettings;
  presetId?: string;
  presetIntensity?: number;
  outputFormat?: OutputFormat;
  quality?: number;
  isFr?: boolean;
}

export interface ImageFiltersExecuteOptions extends ToolExecuteOptions {
  settings?: FilterSettings;
  presetId?: string;
  presetIntensity?: number;
  outputFormat?: OutputFormat;
  quality?: number;
}

export interface ImageFiltersMetadata extends Record<string, unknown> {
  originalWidth: number;
  originalHeight: number;
  format: OutputFormat;
  presetId: string;
  intensity: number;
  filename: string;
}

export class ImageFiltersEngine
  implements ToolEngineContract<File, ImageFiltersExecuteOptions, Blob>
{
  readonly id = 'image-filters';
  readonly name = 'Image Filters Engine';
  lastMetadata: ImageFiltersMetadata | null = null;

  constructor(public defaultOptions: ImageFiltersEngineOptions = {}) {}

  async validate(input: File): Promise<ToolValidationResult> {
    const isFr = this.defaultOptions.isFr ?? true;

    if (!input || !(input instanceof File)) {
      return {
        valid: false,
        error: isFr ? 'Aucun fichier fourni' : 'No file provided',
      };
    }

    if (input.size > MAX_IMAGE_FILTERS_BYTES) {
      return {
        valid: false,
        error: isFr
          ? 'Le fichier dépasse la taille maximale autorisée (50 Mo).'
          : 'File exceeds maximum size limit (50 MB).',
      };
    }

    const type = input.type.toLowerCase();
    const name = input.name.toLowerCase();
    const isMimeValid = ACCEPTED_IMAGE_FILTERS_MIMES.some((allowed) => {
      if (allowed.startsWith('.')) {
        return name.endsWith(allowed);
      }
      return type === allowed;
    });

    if (!isMimeValid) {
      return {
        valid: false,
        error: isFr
          ? 'Format non pris en charge. Veuillez sélectionner une image (PNG, JPEG, WebP, AVIF, TIFF).'
          : 'Unsupported format. Please select an image (PNG, JPEG, WebP, AVIF, TIFF).',
      };
    }

    return { valid: true };
  }

  async execute(
    input: File,
    options?: ImageFiltersExecuteOptions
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

    const settings =
      options?.settings || this.defaultOptions.settings || DEFAULT_FILTER_SETTINGS;
    const presetId =
      options?.presetId || this.defaultOptions.presetId || 'original';
    const presetIntensity =
      options?.presetIntensity ?? this.defaultOptions.presetIntensity ?? 100;
    const outputFormat =
      options?.outputFormat || this.defaultOptions.outputFormat || 'image/png';
    const quality = options?.quality ?? this.defaultOptions.quality ?? 0.95;

    options?.onProgress?.({
      percent: 10,
      stage: 'reading',
      message: isFr ? 'Lecture du fichier image...' : 'Reading image file...',
    });

    let blob: Blob | null = null;
    let originalWidth = 0;
    let originalHeight = 0;

    // 1. Couche primaire : In-browser Canvas 2D
    try {
      options?.onProgress?.({
        percent: 30,
        stage: 'processing',
        message: isFr
          ? 'Application des filtres en haute fidélité...'
          : 'Applying filters in high fidelity...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const rendered = await renderFilteredBlob(input, settings, outputFormat, quality);
      blob = rendered.blob;
      originalWidth = rendered.width;
      originalHeight = rendered.height;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }
    } catch (browserErr) {
      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      // 2. Couche de repli : Serveur Express 5 (/api/tools/image-filter)
      options?.onProgress?.({
        percent: 40,
        stage: 'server_fallback',
        message: isFr
          ? 'Rendu via le moteur de traitement d’image...'
          : 'Rendering via image processing engine...',
      });

      try {
        const formData = new FormData();
        formData.append('file', input);

        // Mapper le preset ou réglage dominant
        let serverFilter = 'grayscale';
        if (settings.grayscale > 0) serverFilter = 'grayscale';
        else if (settings.sepia > 0) serverFilter = 'sepia';
        else if (settings.invert > 0) serverFilter = 'invert';
        else if (settings.blur > 0) serverFilter = 'blur';
        else if (settings.contrast !== 100) serverFilter = 'contrast';
        else if (settings.brightness !== 100) serverFilter = 'brightness';
        else if (settings.saturation !== 100) serverFilter = 'saturation';

        formData.append('filter', serverFilter);
        formData.append('outputFormat', outputFormat);
        formData.append('quality', String(Math.round(quality * 100)));

        const endpoint = apiUrl('/api/tools/image-filter');
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          signal,
        });

        if (!response.ok) {
          let errorMsg = `Server error ${response.status}`;
          try {
            const errJson = await response.json();
            if (errJson && typeof errJson.error === 'string') {
              errorMsg = errJson.error;
            } else if (errJson && typeof errJson.message === 'string') {
              errorMsg = errJson.message;
            }
          } catch {
            // Pas de payload json
          }
          throw new Error(cleanErrorMessage(errorMsg, isFr));
        }

        blob = await response.blob();
      } catch (serverErr) {
        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }
        throw new Error(cleanErrorMessage(serverErr, isFr));
      }
    }

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    options?.onProgress?.({
      percent: 85,
      stage: 'finalizing',
      message: isFr ? 'Finalisation du fichier...' : 'Finalizing file...',
    });

    const formatExt = outputFormat.includes('jpeg')
      ? 'jpg'
      : outputFormat.includes('webp')
      ? 'webp'
      : 'png';
    const filename = getFilteredFilename(input.name, presetId, formatExt);

    const metadata: ImageFiltersMetadata = {
      originalWidth,
      originalHeight,
      format: outputFormat,
      presetId,
      intensity: presetIntensity,
      filename,
    };
    this.lastMetadata = metadata;

    options?.onProgress?.({
      percent: 100,
      stage: 'complete',
      message: isFr ? 'Filtrage terminé' : 'Filtering completed',
    });

    return {
      data: blob,
      filename,
      metadata,
    };
  }
}

export function createImageFiltersEngine(
  options?: ImageFiltersEngineOptions
): ImageFiltersEngine {
  return new ImageFiltersEngine(options);
}
