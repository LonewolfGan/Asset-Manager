import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { buildTextFilename } from '@/lib/word-to-text-logic';
import mammoth from 'mammoth';

export interface WordToTextExecuteOptions extends ToolExecuteOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface WordToTextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
}

export interface WordToTextMetadata extends Record<string, unknown> {
  textOutput: string;
  originalSize: number;
  resultSize: number;
  engine: 'browser-mammoth' | 'server-libreoffice';
  stats: WordToTextStats;
}

function computeClientStats(text: string): WordToTextStats {
  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s+/g, '').length;
  const lines = text.length > 0 ? text.split(/\r\n|\r|\n/).length : 0;
  return { words, characters, charactersNoSpaces, lines };
}

export function createWordToTextEngine(
  defaultOptions?: Partial<WordToTextExecuteOptions>
): ToolEngineContract<File, WordToTextExecuteOptions, Blob> {
  return {
    id: 'word-to-text',
    name: 'Word to Text',

    async execute(
      file: File,
      options?: WordToTextExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 15,
        stage: 'reading',
        message: isFr ? 'Lecture du document Word...' : 'Reading Word document...',
      });

      const isLegacyDoc = /\.doc$/i.test(file.name);
      let textOutput = '';
      let engineUsed: 'browser-mammoth' | 'server-libreoffice' = 'browser-mammoth';

      // 1. If modern .docx, attempt fast in-browser extraction first
      if (!isLegacyDoc) {
        try {
          onProgress?.({
            percent: 40,
            stage: 'extracting',
            message: isFr ? 'Extraction locale du texte...' : 'Extracting text locally...',
          });

          const arrayBuffer = await file.arrayBuffer();
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          const { value } = await mammoth.extractRawText({ arrayBuffer });
          textOutput = value ?? '';
          engineUsed = 'browser-mammoth';
        } catch {
          // Fall back to server extraction below
          textOutput = '';
        }
      }

      // 2. If legacy .doc or client extraction yielded empty/failed, fallback to server
      if (isLegacyDoc || !textOutput) {
        onProgress?.({
          percent: 50,
          stage: 'server-fallback',
          message: isFr ? 'Traitement haute fidélité sur serveur...' : 'Processing on high-fidelity server...',
        });

        const fd = new FormData();
        fd.append('file', file);

        let res: Response | null = null;
        try {
          res = await fetch(apiUrl('/api/convert/word-to-text'), {
            method: 'POST',
            body: fd,
            signal,
          });
        } catch {
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }
        }

        if (!res || res.status === 404 || res.status >= 500) {
          try {
            const fallbackFd = new FormData();
            fallbackFd.append('file', file);
            res = await fetch(apiUrl('/api/tools/word-to-text'), {
              method: 'POST',
              body: fallbackFd,
              signal,
            });
          } catch {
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
            // Non-JSON response
          }

          if (!errorMsg) {
            errorMsg = isFr
              ? 'Échec de l’extraction du texte du document Word.'
              : 'Failed to extract text from Word document.';
          }
          throw new Error(errorMsg);
        }

        textOutput = await res.text();
        engineUsed = 'server-libreoffice';
      }

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr ? 'Finalisation du fichier texte...' : 'Finalizing plain text...',
      });

      // Strip leading UTF-8 BOM if present
      const cleanText = textOutput.replace(/^\ufeff/, '');
      const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
      const filename = buildTextFilename(file.name);
      const stats = computeClientStats(cleanText);

      onProgress?.({
        percent: 100,
        stage: 'completed',
        message: isFr ? 'Extraction terminée !' : 'Extraction complete!',
      });

      return {
        data: blob,
        filename,
        originalSize: file.size,
        resultSize: blob.size,
        mimeType: 'text/plain; charset=utf-8',
        metadata: {
          textOutput: cleanText,
          originalSize: file.size,
          resultSize: blob.size,
          engine: engineUsed,
          stats,
        },
      };
    },
  };
}
