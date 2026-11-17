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

export interface ConvertExcelToCsvOptions {
  filename?: string;
  sheet?: string;
  delimiter?: string;
  bom?: boolean;
}

export interface ExcelToCsvServerResult {
  csv: string;
  buffer: Buffer;
  filename: string;
  sheetNames: string[];
  selectedSheet: string;
  stats: CsvStats;
}

export function buildCsvFilename(originalName: string): string {
  const baseTitle = originalName.replace(/\.(xlsx?|xls|ods|csv)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim();
  return `${cleanTitle || 'spreadsheet'}.csv`;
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

export async function convertExcelToCsv(
  buffer: Buffer,
  options: ConvertExcelToCsvOptions = {}
): Promise<ExcelToCsvServerResult> {
  if (!buffer || buffer.length < 100) {
    const err = new Error('Invalid or empty spreadsheet buffer');
    (err as any).code = 'INVALID_BUFFER';
    throw err;
  }

  const wb = XLSX.read(buffer, { type: 'buffer' });
  const sheetNames = wb.SheetNames || [];
  if (sheetNames.length === 0) {
    throw new Error('Workbook contains no readable sheets');
  }

  const selectedSheet =
    options.sheet && sheetNames.includes(options.sheet)
      ? options.sheet
      : sheetNames[0];

  const ws = wb.Sheets[selectedSheet];
  if (!ws) {
    throw new Error(`Sheet '${selectedSheet}' not found in workbook`);
  }

  const delimiter = options.delimiter || ',';
  let rawCsv = XLSX.utils.sheet_to_csv(ws, { FS: delimiter, blankrows: false });

  // Add UTF-8 BOM prefix (\ufeff) unless explicitly disabled
  const includeBom = options.bom !== false;
  if (includeBom && !rawCsv.startsWith('\ufeff')) {
    rawCsv = '\ufeff' + rawCsv;
  }

  const csvBuffer = Buffer.from(rawCsv, 'utf-8');
  const outFilename = buildCsvFilename(options.filename || 'spreadsheet.xlsx');
  const stats = computeCsvStats(rawCsv, delimiter);

  return {
    csv: rawCsv,
    buffer: csvBuffer,
    filename: outFilename,
    sheetNames,
    selectedSheet,
    stats,
  };
}

export async function handleExcelToCsv(req: Request, res: Response): Promise<void> {
  if (!req.file || !req.file.buffer) {
    apiError(res, 400, 'NO_FILE', 'No spreadsheet file provided');
    return;
  }

  const originalName = req.file.originalname || 'spreadsheet.xlsx';
  const lowerName = originalName.toLowerCase();
  const isExcel =
    /\.(xlsx?|xls|ods|csv)$/i.test(lowerName) ||
    req.file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    req.file.mimetype === 'application/vnd.ms-excel' ||
    req.file.mimetype === 'application/vnd.oasis.opendocument.spreadsheet' ||
    req.file.mimetype === 'text/csv';

  if (!isExcel) {
    apiError(
      res,
      415,
      'UNSUPPORTED_TYPE',
      'File must be a supported spreadsheet (.xlsx, .xls, .ods, .csv)'
    );
    return;
  }

  const sheet = typeof req.body?.sheet === 'string' && req.body.sheet.trim().length > 0
    ? req.body.sheet.trim()
    : undefined;
  const delimiter = typeof req.body?.delimiter === 'string' && req.body.delimiter.length > 0
    ? req.body.delimiter
    : ',';

  try {
    const result = await convertExcelToCsv(req.file.buffer, {
      filename: originalName,
      sheet,
      delimiter,
    });

    const wantsJson =
      req.headers.accept?.includes('application/json') ||
      req.query?.format === 'json';

    if (wantsJson) {
      res.json({
        success: true,
        filename: result.filename,
        sheetNames: result.sheetNames,
        selectedSheet: result.selectedSheet,
        csv: result.csv,
        stats: result.stats,
      });
      return;
    }

    const baseName = result.filename.replace(/\.csv$/i, '');
    res.set({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': buildContentDisposition(baseName, 'csv'),
      'Cache-Control': 'no-store',
    });
    res.send(result.buffer);
  } catch (error: any) {
    if (error?.code === 'INVALID_BUFFER') {
      apiError(res, 400, 'INVALID_BUFFER', error.message);
      return;
    }
    apiError(
      res,
      500,
      'CONVERSION_FAILED',
      error?.message || 'Excel to CSV conversion failed'
    );
  }
}
