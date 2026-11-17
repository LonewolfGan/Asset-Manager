import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertExcelToCsv,
  parseWorkbookSheets,
  type ExcelToCsvResult,
} from '@/lib/excel-to-csv-logic';

export interface ExcelToCsvExecuteOptions extends ToolExecuteOptions {
  sheet?: string;
  delimiter?: string;
  isFr?: boolean;
}

export interface ExcelToCsvMetadata extends Record<string, unknown> {
  textOutput: string;
  sheetNames: string[];
  selectedSheet: string;
  delimiter: string;
  rowsCount: number;
  originalSize: number;
  resultSize: number;
  engine: 'browser-sheetjs';
}

export function createExcelToCsvEngine(
  defaultOptions?: Partial<ExcelToCsvExecuteOptions>
): ToolEngineContract<File, ExcelToCsvExecuteOptions, Blob> {
  return {
    id: 'excel-to-csv',
    name: 'Excel to CSV',

    async execute(
      file: File,
      options?: ExcelToCsvExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const delimiter = merged.delimiter || ',';

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture du classeur Excel...'
          : 'Reading Excel workbook...',
      });

      const fileData = await file.arrayBuffer();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Formatage des données délimitées en cours...'
          : 'Formatting delimited data...',
      });

      const res: ExcelToCsvResult = await convertExcelToCsv({
        file,
        fileData,
        selectedSheet: merged.sheet,
        delimiter,
        isFr,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'CSV généré avec succès' : 'CSV generated successfully',
      });

      const lines = res.textOutput ? res.textOutput.replace(/^\ufeff/, '').trim().split('\n') : [];
      const rowsCount = lines.filter((l) => l.trim().length > 0).length;

      const metadata: ExcelToCsvMetadata = {
        textOutput: res.textOutput,
        sheetNames: res.sheetNames || [],
        selectedSheet: res.selectedSheet || '',
        delimiter,
        rowsCount,
        originalSize: file.size,
        resultSize: res.blob.size,
        engine: 'browser-sheetjs',
      };

      return {
        data: res.blob,
        filename: res.filename,
        metadata,
      };
    },
  };
}

export const excelToCsvEngine = createExcelToCsvEngine();
