import type { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

export interface CsvStats {
  rows: number;
  columns: number;
  cells: number;
  characters: number;
}

export interface ConvertCsvToExcelOptions {
  filename?: string;
  sheetName?: string;
  delimiter?: string;
  autoFitColumns?: boolean;
}

export interface CsvToExcelServerResult {
  buffer: Buffer;
  filename: string;
  sheetName: string;
  stats: CsvStats;
}

export function buildExcelFilename(originalName: string): string {
  const baseTitle = originalName.replace(/\.(csv|tsv|txt)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim();
  return `${cleanTitle || 'spreadsheet'}.xlsx`;
}

export function computeCsvStats(csv: string, delimiter = ','): CsvStats {
  const clean = csv.replace(/^\ufeff/, '').trim();
  if (!clean) {
    return { rows: 0, columns: 0, cells: 0, characters: 0 };
  }

  const lines = clean.split('\n').filter((line) => line.trim().length > 0);
  const rows = lines.length;
  let maxCols = 0;
  let totalCells = 0;

  for (const line of lines) {
    const cols = line.split(delimiter).length;
    if (cols > maxCols) maxCols = cols;
    totalCells += cols;
  }

  return {
    rows,
    columns: maxCols,
    cells: totalCells,
    characters: clean.length,
  };
}

export function autoFitColumns(ws: XLSX.WorkSheet, data: any[][]): void {
  const colWidths: { wch: number }[] = [];
  for (const row of data) {
    if (!Array.isArray(row)) continue;
    row.forEach((cell, colIndex) => {
      const val = cell !== null && cell !== undefined ? String(cell) : '';
      const len = Math.max(val.length, 8);
      if (!colWidths[colIndex] || len > colWidths[colIndex].wch) {
        colWidths[colIndex] = { wch: Math.min(len + 2, 60) };
      }
    });
  }
  if (colWidths.length > 0) {
    ws['!cols'] = colWidths;
  }
}

export async function convertCsvToExcel(
  input: string | Buffer,
  options: ConvertCsvToExcelOptions = {}
): Promise<CsvToExcelServerResult> {
  const rawText = Buffer.isBuffer(input) ? input.toString('utf-8') : String(input || '');
  const cleanText = rawText.replace(/^\ufeff/, '').trim();

  if (!cleanText) {
    const error: any = new Error('Empty CSV data provided');
    error.code = 'EMPTY_CSV';
    throw error;
  }

  const delimiter = options.delimiter || ',';
  const outFilename = buildExcelFilename(options.filename || 'export.csv');
  const sheetName = options.sheetName || 'Sheet1';

  // Parse CSV via SheetJS
  const readOpts: XLSX.ParsingOptions = {
    type: 'string',
    raw: false,
  };
  if (options.delimiter) {
    readOpts.FS = options.delimiter;
  }

  const wb = XLSX.read(cleanText, readOpts);
  const firstSheetName = wb.SheetNames[0] || 'Sheet1';
  const ws = wb.Sheets[firstSheetName];

  // Extract raw AOA data to calculate optimal column widths
  const aoa: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
  if (options.autoFitColumns !== false) {
    autoFitColumns(ws, aoa);
  }

  // Create new clean workbook with target sheet name if different
  const finalWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(finalWb, ws, sheetName);

  const xlsxBuffer: Buffer = XLSX.write(finalWb, {
    type: 'buffer',
    bookType: 'xlsx',
  });

  const stats = computeCsvStats(cleanText, delimiter);

  return {
    buffer: xlsxBuffer,
    filename: outFilename,
    sheetName,
    stats,
  };
}

export async function handleCsvToExcel(req: Request, res: Response): Promise<void> {
  try {
    let inputData: string | Buffer | undefined;
    let originalName = 'export.csv';
    const delimiter = (req.body?.delimiter as string) || undefined;
    const sheetName = (req.body?.sheetName as string) || undefined;

    if (req.file) {
      const ext = req.file.originalname.split('.').pop()?.toLowerCase();
      const validExtensions = ['csv', 'tsv', 'txt'];
      const validMimes = [
        'text/csv',
        'text/plain',
        'text/tab-separated-values',
        'application/csv',
        'application/x-csv',
      ];

      if (!validExtensions.includes(ext || '') && !validMimes.includes(req.file.mimetype)) {
        apiError(res, 415, 'UNSUPPORTED_TYPE', 'Uploaded file must be a CSV or TSV text file.');
        return;
      }

      inputData = req.file.buffer;
      originalName = req.file.originalname;
    } else if (req.body?.csvText && typeof req.body.csvText === 'string') {
      inputData = req.body.csvText;
      if (req.body.filename && typeof req.body.filename === 'string') {
        originalName = req.body.filename;
      }
    }

    if (!inputData || (Buffer.isBuffer(inputData) && inputData.length === 0)) {
      apiError(res, 400, 'NO_DATA', 'No CSV file or csvText payload provided.');
      return;
    }

    const result = await convertCsvToExcel(inputData, {
      filename: originalName,
      delimiter,
      sheetName,
    });

    const isJsonAccept = req.headers['accept']?.includes('application/json');
    if (isJsonAccept) {
      res.status(200).json({
        success: true,
        filename: result.filename,
        sheetName: result.sheetName,
        stats: result.stats,
        sizeBytes: result.buffer.length,
        base64: result.buffer.toString('base64'),
      });
      return;
    }

    const baseName = originalName.replace(/\.(csv|tsv|txt)$/i, '');
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', buildContentDisposition(baseName, 'xlsx'));
    res.setHeader('Content-Length', result.buffer.length.toString());
    res.status(200).send(result.buffer);
  } catch (error: any) {
    if (error.code === 'EMPTY_CSV') {
      apiError(res, 400, 'EMPTY_CSV', 'The provided CSV data is empty.');
      return;
    }
    apiError(
      res,
      500,
      'CONVERSION_FAILED',
      error instanceof Error ? error.message : 'CSV to Excel conversion failed.'
    );
  }
}
