import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPdfToRtf,
  buildRtfFilename,
  validatePdfFile,
  type PdfToRtfOptions,
} from '@/lib/pdf-to-rtf-logic';

export interface PdfToRtfExecuteOptions extends ToolExecuteOptions, PdfToRtfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToRtfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createPdfToRtfEngine(
  defaultOptions?: Partial<PdfToRtfExecuteOptions>
): ToolEngineContract<File, PdfToRtfExecuteOptions, Blob> {
  return {
    id: 'pdf-to-rtf',
    name: 'PDF to RTF',

    async execute(
      file: File,
      options?: PdfToRtfExecuteOptions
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
          ? 'Lecture et vérification du document PDF...'
          : 'Reading and validating PDF document...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Conversion haute fidélité en document RTF...'
          : 'High-fidelity conversion to RTF document...',
      });

      const conversionResult = await convertPdfToRtf(file, {
        isFr,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du document PDF en RTF.'
          : 'Failed to convert PDF document to RTF.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation du balisage Rich Text Format...'
          : 'Finalizing Rich Text Format markup...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document RTF généré avec succès.'
          : 'RTF document generated successfully.',
      });

      const filename = merged.baseName
        ? buildRtfFilename(merged.baseName)
        : buildRtfFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType: 'application/rtf',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
        } satisfies PdfToRtfMetadata,
      };
    },
  };
}

export const pdfToRtfEngine = createPdfToRtfEngine();
