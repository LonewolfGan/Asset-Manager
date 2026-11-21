import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import {
  convertPdfToExcel,
  buildXlsxFilename,
  validatePdfFile,
  type PdfToExcelExecuteOptions,
} from '@/lib/pdf-to-excel-logic';

export interface PdfToExcelExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PdfToExcelExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfToExcelMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  pageCount?: number;
  tableCount?: number;
}

export function createPdfToExcelEngine(
  defaultOptions?: Partial<PdfToExcelExecuteEngineOptions>
): ToolEngineContract<File, PdfToExcelExecuteEngineOptions, Blob> {
  return {
    id: 'pdf-to-excel',
    name: 'PDF to Excel Engine',

    async execute(
      file: File,
      options?: PdfToExcelExecuteEngineOptions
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
          ? 'Extraction géométrique et typage intelligent des tableaux...'
          : 'Extracting tables and inferring cell types...',
      });

      const conversionResult = await convertPdfToExcel(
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
          ? 'Génération du classeur Excel et mise en page des feuilles...'
          : 'Packaging Excel workbook and formatting worksheets...',
      });

      const finalFilename = merged.baseName
        ? `${merged.baseName}.xlsx`
        : buildXlsxFilename(conversionResult.filename);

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
          tableCount: conversionResult.metadata.tableCount,
        },
      };
    },
  };
}

export const pdfToExcelEngine = createPdfToExcelEngine();
