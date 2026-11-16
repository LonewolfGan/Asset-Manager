import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { generatePdfFileName } from '@/lib/word-to-pdf-logic';

export interface WordToPdfExecuteOptions extends ToolExecuteOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface WordToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  engine?: string;
}

export function createWordToPdfEngine(
  defaultOptions?: Partial<WordToPdfExecuteOptions>
): ToolEngineContract<File, WordToPdfExecuteOptions, Blob> {
  return {
    id: 'word-to-pdf',
    name: 'Word to PDF',

    async execute(
      file: File,
      options?: WordToPdfExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 10,
        stage: 'reading',
        message: isFr ? 'Lecture du document Word...' : 'Reading Word document...',
      });

      const fd = new FormData();
      fd.append('file', file);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 30,
        stage: 'uploading',
        message: isFr ? 'Transmission au moteur haute fidélité...' : 'Uploading to high-fidelity engine...',
      });

      // Try primary unified route /api/convert/word-to-pdf, then fallback to /api/tools/word-to-pdf
      let res: Response | null = null;
      try {
        res = await fetch(apiUrl('/api/convert/word-to-pdf'), {
          method: 'POST',
          body: fd,
          signal,
        });
      } catch (err) {
        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }
      }

      if (!res || res.status === 404 || res.status >= 500) {
        try {
          const fallbackFd = new FormData();
          fallbackFd.append('file', file);
          res = await fetch(apiUrl('/api/tools/word-to-pdf'), {
            method: 'POST',
            body: fallbackFd,
            signal,
          });
        } catch (err) {
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }
        }
      }

      if (!res || !res.ok) {
        let errorMsg = '';
        try {
          const errData = await res?.json();
          errorMsg = errData?.message || errData?.error?.message || '';
        } catch {
          // Response body is not JSON
        }

        if (!errorMsg) {
          errorMsg = isFr
            ? 'Échec de la conversion du document Word en PDF.'
            : 'Failed to convert Word document to PDF.';
        }
        throw new Error(errorMsg);
      }

      onProgress?.({
        percent: 75,
        stage: 'converting',
        message: isFr ? 'Finalisation du document PDF...' : 'Finalizing PDF document...',
      });

      const pdfBlob = await res.blob();
      const engineHeader = res.headers.get('x-conversion-engine') || 'libreoffice';

      onProgress?.({
        percent: 100,
        stage: 'complete',
        message: isFr ? 'Terminé' : 'Complete',
      });

      const rawBase = merged.baseName ?? file.name;
      const filename = generatePdfFileName(rawBase);

      return {
        data: pdfBlob,
        filename,
        mimeType: 'application/pdf',
        originalSize: file.size,
        resultSize: pdfBlob.size,
        metadata: {
          originalSize: file.size,
          resultSize: pdfBlob.size,
          engine: engineHeader,
        },
      };
    },
  };
}

export const wordToPdfEngine = createWordToPdfEngine();
