import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import { detectDelimiter } from '@/lib/csv-data-logic';
import { formatTabularFileSize } from '@/lib/csv-viewer-samples';

export interface CsvViewerEngineInput {
  content?: string;
  buffer?: ArrayBuffer | Uint8Array;
  filename?: string;
  delimiter?: string;
}

export interface CsvViewerExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface CsvViewerResultData {
  headers: string[];
  rows: string[][];
  documentName: string;
  detectedDelimiter: string;
  isExcel: boolean;
  rowCount: number;
  columnCount: number;
  fileSizeBytes: number;
  fileSizeFormatted: string;
}

export class CsvViewerEngine
  implements
    ToolEngineContract<
      CsvViewerEngineInput,
      CsvViewerExecuteOptions,
      CsvViewerResultData
    >
{
  readonly id = 'csv-viewer';
  readonly name = 'Universal Tabular CSV & Spreadsheet Viewer Engine';
  readonly description =
    'Browser-native high-performance tabular parser and processor for CSV, TSV, and Excel spreadsheets with auto-delimiter detection and structured metadata extraction';

  executeSync(
    input: CsvViewerEngineInput = {},
    options: CsvViewerExecuteOptions = {}
  ): CsvViewerResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const isFr = Boolean(options.isFr);
    const rawFilename = input.filename ?? (isFr ? 'donnees.csv' : 'data.csv');
    const documentName = rawFilename.replace(/\.[^/.]+$/, '') || (isFr ? 'donnees' : 'data');

    // 1. Excel binary buffer parsing
    if (input.buffer) {
      const data = new Uint8Array(input.buffer);
      const workbook = XLSX.read(data, { type: 'array' });
      if (!workbook.SheetNames.length) {
        throw new Error(isFr ? 'Classeur Excel vide.' : 'Empty Excel workbook.');
      }
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const raw = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        defval: '',
        blankrows: false,
      });

      if (!raw.length) {
        throw new Error(isFr ? 'La feuille Excel est vide.' : 'The Excel sheet is empty.');
      }

      const headers = (raw[0] as unknown[]).map((h, i) =>
        h !== undefined && h !== null && String(h).trim() !== ''
          ? String(h).trim()
          : `Col ${i + 1}`
      );

      const rows = raw.slice(1).map((r) => {
        const row: string[] = [];
        const typedRow = (r ?? []) as unknown[];
        for (let i = 0; i < headers.length; i++) {
          row.push(String(typedRow[i] ?? ''));
        }
        return row;
      });

      const fileSizeBytes = data.byteLength;
      return {
        headers,
        rows,
        documentName,
        detectedDelimiter: 'Excel (.xlsx)',
        isExcel: true,
        rowCount: rows.length,
        columnCount: headers.length,
        fileSizeBytes,
        fileSizeFormatted: formatTabularFileSize(fileSizeBytes, isFr),
      };
    }

    // 2. CSV / TSV text parsing
    const content = input.content ?? '';
    const trimmed = content.trim();
    if (!trimmed) {
      throw new Error(isFr ? 'Le texte est vide.' : 'The text is empty.');
    }

    const delim = input.delimiter ?? detectDelimiter(trimmed);
    const parsed = Papa.parse(trimmed, {
      delimiter: delim,
      skipEmptyLines: 'greedy',
    });

    if (parsed.errors && parsed.errors.length > 0 && (!parsed.data || parsed.data.length === 0)) {
      throw new Error(parsed.errors[0].message);
    }

    const raw = (parsed.data ?? []) as string[][];
    if (!raw.length) {
      throw new Error(
        isFr
          ? 'Aucune ligne lisible détectée dans ce fichier.'
          : 'No readable rows detected in this file.'
      );
    }

    const headers = raw[0].map((h, i) =>
      h && String(h).trim() ? String(h).trim() : `Col ${i + 1}`
    );

    const rows = raw.slice(1).map((r) => {
      const row: string[] = [];
      for (let i = 0; i < headers.length; i++) {
        row.push(String(r[i] ?? ''));
      }
      return row;
    });

    const fileSizeBytes = new Blob([content]).size;

    return {
      headers,
      rows,
      documentName,
      detectedDelimiter: delim,
      isExcel: false,
      rowCount: rows.length,
      columnCount: headers.length,
      fileSizeBytes,
      fileSizeFormatted: formatTabularFileSize(fileSizeBytes, isFr),
    };
  }

  async execute(
    input: CsvViewerEngineInput = {},
    options: CsvViewerExecuteOptions = {}
  ): Promise<ToolResult<CsvViewerResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    return {
      data,
      filename: `${data.documentName}.json`,
      mimeType: 'application/json',
      originalSize: data.fileSizeBytes,
      resultSize: blob.size,
    };
  }
}

export const csvViewerEngine = new CsvViewerEngine();
