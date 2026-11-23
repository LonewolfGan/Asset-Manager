import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  type IconShape,
  validateFaviconFile,
  cleanErrorMessage,
  buildClientFaviconZip,
} from '@/lib/favicon-logic';

export interface FaviconGeneratorExecuteOptions extends ToolExecuteOptions {
  padding?: number;
  bgColor?: string;
  shape?: IconShape;
  isFr?: boolean;
}

export interface FaviconGeneratorEngineConfig {
  padding?: number;
  bgColor?: string;
  shape?: IconShape;
  isFr?: boolean;
}

function loadImageElement(file: File, signal?: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Operation aborted', 'AbortError'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    const onAbort = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new DOMException('Operation aborted', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    const timeout = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image loading timed out.'));
    }, 10_000);

    img.onload = () => {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image element for favicon generation.'));
    };

    img.src = objectUrl;
  });
}

export class FaviconGeneratorEngine implements ToolEngineContract<File, FaviconGeneratorExecuteOptions, Blob> {
  readonly id = 'favicon-generator';
  readonly name = 'Favicon Generator Engine';
  private config: FaviconGeneratorEngineConfig;

  constructor(config: FaviconGeneratorEngineConfig = {}) {
    this.config = config;
  }

  async validate(input: File): Promise<{ valid: boolean; error?: string }> {
    const isFr = this.config.isFr ?? true;
    if (!input || typeof input !== 'object') {
      return {
        valid: false,
        error: isFr
          ? 'Aucun fichier fourni pour la génération de favicons.'
          : 'No file provided for favicon generation.',
      };
    }

    const res = validateFaviconFile(input, isFr);
    if (!res.valid) {
      return { valid: false, error: res.error };
    }

    return { valid: true };
  }

  async execute(
    input: File,
    options?: FaviconGeneratorExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const isFr = options?.isFr ?? this.config.isFr ?? true;
    const padding = options?.padding ?? this.config.padding ?? 10;
    const bgColor = options?.bgColor ?? this.config.bgColor ?? 'transparent';
    const shape = options?.shape ?? this.config.shape ?? 'squircle';
    const signal = options?.signal;
    const onProgress = options?.onProgress;

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const validation = await this.validate(input);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    onProgress?.({ percent: 10, stage: 'init', message: isFr ? 'Initialisation...' : 'Initializing...' });

    const rawBase = input.name.replace(/\.[^.]+$/, '') || 'favicon';
    const outFilename = `${rawBase}_favicons.zip`;
    let resultBlob: Blob | null = null;

    // 1. Primary execution: Express 5 backend POST /api/tools/favicon-generate
    try {
      const formData = new FormData();
      formData.append('file', input);
      formData.append('padding', String(padding));
      formData.append('backgroundColor', bgColor);
      formData.append('shape', shape);

      onProgress?.({ percent: 30, stage: 'server', message: isFr ? 'Génération sur le serveur...' : 'Generating on server...' });

      const response = await fetch(apiUrl('/api/tools/favicon-generate'), {
        method: 'POST',
        body: formData,
        signal,
      });

      if (response.ok) {
        onProgress?.({ percent: 80, stage: 'downloading', message: isFr ? 'Téléchargement du pack...' : 'Downloading pack...' });
        resultBlob = await response.blob();
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      // Server failed, network offline, or error: proceed to client fallback
    }

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    // 2. Fallback execution: In-browser Canvas 2D + JSZip + buildClientIco
    if (!resultBlob) {
      try {
        onProgress?.({ percent: 50, stage: 'client_render', message: isFr ? 'Génération locale secours (Canvas)...' : 'Local fallback rendering (Canvas)...' });
        const img = await loadImageElement(input, signal);

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        onProgress?.({ percent: 75, stage: 'client_zip', message: isFr ? 'Assemblage de l’archive ZIP...' : 'Assembling ZIP archive...' });

        resultBlob = await buildClientFaviconZip(
          img,
          padding,
          bgColor,
          shape,
          isFr
        );

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }
      } catch (fallbackErr) {
        if (fallbackErr instanceof DOMException && fallbackErr.name === 'AbortError') {
          throw fallbackErr;
        }
        const sanitized = cleanErrorMessage(fallbackErr, isFr);
        throw new Error(sanitized);
      }
    }

    onProgress?.({ percent: 100, stage: 'done', message: isFr ? 'Génération terminée !' : 'Generation complete!' });

    return {
      data: resultBlob,
      filename: outFilename,
      mimeType: 'application/zip',
      originalSize: input.size,
      resultSize: resultBlob.size,
      metadata: {
        padding,
        bgColor,
        shape,
      },
    };
  }
}

export function createFaviconGeneratorEngine(
  config?: FaviconGeneratorEngineConfig
): FaviconGeneratorEngine {
  return new FaviconGeneratorEngine(config);
}

export const faviconGeneratorEngine = createFaviconGeneratorEngine();
