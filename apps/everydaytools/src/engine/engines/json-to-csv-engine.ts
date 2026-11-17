import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertJsonToCsv,
  readEncodedText,
  resolveConvertedFilename,
  computeCsvStats,
  type CsvStats,
  type JsonToCsvOptions,
} from '@/lib/csv-json-conversion-logic';

export interface JsonToCsvExecuteOptions extends ToolExecuteOptions, JsonToCsvOptions {
  encoding?: string;
  isFr?: boolean;
}

export interface JsonToCsvMetadata extends Record<string, unknown> {
  filename: string;
  delimiter?: string;
  flattenNested: boolean;
  excelBom: boolean;
  stats: CsvStats;
  originalSize: number;
  resultSize: number;
  textOutput: string;
  engine: 'browser-papaparse';
}

export function createJsonToCsvEngine(
  defaultOptions?: Partial<JsonToCsvExecuteOptions>
): ToolEngineContract<File, JsonToCsvExecuteOptions, Blob> {
  return {
    id: 'json-to-csv',
    name: 'JSON to CSV',

    async execute(
      file: File,
      options?: JsonToCsvExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const delimiter = merged.delimiter || ',';
      const encoding = merged.encoding || 'utf-8';
      const flattenNested = merged.flattenNested ?? false;
      const excelBom = merged.excelBom ?? false;
      const quotes = merged.quotes ?? false;
      const header = merged.header ?? true;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 15,
        stage: 'reading',
        message: isFr ? 'Lecture du fichier...' : 'Reading file...',
      });

      // Read text using chosen encoding
      const jsonText = await readEncodedText(file, encoding);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 45,
        stage: 'structuring',
        message: isFr ? 'Structuration tabulaire...' : 'Structuring tabular data...',
      });

      // Convert JSON to structured CSV string
      const csvText = convertJsonToCsv(jsonText, isFr, {
        delimiter,
        flattenNested,
        excelBom,
        quotes,
        header,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 80,
        stage: 'generating',
        message: isFr ? 'Génération du fichier CSV...' : 'Generating CSV file...',
      });

      const stats = computeCsvStats(csvText, delimiter);
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
      const filename = resolveConvertedFilename('upload', file, 'json-to-csv', isFr);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Terminé' : 'Complete',
      });

      const metadata: JsonToCsvMetadata = {
        filename,
        delimiter,
        flattenNested,
        excelBom,
        stats,
        originalSize: file.size,
        resultSize: blob.size,
        textOutput: csvText,
        engine: 'browser-papaparse',
      };

      return {
        data: blob,
        filename,
        metadata,
      };
    },
  };
}
