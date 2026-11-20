import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertEpubToWord,
  buildWordFilename,
  validateEpubFile,
  type EpubToWordOptions,
} from '@/lib/epub-to-word-logic';

export interface EpubToWordExecuteOptions extends ToolExecuteOptions, EpubToWordOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface EpubToWordMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createEpubToWordEngine(
  defaultOptions?: Partial<EpubToWordExecuteOptions>
): ToolEngineContract<File, EpubToWordExecuteOptions, Blob> {
  return {
    id: 'epub-to-word',
    name: 'EPUB to Word',

    async execute(
      file: File,
      options?: EpubToWordExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validateEpubFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid EPUB file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse du livre numérique EPUB...'
          : 'Reading and parsing EPUB e-book...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Extraction des chapitres et compilation en document Word...'
          : 'Extracting chapters and compiling into Word document...',
      });

      const conversionResult = await convertEpubToWord(file, {
        isFr,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du livre EPUB en Word.'
          : 'Failed to convert EPUB e-book to Word.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation des styles et de la structure OpenXML...'
          : 'Finalizing styles and OpenXML structure...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document Word généré avec succès.'
          : 'Word document generated successfully.',
      });

      const filename = merged.baseName
        ? buildWordFilename(merged.baseName)
        : buildWordFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
        } satisfies EpubToWordMetadata,
      };
    },
  };
}

export const epubToWordEngine = createEpubToWordEngine();
