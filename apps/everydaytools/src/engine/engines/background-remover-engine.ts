import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  validateBackgroundFile,
  cleanErrorMessage,
  getOutputFilename,
  type BackgroundRemovalMode,
} from '@/lib/background-remover-logic';
import { removeSolidBackgroundCanvas } from '@/lib/solid-background-removal';

export interface BackgroundRemoverExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
  mode?: BackgroundRemovalMode;
}

export interface BackgroundRemoverEngineConfig {
  isFr?: boolean;
}

export class BackgroundRemoverEngine
  implements ToolEngineContract<File, BackgroundRemoverExecuteOptions, Blob>
{
  readonly id = 'background-remover';
  readonly name = 'Background Remover Engine';
  private config: BackgroundRemoverEngineConfig;

  constructor(config: BackgroundRemoverEngineConfig = {}) {
    this.config = config;
  }

  async validate(
    input: File,
    overrideIsFr?: boolean
  ): Promise<{ valid: boolean; error?: string }> {
    const isFr = overrideIsFr ?? this.config.isFr ?? true;
    if (!input || typeof input !== 'object') {
      return {
        valid: false,
        error: isFr
          ? 'Aucun fichier fourni pour le détourage.'
          : 'No file provided for background removal.',
      };
    }
    return validateBackgroundFile(input, isFr);
  }

  async execute(
    input: File,
    options?: BackgroundRemoverExecuteOptions
  ): Promise<ToolResult<Blob>> {
    const isFr = options?.isFr ?? this.config.isFr ?? true;
    const signal = options?.signal;
    const onProgress = options?.onProgress;

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const validation = await this.validate(input, isFr);
    if (!validation.valid) {
      throw new Error(
        validation.error ||
          (isFr ? 'Fichier image invalide.' : 'Invalid image file.')
      );
    }

    onProgress?.({ percent: 10 });

    const mode = options?.mode || 'auto';
    let resultBlob: Blob | null = null;
    let serverError: unknown = null;

    // 1. Instant Zero-Latency Browser Execution for Logos & Solid Backgrounds
    if (mode !== 'photo' && typeof window !== 'undefined') {
      try {
        const solidRes = await removeSolidBackgroundCanvas(input, {
          force: mode === 'logo',
        });
        if (solidRes.success) {
          onProgress?.({ percent: 100 });
          const outFilename = getOutputFilename(input.name, 'transparent');
          return {
            data: solidRes.blob,
            filename: outFilename,
            mimeType: 'image/png',
            originalSize: input.size,
            resultSize: solidRes.blob.size,
          };
        }
      } catch {
        // Fallback to server/wasm pipeline if canvas extraction fails
      }
    }

    // 2. Primary Execution: Server API (daemon rembg ONNX + hybrid solid fallback)
    try {
      const formData = new FormData();
      formData.append('file', input);
      formData.append('mode', mode);

      onProgress?.({ percent: 30 });

      const response = await fetch(apiUrl(`/api/remove-background?mode=${encodeURIComponent(mode)}`), {
        method: 'POST',
        body: formData,
        signal,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (response.ok) {
        onProgress?.({ percent: 80 });
        resultBlob = await response.blob();
      } else {
        let errorDetails = '';
        try {
          const json = await response.json();
          errorDetails = json?.error || json?.message || '';
        } catch {
          errorDetails = await response.text().catch(() => '');
        }
        serverError = new Error(errorDetails || `Server error ${response.status}`);
      }
    } catch (err: unknown) {
      if (signal?.aborted || (err as { name?: string })?.name === 'AbortError') {
        throw new DOMException('Operation aborted', 'AbortError');
      }
      serverError = err;
    }

    // 2. Fallback Execution: In-Browser Client WASM via @imgly/background-removal
    if (!resultBlob) {
      try {
        onProgress?.({ percent: 40 });
        const { removeBackground } = await import('@imgly/background-removal');

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        const fallbackBlob = await removeBackground(input, {
          progress: (key: string, current: number, total: number) => {
            if (total > 0) {
              const pct = Math.min(95, Math.round(40 + (current / total) * 50));
              onProgress?.({ percent: pct });
            }
          },
        });

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        resultBlob = fallbackBlob;
      } catch (fallbackErr: unknown) {
        if (signal?.aborted || (fallbackErr as { name?: string })?.name === 'AbortError') {
          throw new DOMException('Operation aborted', 'AbortError');
        }
        // If both server and client fail, throw sanitized error
        const chosenErr = serverError || fallbackErr;
        const sanitized = cleanErrorMessage(chosenErr, isFr);
        throw new Error(sanitized);
      }
    }

    if (!resultBlob) {
      throw new Error(cleanErrorMessage(serverError, isFr));
    }

    onProgress?.({ percent: 100 });

    const outFilename = getOutputFilename(input.name, 'transparent');

    return {
      data: resultBlob,
      filename: outFilename,
      mimeType: 'image/png',
      originalSize: input.size,
      resultSize: resultBlob.size,
    };
  }
}

export function createBackgroundRemoverEngine(
  config?: BackgroundRemoverEngineConfig
): BackgroundRemoverEngine {
  return new BackgroundRemoverEngine(config);
}

export const backgroundRemoverEngine = createBackgroundRemoverEngine();
