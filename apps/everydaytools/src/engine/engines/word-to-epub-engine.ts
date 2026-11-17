import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { buildEpubFilename, type WordToEpubResult } from '@/lib/word-to-epub-logic';
import mammoth from 'mammoth';

export interface WordToEpubExecuteOptions extends ToolExecuteOptions {
  title?: string;
  author?: string;
  isFr?: boolean;
}

export interface WordToEpubStats {
  words: number;
  characters: number;
  lines: number;
}

export interface WordToEpubMetadata extends Record<string, unknown> {
  title: string;
  author: string;
  textOutput: string;
  originalSize: number;
  resultSize: number;
  engine: 'browser-mammoth' | 'server-libreoffice';
  stats: WordToEpubStats;
}

function computeClientStats(text: string): WordToEpubStats {
  const clean = text.trim();
  const words = clean.length > 0 ? clean.split(/\s+/).length : 0;
  const lines = clean.length > 0 ? clean.split('\n').filter((l) => l.trim().length > 0).length : 0;
  return { words, characters: text.length, lines };
}

export function createWordToEpubEngine(
  defaultOptions?: Partial<WordToEpubExecuteOptions>
): ToolEngineContract<File, WordToEpubExecuteOptions, Blob> {
  return {
    id: 'word-to-epub',
    name: 'Word to EPUB',

    async execute(
      file: File,
      options?: WordToEpubExecuteOptions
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
        message: isFr ? 'Lecture du manuscrit Word...' : 'Reading Word manuscript...',
      });

      const isLegacyDoc = /\.doc$/i.test(file.name);
      let epubBlob: Blob | null = null;
      let rawText = '';
      let usedEngine: 'browser-mammoth' | 'server-libreoffice' = 'browser-mammoth';

      const baseName = file.name.replace(/\.(docx?|doc)$/i, '').trim() || 'document';
      const bookTitle = merged.title || baseName;
      const bookAuthor = merged.author || 'EverydayTools';

      if (!isLegacyDoc) {
        try {
          onProgress?.({
            percent: 45,
            stage: 'parsing',
            message: isFr ? 'Extraction sémantique du texte...' : 'Extracting semantic text...',
          });

          const arrayBuffer = await file.arrayBuffer();
          const [htmlResult, textResult] = await Promise.all([
            mammoth.convertToHtml({ arrayBuffer }),
            mammoth.extractRawText({ arrayBuffer }),
          ]);

          rawText = textResult.value || '';
          const htmlBody =
            htmlResult.value ||
            (isFr
              ? '<p>Aucun contenu textuel trouvé dans ce document Word.</p>'
              : '<p>No textual content found in this Word document.</p>');

          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          onProgress?.({
            percent: 75,
            stage: 'packaging',
            message: isFr ? 'Compilation du livre numérique EPUB...' : 'Compiling EPUB e-book...',
          });

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const epubModule = (await import('epub-gen-memory')) as any;
          const epubGen = epubModule.default?.default || epubModule.default || epubModule;
          const chapters = [{ title: bookTitle, content: htmlBody }];

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let epubBuffer: any;
          if (typeof epubGen === 'function') {
            epubBuffer = await epubGen(
              {
                title: bookTitle,
                author: bookAuthor,
              },
              chapters
            );
          } else {
            const EPubClass = epubModule.EPub || epubModule.default?.EPub;
            const epubInstance = new EPubClass(
              {
                title: bookTitle,
                author: bookAuthor,
              },
              chapters
            );
            epubBuffer = await epubInstance.genEpub();
          }

          epubBlob = new Blob([epubBuffer], { type: 'application/epub+zip' });
        } catch {
          // Fall back to backend if client compilation fails
          epubBlob = null;
        }
      }

      if (!epubBlob) {
        usedEngine = 'server-libreoffice';
        onProgress?.({
          percent: 50,
          stage: 'server-conversion',
          message: isFr ? 'Conversion serveur sous ProcessPool...' : 'Server conversion under ProcessPool...',
        });

        const formData = new FormData();
        formData.append('file', file);
        if (merged.title) formData.append('title', merged.title);
        if (merged.author) formData.append('author', merged.author);

        const response = await fetch(apiUrl('/tools/word-to-epub'), {
          method: 'POST',
          body: formData,
          signal,
          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(
            isFr
              ? `Échec de conversion serveur (${response.status})`
              : `Server conversion failed (${response.status})`
          );
        }

        const json = await response.json();
        const binaryStr = atob(json.epubBase64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        epubBlob = new Blob([bytes], { type: 'application/epub+zip' });
        rawText = json.title || '';
      }

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Livre EPUB compilé avec succès' : 'EPUB compiled successfully',
      });

      const outFilename = buildEpubFilename(file.name);
      const stats = computeClientStats(rawText);

      const metadata: WordToEpubMetadata = {
        title: bookTitle,
        author: bookAuthor,
        textOutput: rawText,
        originalSize: file.size,
        resultSize: epubBlob.size,
        engine: usedEngine,
        stats,
      };

      return {
        data: epubBlob,
        filename: outFilename,
        metadata,
      };
    },
  };
}

export const wordToEpubEngine = createWordToEpubEngine();
