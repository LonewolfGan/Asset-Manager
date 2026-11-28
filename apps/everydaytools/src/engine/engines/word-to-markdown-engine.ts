import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import {
  buildMarkdownFilename,
  addGfmTableRule,
} from '@/lib/word-to-markdown-logic';
import mammoth from 'mammoth';

export interface WordToMarkdownExecuteOptions extends ToolExecuteOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface WordToMarkdownStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  headings: number;
  tables: number;
}

export interface WordToMarkdownMetadata extends Record<string, unknown> {
  markdown: string;
  originalSize: number;
  resultSize: number;
  engine: 'browser-mammoth' | 'server-libreoffice';
  stats: WordToMarkdownStats;
}

function computeClientStats(markdown: string): WordToMarkdownStats {
  const trimmed = markdown.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).length : 0;
  const characters = markdown.length;
  const charactersNoSpaces = markdown.replace(/\s+/g, '').length;
  const lines = markdown.length > 0 ? markdown.split(/\r\n|\r|\n/).length : 0;

  const headings = (markdown.match(/^#{1,6}\s+/gm) || []).length;
  const tableMatches = markdown.match(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm);
  const tables = tableMatches ? tableMatches.length : 0;

  return { words, characters, charactersNoSpaces, lines, headings, tables };
}

export function createWordToMarkdownEngine(
  defaultOptions?: Partial<WordToMarkdownExecuteOptions>
): ToolEngineContract<File, WordToMarkdownExecuteOptions, Blob> {
  return {
    id: 'word-to-markdown',
    name: 'Word to Markdown',

    async execute(
      file: File,
      options?: WordToMarkdownExecuteOptions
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
      let markdownOutput = '';
      let engineUsed: 'browser-mammoth' | 'server-libreoffice' = 'browser-mammoth';

      // 1. If modern .docx, attempt fast in-browser extraction first
      if (!isLegacyDoc) {
        try {
          onProgress?.({
            percent: 40,
            stage: 'extracting',
            message: isFr ? 'Conversion locale en Markdown...' : 'Converting locally to Markdown...',
          });

          const arrayBuffer = await file.arrayBuffer();
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          const { value: htmlContent } = await mammoth.convertToHtml(
            { arrayBuffer },
            {
              convertImage: mammoth.images.imgElement((element: any) =>
                element.read('base64').then((imageBuffer: string) => ({
                  src: `data:${element.contentType};base64,${imageBuffer}`,
                }))
              ),
            }
          );

          const TurndownModule = await import('turndown');
          const TurndownService = (TurndownModule.default ?? TurndownModule) as any;
          const turndown = new TurndownService({
            headingStyle: 'atx',
            codeBlockStyle: 'fenced',
            bulletListMarker: '-',
            emDelimiter: '*',
          });
          addGfmTableRule(turndown);

          markdownOutput = turndown.turndown(htmlContent ?? '');
          engineUsed = 'browser-mammoth';
        } catch {
          // Fall back to server conversion below
          markdownOutput = '';
        }
      }

      // 2. If legacy .doc or client extraction yielded empty/failed, fallback to server
      if (isLegacyDoc || !markdownOutput) {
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
          res = await fetch(apiUrl('/api/convert/word-to-markdown'), {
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
            res = await fetch(apiUrl('/api/tools/word-to-markdown'), {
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
              ? 'Échec de la conversion du document Word en Markdown.'
              : 'Failed to convert Word document to Markdown.';
          }
          throw new Error(errorMsg);
        }

        markdownOutput = await res.text();
        engineUsed = 'server-libreoffice';
      }

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr ? 'Finalisation du fichier Markdown...' : 'Finalizing Markdown document...',
      });

      const cleanMd = markdownOutput.replace(/^\ufeff/, '');
      const blob = new Blob([cleanMd], { type: 'text/markdown;charset=utf-8' });
      const filename = buildMarkdownFilename(file.name);
      const stats = computeClientStats(cleanMd);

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
        mimeType: 'text/markdown; charset=utf-8',
        metadata: {
          markdown: cleanMd,
          originalSize: file.size,
          resultSize: blob.size,
          engine: engineUsed,
          stats,
        },
      };
    },
  };
}
