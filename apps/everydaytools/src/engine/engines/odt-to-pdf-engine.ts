import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertOdtToPdf,
  buildPdfFilename,
  validateOdtFile,
  type OdtToPdfOptions,
} from '@/lib/odt-to-pdf-logic';

export interface OdtToPdfExecuteOptions extends ToolExecuteOptions, OdtToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface OdtToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: OdtToPdfOptions;
}

export function createOdtToPdfEngine(
  defaultOptions?: Partial<OdtToPdfExecuteOptions>
): ToolEngineContract<File, OdtToPdfExecuteOptions, Blob> {
  return {
    id: 'odt-to-pdf',
    name: 'ODT to PDF',

    async execute(
      file: File,
      options?: OdtToPdfExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validateOdtFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid ODT file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et vérification du document ODT...'
          : 'Reading and validating ODT document...',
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

      const conversionResult = await convertOdtToPdf(file, {
        isFr,
        pdfa: merged.pdfa === true,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du document ODT en PDF.'
          : 'Failed to convert ODT document to PDF.',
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
        ? `${merged.baseName.replace(/\.[a-zA-Z0-9]+$/i, '')}.pdf`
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
        } satisfies OdtToPdfMetadata,
      };
    },
  };
}

export const odtToPdfEngine = createOdtToPdfEngine();
