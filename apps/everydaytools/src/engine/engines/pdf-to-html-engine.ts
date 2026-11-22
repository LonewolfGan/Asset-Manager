import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import {
  convertPdfToHtml,
  buildHtmlFilename,
  validatePdfFile,
  type PdfToHtmlExecuteOptions,
} from '@/lib/pdf-to-html-logic';

export interface PdfToHtmlExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToHtmlExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToHtmlMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  pageCount?: number;
}

export function createPdfToHtmlEngine(
  defaultOptions?: Partial<PdfToHtmlExecuteEngineOptions>
): ToolEngineContract<File, PdfToHtmlExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-html',
    name: 'PDF to HTML5 Engine',

    async execute(
      file: File,
      options?: PdfToHtmlExecuteEngineOptions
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
        throw new Error(validation.errorDesc ?? 'Invalid PDF file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse du document PDF...'
          : 'Reading and analyzing PDF document...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Extraction vectorielle SVG et styles responsive HTML5...'
          : 'Extracting SVG vectors and responsive HTML5 styles...',
      });

      const conversionResult = await convertPdfToHtml(
        file,
        {
          isFr,
          signal,
          onProgress,
        }
      );

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'packaging',
        message: isFr
          ? 'Génération de la page HTML5 autonome...'
          : 'Packaging self-contained HTML5 webpage...',
      });

      const finalFilename = merged.baseName
        ? `${merged.baseName}.html`
        : buildHtmlFilename(conversionResult.filename);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Conversion terminée avec succès !' : 'Conversion completed successfully!',
      });

      return {
        data: conversionResult.data,
        filename: finalFilename,
        originalSize: conversionResult.originalSize,
        resultSize: conversionResult.resultSize,
        mimeType: conversionResult.mimeType,
        metadata: {
          originalSize: conversionResult.originalSize,
          resultSize: conversionResult.resultSize,
          pageCount: conversionResult.metadata.pageCount,
        },
      };
    },
  };
}

export const pdfToHtmlEngine = createPdfToHtmlEngine();
