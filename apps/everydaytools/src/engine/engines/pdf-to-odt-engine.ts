import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPdfToOdt,
  buildOdtFilename,
  validatePdfFile,
  type PdfToOdtOptions,
} from '@/lib/pdf-to-odt-logic';

export interface PdfToOdtExecuteOptions extends ToolExecuteOptions, PdfToOdtOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToOdtMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createPdfToOdtEngine(
  defaultOptions?: Partial<PdfToOdtExecuteOptions>
): ToolEngineContract<File, PdfToOdtExecuteOptions, Blob> {
  return {
    id: 'pdf-to-odt',
    name: 'PDF to ODT',

    async execute(
      file: File,
      options?: PdfToOdtExecuteOptions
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
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Conversion haute fidélité en cours...'
          : 'High-fidelity conversion in progress...',
      });

      const conversionResult = await convertPdfToOdt(file, {
        isFr,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du document PDF en ODT.'
          : 'Failed to convert PDF document to ODT.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'structuring',
        message: isFr
          ? 'Reconstitution sémantique et packaging OpenDocument...'
          : 'Reconstructing layout and packaging OpenDocument...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document ODT généré avec succès.'
          : 'ODT document generated successfully.',
      });

      const filename = merged.baseName
        ? `${merged.baseName.replace(/\.[a-zA-Z0-9]+$/i, '')}.odt`
        : buildOdtFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType: 'application/vnd.oasis.opendocument.text',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
        } satisfies PdfToOdtMetadata,
      };
    },
  };
}

export const pdfToOdtEngine = createPdfToOdtEngine();
