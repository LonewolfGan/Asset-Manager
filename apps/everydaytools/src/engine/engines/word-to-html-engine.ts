import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  buildHtmlFilename,
  wrapStandaloneHtml,
} from '@/lib/word-to-html-logic';
import mammoth from 'mammoth';

export interface WordToHtmlExecuteOptions extends ToolExecuteOptions {
  baseName?: string;
  isFr?: boolean;
  standalone?: boolean;
}

export interface WordToHtmlStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  headings: number;
  tables: number;
  images: number;
}

export interface WordToHtmlMetadata extends Record<string, unknown> {
  html: string;
  originalSize: number;
  resultSize: number;
  engine: 'browser-mammoth' | 'server-libreoffice';
  stats: WordToHtmlStats;
}

function computeClientStats(html: string): WordToHtmlStats {
  const textOnly = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = textOnly.length > 0 ? textOnly.split(/\s+/).length : 0;
  const characters = html.length;
  const charactersNoSpaces = html.replace(/\s+/g, '').length;
  const lines = html.length > 0 ? html.split(/\r\n|\r|\n/).length : 0;

  const headings = (html.match(/<h[1-6][^>]*>/gi) || []).length;
  const tables = (html.match(/<table[^>]*>/gi) || []).length;
  const images = (html.match(/<img[^>]*>/gi) || []).length;

  return { words, characters, charactersNoSpaces, lines, headings, tables, images };
}

export function createWordToHtmlEngine(
  defaultOptions?: Partial<WordToHtmlExecuteOptions>
): ToolEngineContract<File, WordToHtmlExecuteOptions, Blob> {
  return {
    id: 'word-to-html',
    name: 'Word to HTML',

    async execute(
      file: File,
      options?: WordToHtmlExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const standalone = merged.standalone ?? true;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 15,
        stage: 'reading',
        message: isFr ? 'Lecture du document Word...' : 'Reading Word document...',
      });

      const isLegacyDoc = /\.doc$/i.test(file.name);
      let bodyHtml = '';
      let engineUsed: 'browser-mammoth' | 'server-libreoffice' = 'browser-mammoth';

      // 1. If modern .docx, attempt fast in-browser extraction first
      if (!isLegacyDoc) {
        try {
          onProgress?.({
            percent: 40,
            stage: 'extracting',
            message: isFr ? 'Conversion locale en HTML5...' : 'Converting locally to HTML5...',
          });

          const arrayBuffer = await file.arrayBuffer();
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          const mammothResult = await mammoth.convertToHtml(
            { arrayBuffer },
            {
              convertImage: mammoth.images.imgElement((element: any) =>
                element.read('base64').then((imageBuffer: string) => ({
                  src: `data:${element.contentType};base64,${imageBuffer}`,
                }))
              ),
            }
          );

          bodyHtml = mammothResult.value ?? '';
          engineUsed = 'browser-mammoth';
        } catch {
          // Fall back to server conversion below
          bodyHtml = '';
        }
      }

      // 2. If legacy .doc or client extraction yielded empty/failed, fallback to server
      if (isLegacyDoc || !bodyHtml) {
        onProgress?.({
          percent: 50,
          stage: 'server-fallback',
          message: isFr
            ? 'Traitement haute fidélité sur serveur...'
            : 'Processing on high-fidelity server...',
        });

        const fd = new FormData();
        fd.append('file', file);

        let res: Response | null = null;
        try {
          res = await fetch(apiUrl('/api/convert/word-to-html'), {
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
            res = await fetch(apiUrl('/api/tools/word-to-html'), {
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
              ? 'Échec de la conversion du document Word en HTML.'
              : 'Failed to convert Word document to HTML.';
          }
          throw new Error(errorMsg);
        }

        bodyHtml = await res.text();
        engineUsed = 'server-libreoffice';
      }

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr ? 'Finalisation du document HTML5...' : 'Finalizing HTML5 document...',
      });

      const cleanHtml = bodyHtml.replace(/^\ufeff/, '');
      const title = file.name.replace(/\.(docx?|doc)$/i, '');
      const finalHtml = standalone ? wrapStandaloneHtml(cleanHtml, title) : cleanHtml;

      const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
      const filename = buildHtmlFilename(file.name);
      const stats = computeClientStats(cleanHtml);

      onProgress?.({
        percent: 100,
        stage: 'completed',
        message: isFr ? 'Conversion terminée !' : 'Conversion complete!',
      });

      return {
        data: blob,
        filename,
        originalSize: file.size,
        resultSize: blob.size,
        mimeType: 'text/html; charset=utf-8',
        metadata: {
          html: finalHtml,
          originalSize: file.size,
          resultSize: blob.size,
          engine: engineUsed,
          stats,
        },
      };
    },
  };
}
