import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPptxToPdf,
  buildPdfFilename,
  validatePptxFile,
  type PptxToPdfOptions,
} from '@/lib/pptx-to-pdf-logic';

export interface PptxToPdfExecuteOptions extends ToolExecuteOptions, PptxToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface PptxToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createPptxToPdfEngine(
  defaultOptions?: Partial<PptxToPdfExecuteOptions>
): ToolEngineContract<File, PptxToPdfExecuteOptions, Blob> {
  return {
    id: 'pptx-to-pdf',
    name: 'PowerPoint to PDF',

    async execute(
      file: File,
      options?: PptxToPdfExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validatePptxFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid PowerPoint file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse de la présentation PowerPoint...'
          : 'Reading and analyzing PowerPoint presentation...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Rendu vectoriel et conversion des diapositives en PDF...'
          : 'Vector rendering and converting slides to PDF...',
      });

      const conversionResult = await convertPptxToPdf(
        file,
        { isFr },
        isFr,
        signal
      );

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation des diapositives et compression du document...'
          : 'Finalizing slides and document compression...',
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
        } satisfies PptxToPdfMetadata,
      };
    },
  };
}

export const pptxToPdfEngine = createPptxToPdfEngine();
