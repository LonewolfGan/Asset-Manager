import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import {
  convertPdfToText,
  buildTextFilename,
  validatePdfFile,
  TEXT_MIME_TYPE,
  type PdfToTextExecuteOptions,
} from '@/lib/pdf-to-text-logic';

export interface PdfToTextExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToTextExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToTextMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  pageCount?: number;
}

export function createPdfToTextEngine(
  defaultOptions?: Partial<PdfToTextExecuteEngineOptions>
): ToolEngineContract<File, PdfToTextExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-text',
    name: 'PDF to Text Engine',

    async execute(
      file: File,
      options?: PdfToTextExecuteEngineOptions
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
        throw new Error(validation.error ?? 'Invalid PDF file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse sémantique du document PDF...'
          : 'Reading and analyzing PDF document semantics...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Extraction du texte brut et détection de mise en page...'
          : 'Extracting plain text and analyzing layout reading order...',
      });

      const conversionResult = await convertPdfToText(file, {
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
          ? 'Normalisation typographique Unicode NFKC...'
          : 'Applying Unicode NFKC typographic normalization...',
      });

      const finalFilename = merged.baseName
        ? `${merged.baseName}.txt`
        : buildTextFilename(conversionResult.filename);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Extraction terminée avec succès !' : 'Text extraction completed successfully!',
      });

      return {
        data: conversionResult.blob,
        filename: finalFilename,
        originalSize: conversionResult.sizeBefore,
        resultSize: conversionResult.sizeAfter,
        mimeType: TEXT_MIME_TYPE,
        metadata: {
          originalSize: conversionResult.sizeBefore,
          resultSize: conversionResult.sizeAfter,
          pageCount: conversionResult.metadata?.pageCount,
        },
      };
    },
  };
}

export const pdfToTextEngine = createPdfToTextEngine();
