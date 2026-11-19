import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertRtfToPdf,
  buildPdfFilename,
  validateRtfFile,
  type RtfToPdfOptions,
} from '@/lib/rtf-to-pdf-logic';

export interface RtfToPdfExecuteOptions extends ToolExecuteOptions, RtfToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface RtfToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: RtfToPdfOptions;
}

export function createRtfToPdfEngine(
  defaultOptions?: Partial<RtfToPdfExecuteOptions>
): ToolEngineContract<File, RtfToPdfExecuteOptions, Blob> {
  return {
    id: 'rtf-to-pdf',
    name: 'RTF to PDF',

    async execute(
      file: File,
      options?: RtfToPdfExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validateRtfFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid RTF file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et vérification du document RTF...'
          : 'Reading and validating RTF document...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Conversion haute fidélité en cours...'
          : 'High-fidelity conversion in progress...',
      });

      const conversionResult = await convertRtfToPdf(file, {
        isFr,
        pdfa: merged.pdfa === true,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du document RTF en PDF.'
          : 'Failed to convert RTF document to PDF.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'linearizing',
        message: isFr
          ? 'Optimisation et linéarisation Fast Web View...'
          : 'Optimizing and linearizing for Fast Web View...',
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
          options: {
            pdfa: merged.pdfa === true,
          },
        } satisfies RtfToPdfMetadata,
      };
    },
  };
}

export const rtfToPdfEngine = createRtfToPdfEngine();
