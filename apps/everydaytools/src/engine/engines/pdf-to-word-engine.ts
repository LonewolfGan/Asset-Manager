import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPdfToWord,
  buildDocxFilename,
  validatePdfFile,
  type PdfToWordExecuteOptions,
} from '@/lib/pdf-to-word-logic';

export interface PdfToWordExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToWordExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToWordMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  pageCount?: number;
}

export function createPdfToWordEngine(
  defaultOptions?: Partial<PdfToWordExecuteEngineOptions>
): ToolEngineContract<File, PdfToWordExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-word',
    name: 'PDF to Word Engine',

    async execute(
      file: File,
      options?: PdfToWordExecuteEngineOptions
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
          ? 'Reconstruction sémantique du texte, styles et tableaux...'
          : 'Reconstructing text, styles, and tables in Word format...',
      });

      const conversionResult = await convertPdfToWord(
        file,
        { isFr },
        isFr,
        signal
      );

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation du document OpenXML (.docx)...'
          : 'Finalizing OpenXML document (.docx)...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document Word généré avec succès.'
          : 'Word document generated successfully.',
      });

      const filename = merged.baseName
        ? merged.baseName
        : conversionResult.filename || buildDocxFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        originalSize: conversionResult.sizeBefore,
        resultSize: conversionResult.sizeAfter,
        mimeType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        metadata: {
          originalSize: conversionResult.sizeBefore,
          resultSize: conversionResult.sizeAfter,
          pageCount: conversionResult.pageCount,
        } as PdfToWordMetadata,
      };
    },
  };
}

export const pdfToWordEngine = createPdfToWordEngine();
