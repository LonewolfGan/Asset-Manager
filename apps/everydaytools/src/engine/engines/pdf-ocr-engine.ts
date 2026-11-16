import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { buildPdfOcrFilename, calculateOcrStats } from '@/lib/pdf-ocr-logic';

export interface PdfOcrExecuteOptions extends ToolExecuteOptions {
  lang?: string;
  isFr?: boolean;
  baseName?: string;
  fallbackError?: string;
}

export interface PdfOcrMetadata extends Record<string, unknown> {
  text: string;
  totalPages?: number;
  lang?: string;
  method?: string;
  wordCount: number;
  charCount: number;
}

export function createPdfOcrEngine(
  defaultOptions?: Partial<PdfOcrExecuteOptions>
): ToolEngineContract<File, PdfOcrExecuteOptions, Blob> {
  return {
    id: 'pdf-ocr',
    name: 'PDF OCR',

    async execute(
      file: File,
      options?: PdfOcrExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const lang = merged.lang ?? 'eng+fra';

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({ percent: 10, stage: 'reading', message: isFr ? 'Lecture du document...' : 'Reading document...' });

      const fd = new FormData();
      fd.append('file', file);
      fd.append('lang', lang);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({ percent: 30, stage: 'uploading', message: isFr ? 'Transmission au moteur OCR...' : 'Transmitting to OCR engine...' });

      const res = await fetch(apiUrl('/api/tools/pdf-ocr'), {
        method: 'POST',
        body: fd,
        signal,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          error?: string | boolean;
          message?: string;
        };
        const errorMsg =
          typeof err.error === 'string'
            ? err.error
            : err.message ||
              (isFr
                ? 'Échec de la reconnaissance optique de caractères du PDF.'
                : 'Failed to extract text from PDF document.');
        throw new Error(errorMsg);
      }

      onProgress?.({ percent: 85, stage: 'formatting', message: isFr ? 'Mise en forme du texte...' : 'Formatting extracted text...' });

      const data = (await res.json()) as {
        text: string;
        totalPages?: number;
        lang?: string;
        method?: string;
        wordCount?: number;
        charCount?: number;
      };

      const extractedText = data.text?.trim() || '';

      if (!extractedText) {
        throw new Error(
          isFr
            ? 'Aucun texte n’a pu être extrait de ce document PDF. Le document ne contient peut-être pas de texte lisible.'
            : 'No text could be extracted from this PDF document. The document may not contain readable text.'
        );
      }

      const metrics = calculateOcrStats(extractedText);
      const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
      const filename = buildPdfOcrFilename(merged.baseName ?? file.name, isFr);

      onProgress?.({ percent: 100, stage: 'complete', message: isFr ? 'Terminé' : 'Complete' });

      return {
        data: blob,
        filename,
        mimeType: 'text/plain;charset=utf-8',
        originalSize: file.size,
        resultSize: blob.size,
        metadata: {
          text: extractedText,
          totalPages: data.totalPages,
          lang: data.lang ?? lang,
          method: data.method ?? 'native',
          wordCount: data.wordCount ?? metrics.wordCount,
          charCount: data.charCount ?? metrics.charCount,
        },
      };
    },
  };
}

export const pdfOcrEngine = createPdfOcrEngine();
