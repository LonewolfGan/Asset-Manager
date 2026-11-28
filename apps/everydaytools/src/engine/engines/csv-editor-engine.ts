import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  createBlankTable,
  createSampleTable,
  parseCsvString,
  parseExcelArrayBuffer,
  generateCsvBlob,
  generateExcelBlob,
} from '@/lib/csv-editor-logic';

export interface CsvEditorEngineInput {
  content?: string;
  buffer?: ArrayBuffer | Uint8Array;
  filename?: string;
  delimiter?: string;
  mode?: 'blank' | 'sample' | 'parse';
  headers?: string[];
  rows?: string[][];
  exportFormat?: 'csv' | 'xlsx';
}

export interface CsvEditorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
  delimiter?: string;
  exportFormat?: 'csv' | 'xlsx';
}

export interface CsvEditorResultData {
  headers: string[];
  rows: string[][];
  documentName: string;
  rowCount: number;
  columnCount: number;
  format: 'csv' | 'xlsx' | 'tsv' | 'blank' | 'sample';
  blob?: Blob;
}

export class CsvEditorEngine
  implements
    ToolEngineContract<
      CsvEditorEngineInput,
      CsvEditorExecuteOptions,
      CsvEditorResultData
    >
{
  readonly id = 'csv-editor';
  readonly name = 'Universal Tabular Spreadsheet & CSV Editor Engine';
  readonly description =
    'Browser-native tabular manipulation engine supporting spreadsheet creation, bidirectional parsing (CSV/TSV/Excel), row/column operations, and structured exports';

  exportBlob(
    headers: string[],
    rows: string[][],
    format: 'csv' | 'xlsx' = 'csv',
    delimiter: string = ','
  ): Blob {
    if (format === 'xlsx') {
      return generateExcelBlob(headers, rows);
    }
    return generateCsvBlob(headers, rows, delimiter);
  }

  executeSync(
    input: CsvEditorEngineInput = {},
    options: CsvEditorExecuteOptions = {}
  ): CsvEditorResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const isFr = Boolean(options.isFr);
    const rawFilename = input.filename ?? (isFr ? 'donnees.csv' : 'data.csv');
    const baseName =
      rawFilename.replace(/\.[^/.]+$/, '') || (isFr ? 'donnees' : 'data');

    // 1. Blank mode
    if (input.mode === 'blank') {
      const blank = createBlankTable(isFr);
      return {
        headers: blank.headers,
        rows: blank.rows,
        documentName: blank.documentName,
        rowCount: blank.rows.length,
        columnCount: blank.headers.length,
        format: 'blank',
      };
    }

    // 2. Sample mode
    if (input.mode === 'sample') {
      const sample = createSampleTable(isFr);
      return {
        headers: sample.headers,
        rows: sample.rows,
        documentName: sample.documentName,
        rowCount: sample.rows.length,
        columnCount: sample.headers.length,
        format: 'sample',
      };
    }

    // 3. Explicit headers & rows passthrough
    if (input.headers && input.rows) {
      return {
        headers: input.headers,
        rows: input.rows,
        documentName: baseName,
        rowCount: input.rows.length,
        columnCount: input.headers.length,
        format: input.exportFormat === 'xlsx' ? 'xlsx' : 'csv',
      };
    }

    // 4. Excel ArrayBuffer input
    if (input.buffer) {
      const buffer =
        input.buffer instanceof ArrayBuffer
          ? input.buffer
          : input.buffer.buffer.slice(
              input.buffer.byteOffset,
              input.buffer.byteOffset + input.buffer.byteLength
            );
      const { headers, rows } = parseExcelArrayBuffer(buffer as ArrayBuffer, isFr);
      return {
        headers,
        rows,
        documentName: baseName,
        rowCount: rows.length,
        columnCount: headers.length,
        format: 'xlsx',
      };
    }

    // 5. CSV / TSV text content
    const content = input.content ?? '';
    const trimmed = content.trim();
    if (!trimmed) {
      throw new Error(isFr ? 'Le texte est vide.' : 'The text is empty.');
    }

    const { headers, rows } = parseCsvString(trimmed);
    const isTsv = rawFilename.toLowerCase().endsWith('.tsv');
    return {
      headers,
      rows,
      documentName: baseName,
      rowCount: rows.length,
      columnCount: headers.length,
      format: isTsv ? 'tsv' : 'csv',
    };
  }

  async execute(
    input: CsvEditorEngineInput = {},
    options: CsvEditorExecuteOptions = {}
  ): Promise<ToolResult<CsvEditorResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 60, stage: 'processing' });

    const format = input.exportFormat ?? options.exportFormat ?? 'csv';
    const delimiter = input.delimiter ?? options.delimiter ?? ',';
    const blob = this.exportBlob(data.headers, data.rows, format, delimiter);

    options.onProgress?.({ percent: 100, stage: 'complete' });

    const ext = format === 'xlsx' ? 'xlsx' : 'csv';
    const mimeType =
      format === 'xlsx'
        ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : 'text/csv;charset=utf-8';

    return {
      data: { ...data, blob },
      filename: `${data.documentName}.${ext}`,
      mimeType,
      resultSize: blob.size,
    };
  }
}

export const csvEditorEngine = new CsvEditorEngine();
