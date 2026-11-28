import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertCsvToJson,
  readEncodedText,
  resolveConvertedFilename,
  computeJsonStats,
  type JsonStats,
  type CsvToJsonOptions,
} from '@/lib/csv-json-conversion-logic';

export interface CsvToJsonExecuteOptions extends ToolExecuteOptions, CsvToJsonOptions {
  encoding?: string;
  isFr?: boolean;
  indentation?: number;
}

export interface CsvToJsonMetadata extends Record<string, unknown> {
  filename: string;
  delimiter?: string;
  outputFormat: 'array-of-objects' | '2d-array';
  indent: number;
  stats: JsonStats;
  originalSize: number;
  resultSize: number;
  textOutput: string;
  engine: 'browser-papaparse';
}

export function createCsvToJsonEngine(
  defaultOptions?: Partial<CsvToJsonExecuteOptions>
): ToolEngineContract<File, CsvToJsonExecuteOptions, Blob> {
  return {
    id: 'csv-to-json',
    name: 'CSV to JSON',

    async execute(
      file: File,
      options?: CsvToJsonExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const delimiter = merged.delimiter;
      const encoding = merged.encoding || 'utf-8';
      const outputFormat = merged.outputFormat || 'array-of-objects';
      const indent =
        merged.indentation !== undefined
          ? merged.indentation
          : merged.indent !== undefined
          ? merged.indent
          : 2;
      const dynamicTyping = merged.dynamicTyping ?? true;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 15,
        stage: 'reading',
        message: isFr ? 'Lecture du fichier...' : 'Reading file...',
      });

      // Read text using chosen encoding
      const csvText = await readEncodedText(file, encoding);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 45,
        stage: 'structuring',
        message: isFr ? 'Structuration JSON...' : 'Structuring JSON...',
      });

      // Convert CSV to structured JSON string
      const jsonText = convertCsvToJson(csvText, isFr, {
        delimiter,
        outputFormat,
        indent,
        dynamicTyping,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 80,
        stage: 'generating',
        message: isFr ? 'Génération du fichier...' : 'Generating file...',
      });

      const stats = computeJsonStats(jsonText);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const filename = resolveConvertedFilename('upload', file, 'csv-to-json', isFr);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Terminé' : 'Complete',
      });

      const metadata: CsvToJsonMetadata = {
        filename,
        delimiter,
        outputFormat,
        indent,
        stats,
        originalSize: file.size,
        resultSize: blob.size,
        textOutput: jsonText,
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
