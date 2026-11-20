import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPdfToPptx,
  buildPptxFilename,
  validatePdfFile,
  type PdfToPptxExecuteOptions,
} from '@/lib/pdf-to-pptx-logic';

export interface PdfToPptxExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToPptxExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToPptxMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  slideCount?: number;
}

export function createPdfToPptxEngine(
  defaultOptions?: Partial<PdfToPptxExecuteEngineOptions>
): ToolEngineContract<File, PdfToPptxExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-pptx',
    name: 'PDF to PowerPoint Engine',

    async execute(
      file: File,
      options?: PdfToPptxExecuteEngineOptions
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
          : 'Reading and analyzing PDF presentation...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Rédaction sémantique et reconstruction des diapositives...'
          : 'Redacting text and reconstructing PowerPoint slides...',
      });

      const conversionResult = await convertPdfToPptx(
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
          ? 'Finalisation de la présentation OpenXML (.pptx)...'
          : 'Finalizing OpenXML presentation (.pptx)...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Présentation PowerPoint générée avec succès.'
          : 'PowerPoint presentation generated successfully.',
      });

      const filename = merged.baseName
        ? merged.baseName
        : conversionResult.filename || buildPptxFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType:
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
          slideCount: conversionResult.slideCount,
        },
      };
    },
  };
}

export const pdfToPptxEngine = createPdfToPptxEngine();
