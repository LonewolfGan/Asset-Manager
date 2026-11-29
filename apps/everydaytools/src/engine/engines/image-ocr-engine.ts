import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { buildOcrFilename, calculateOcrStats } from '@/lib/ocr-logic';
import { sanitizeRawOcrText, sanitizeOcrWords } from '@/lib/ocr-sanitizer';

export interface ImageOcrExecuteOptions extends ToolExecuteOptions {
  lang?: string;
  isFr?: boolean;
  baseName?: string;
  fallbackError?: string;
}

export interface ImageOcrMetadata extends Record<string, unknown> {
  text: string;
  lang?: string;
  method?: string;
  wordCount: number;
  charCount: number;
}

export function createImageOcrEngine(
  defaultOptions?: Partial<ImageOcrExecuteOptions>
): ToolEngineContract<File, ImageOcrExecuteOptions, Blob> {
  return {
    id: 'ocr',
    name: 'Image OCR',

    async execute(
      file: File,
      options?: ImageOcrExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const lang = merged.lang ?? 'fra+eng';

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 10,
        stage: 'reading',
        message: isFr ? "Lecture de l'image..." : 'Reading image...',
      });

      let extractedText = '';
      let method = 'cli';

      // 1. Stage 1: Dedicated Server ProcessPool OCR
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('lang', lang);

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        onProgress?.({
          percent: 30,
          stage: 'uploading',
          message: isFr ? 'Transmission au moteur OCR...' : 'Transmitting to OCR engine...',
        });

        const res = await fetch(apiUrl('/api/extract/ocr'), {
          method: 'POST',
          body: fd,
          signal,
        });

        if (res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            text?: string;
            method?: string;
          };
          if (data.text && data.text.trim()) {
            const sanitized = sanitizeRawOcrText(data.text);
            if (sanitized) {
              extractedText = sanitized;
              method = data.method ?? 'cli';
            }
          }
        }
      } catch (err) {
        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }
        // Fallback to client-side WebWorker
      }

      // 2. Stage 2: Client-side Fallback via Tesseract.js WebWorker
      if (!extractedText) {
        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        onProgress?.({
          percent: 50,
          stage: 'recognizing',
          message: isFr ? 'Reconnaissance locale dans le navigateur...' : 'Local in-browser recognition...',
        });

        try {
          const { createWorker } = await import('tesseract.js');
          const worker = await createWorker(lang, 1, {
            logger: (m) => {
              if (m.status === 'recognizing text' && typeof m.progress === 'number') {
                const pct = Math.min(95, Math.round(50 + m.progress * 45));
                onProgress?.({ percent: pct, stage: 'recognizing' });
              }
            },
          });

          if (signal?.aborted) {
            await worker.terminate().catch(() => {});
            throw new DOMException('Operation aborted', 'AbortError');
          }

          try {
            const ret = await worker.recognize(file, {}, { blocks: true });
            const blocks = (ret.data as any)?.blocks ?? [];
            const rawWords: { text: string; confidence: number }[] = [];
            for (const b of blocks) {
              for (const p of b.paragraphs || []) {
                for (const l of p.lines || []) {
                  for (const w of l.words || []) {
                    if (w.text && typeof w.confidence === 'number') {
                      rawWords.push({ text: w.text, confidence: w.confidence });
                    }
                  }
                }
              }
            }
            if (rawWords.length > 0) {
              extractedText = sanitizeOcrWords(rawWords, { minWordConfidence: 55 });
            }
            if (!extractedText && ret.data?.text) {
              extractedText = sanitizeRawOcrText(ret.data.text);
            }
            method = 'wasm';
          } finally {
            await worker.terminate().catch(() => {});
          }
        } catch (err) {
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }
        }
      }

      if (!extractedText) {
        throw new Error(
          merged.fallbackError ??
            (isFr
              ? "Aucun texte n'a pu être extrait de cette image."
              : 'No text could be extracted from this image.')
        );
      }

      onProgress?.({
        percent: 95,
        stage: 'formatting',
        message: isFr ? 'Finalisation du texte...' : 'Finalizing text...',
      });

      const metrics = calculateOcrStats(extractedText);
      const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
      const filename = buildOcrFilename(merged.baseName ?? file.name, isFr);

      onProgress?.({
        percent: 100,
        stage: 'complete',
        message: isFr ? 'Terminé' : 'Complete',
      });

      return {
        data: blob,
        filename,
        mimeType: 'text/plain;charset=utf-8',
        originalSize: file.size,
        resultSize: blob.size,
        metadata: {
          text: extractedText,
          lang,
          method,
          wordCount: metrics.wordCount,
          charCount: metrics.charCount,
        },
      };
    },
  };
}

export const imageOcrEngine = createImageOcrEngine();
