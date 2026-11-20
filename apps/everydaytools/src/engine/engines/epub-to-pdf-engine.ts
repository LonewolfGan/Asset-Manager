import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertEpubToPdf,
  buildPdfFilename,
  validateEpubFile,
  type EpubToPdfOptions,
} from '@/lib/epub-to-pdf-logic';

export interface EpubToPdfExecuteOptions extends ToolExecuteOptions, EpubToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface EpubToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createEpubToPdfEngine(
  defaultOptions?: Partial<EpubToPdfExecuteOptions>
): ToolEngineContract<File, EpubToPdfExecuteOptions, Blob> {
  return {
    id: 'epub-to-pdf',
    name: 'EPUB to PDF',

    async execute(
      file: File,
      options?: EpubToPdfExecuteOptions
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
          ? 'Lecture et déballage du livre numérique EPUB...'
          : 'Reading and unpacking EPUB e-book container...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Génération vectorielle et refusion typographique du PDF...'
          : 'Generating vector PDF and typographic reflow...',
      });

      const conversionResult = await convertEpubToPdf(file, {
        isFr,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du livre EPUB en PDF.'
          : 'Failed to convert EPUB e-book to PDF.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation des métadonnées et compression du document...'
          : 'Finalizing metadata and document compression...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document PDF généré avec succès.'
          : 'PDF document generated successfully.',
      });

      const filename = merged.baseName
        ? buildPdfFilename(merged.baseName)
        : buildPdfFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType: 'application/pdf',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
        } satisfies EpubToPdfMetadata,
      };
    },
  };
}

export const epubToPdfEngine = createEpubToPdfEngine();
