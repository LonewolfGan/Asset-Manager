import type { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

export interface JsonStats {
  rows: number;
  keysCount: number;
  characters: number;
  sizeBytes: number;
}

export interface ConvertCsvToJsonOptions {
  filename?: string;
  delimiter?: string;
  outputFormat?: 'array-of-objects' | '2d-array';
  dynamicTyping?: boolean;
  indent?: number;
}

export interface CsvToJsonServerResult {
  json: string;
  buffer: Buffer;
  filename: string;
  stats: JsonStats;
}

export function buildJsonFilename(originalName: string): string {
  const baseTitle = originalName.replace(/\.(csv|tsv|txt|json)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim();
  return `${cleanTitle || 'data'}.json`;
}

export function computeJsonStats(jsonText: string): JsonStats {
  const clean = jsonText.trim();
  if (!clean) {
    return { rows: 0, keysCount: 0, characters: 0, sizeBytes: 0 };
  }

  let rows = 0;
  let keysCount = 0;

  try {
    const parsed = JSON.parse(clean);
    if (Array.isArray(parsed)) {
      rows = parsed.length;
      if (parsed.length > 0) {
        if (typeof parsed[0] === 'object' && parsed[0] !== null && !Array.isArray(parsed[0])) {
          keysCount = Object.keys(parsed[0]).length;
        } else if (Array.isArray(parsed[0])) {
          keysCount = parsed[0].length;
        }
      }
    } else if (typeof parsed === 'object' && parsed !== null) {
      rows = 1;
      keysCount = Object.keys(parsed).length;
    }
  } catch {
    // Fallback if not strictly JSON
    rows = 0;
  }

  const byteLength = Buffer.byteLength(clean, 'utf-8');

  return {
    rows,
    keysCount,
    characters: clean.length,
    sizeBytes: byteLength,
  };
}

export async function convertCsvToJson(
  input: string | Buffer,
  options: ConvertCsvToJsonOptions = {}
): Promise<CsvToJsonServerResult> {
  const rawText = Buffer.isBuffer(input) ? input.toString('utf-8') : String(input || '');
  const cleanText = rawText.replace(/^\ufeff/, '').trim();

  if (!cleanText) {
    const error: any = new Error('Empty CSV data provided');
    error.code = 'EMPTY_CSV';
    throw error;
  }

  const outFilename = buildJsonFilename(options.filename || 'export.csv');
  const indent = options.indent !== undefined ? options.indent : 2;
  const is2dArray = options.outputFormat === '2d-array';

  const readOpts: XLSX.ParsingOptions = {
    type: 'string',
    raw: options.dynamicTyping === false,
  };
  if (options.delimiter) {
    readOpts.FS = options.delimiter;
  }

  const wb = XLSX.read(cleanText, readOpts);
  const firstSheetName = wb.SheetNames[0] || 'Sheet1';
  const ws = wb.Sheets[firstSheetName];

  let data: any;
  if (is2dArray) {
    data = XLSX.utils.sheet_to_json(ws, { header: 1 });
  } else {
    data = XLSX.utils.sheet_to_json(ws);
  }

  const jsonString = indent > 0 ? JSON.stringify(data, null, indent) : JSON.stringify(data);
  const buffer = Buffer.from(jsonString, 'utf-8');
  const stats = computeJsonStats(jsonString);

  return {
    json: jsonString,
    buffer,
    filename: outFilename,
    stats,
  };
}

export async function handleCsvToJson(req: Request, res: Response): Promise<void> {
  try {
    let inputData: string | Buffer | undefined;
    let originalName = 'export.csv';
    const delimiter = (req.body?.delimiter as string) || undefined;
    const outputFormat = (req.body?.outputFormat as 'array-of-objects' | '2d-array') || undefined;
    const indent = req.body?.indent !== undefined ? Number(req.body.indent) : undefined;
    const dynamicTyping = req.body?.dynamicTyping !== undefined ? req.body.dynamicTyping === 'true' || req.body.dynamicTyping === true : undefined;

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

    const result = await convertCsvToJson(inputData, {
      filename: originalName,
      delimiter,
      outputFormat,
      indent,
      dynamicTyping,
    });

    const isJsonAccept = req.headers['accept']?.includes('application/json');
    if (isJsonAccept && req.query.download !== 'true') {
      res.status(200).json({
        success: true,
        filename: result.filename,
        stats: result.stats,
        sizeBytes: result.buffer.length,
        data: JSON.parse(result.json),
      });
      return;
    }

    const baseName = originalName.replace(/\.(csv|tsv|txt)$/i, '');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', buildContentDisposition(baseName, 'json'));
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
      error instanceof Error ? error.message : 'CSV to JSON conversion failed.'
    );
  }
}
