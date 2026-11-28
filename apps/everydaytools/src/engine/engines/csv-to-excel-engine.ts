import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertCsvToExcel,
  readEncodedText,
  buildExcelFilename,
  computeCsvStats,
  type CsvStats,
} from '@/lib/csv-to-excel-logic';

export interface CsvToExcelExecuteOptions extends ToolExecuteOptions {
  delimiter?: string;
  encoding?: string;
  isFr?: boolean;
  autoFitColumns?: boolean;
}

export interface CsvToExcelMetadata extends Record<string, unknown> {
  filename: string;
  delimiter: string;
  encoding: string;
  stats: CsvStats;
  originalSize: number;
  resultSize: number;
  engine: 'browser-sheetjs';
}

export function createCsvToExcelEngine(
  defaultOptions?: Partial<CsvToExcelExecuteOptions>
): ToolEngineContract<File, CsvToExcelExecuteOptions, Blob> {
  return {
    id: 'csv-to-excel',
    name: 'CSV to Excel',

    async execute(
      file: File,
      options?: CsvToExcelExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const delimiter = merged.delimiter || ',';
      const encoding = merged.encoding || 'utf-8';
      const autoFit = merged.autoFitColumns ?? true;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et décodage du fichier CSV...'
          : 'Reading and decoding CSV file...',
      });

      const csvText = await readEncodedText(file, encoding);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Génération du classeur Excel (.xlsx)...'
          : 'Generating Excel workbook (.xlsx)...',
      });

      const blob = await convertCsvToExcel(csvText, isFr, delimiter, autoFit);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Classeur Excel généré avec succès'
          : 'Excel workbook generated successfully',
      });

      const filename = buildExcelFilename('upload', file, isFr);
      const stats = computeCsvStats(csvText, delimiter);

      const metadata: CsvToExcelMetadata = {
        filename,
        delimiter,
        encoding,
        stats,
        originalSize: file.size,
        resultSize: blob.size,
        engine: 'browser-sheetjs',
      };

      return {
        data: blob,
        filename,
        metadata,
      };
    },
  };
}

export const csvToExcelEngine = createCsvToExcelEngine();
