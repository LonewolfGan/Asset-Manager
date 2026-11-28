import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import {
  convertPdfToMarkdown,
  buildMarkdownFilename,
  validatePdfFile,
  MARKDOWN_MIME_TYPE,
  type PdfToMarkdownExecuteOptions,
} from '@/lib/pdf-to-markdown-logic';

export interface PdfToMarkdownExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToMarkdownExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToMarkdownMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  pageCount?: number;
}

export function createPdfToMarkdownEngine(
  defaultOptions?: Partial<PdfToMarkdownExecuteEngineOptions>
): ToolEngineContract<File, PdfToMarkdownExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-markdown',
    name: 'PDF to Markdown Engine',

    async execute(
      file: File,
      options?: PdfToMarkdownExecuteEngineOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validatePdfFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error ?? validation.errorDesc ?? 'Invalid PDF file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse structurelle du document PDF...'
          : 'Reading and analyzing PDF structural layout...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Extraction des tableaux, titres et listes Markdown...'
          : 'Extracting Markdown tables, headings and lists...',
      });

      const conversionResult = await convertPdfToMarkdown(file, {
        isFr,
        signal,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'packaging',
        message: isFr
          ? 'Normalisation CommonMark et encodage UTF-8...'
          : 'Applying CommonMark normalization and UTF-8 encoding...',
      });

      const finalFilename = merged.baseName
        ? `${merged.baseName}.md`
        : buildMarkdownFilename(conversionResult.filename);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Conversion terminée avec succès !' : 'Conversion completed successfully!',
      });

      return {
        data: conversionResult.blob,
        filename: finalFilename,
        originalSize: conversionResult.sizeBefore,
        resultSize: conversionResult.sizeAfter,
        mimeType: MARKDOWN_MIME_TYPE,
        metadata: {
          originalSize: conversionResult.sizeBefore,
          resultSize: conversionResult.sizeAfter,
          pageCount: conversionResult.metadata?.pageCount,
        },
      };
    },
  };
}

export const pdfToMarkdownEngine = createPdfToMarkdownEngine();
