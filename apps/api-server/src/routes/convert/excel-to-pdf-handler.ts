import type { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import PDFDocument from 'pdfkit';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

export interface SpreadsheetMetadata {
  sheetNames: string[];
  rowCounts: Record<string, number>;
  totalCells: number;
}

export interface ConvertExcelToPdfOptions {
  filename?: string;
  sheet?: string;
  signal?: AbortSignal;
}

export interface ExcelToPdfServerResult {
  pdfBuffer: Buffer;
  filename: string;
  sheetNames: string[];
  selectedSheet?: string;
}

export function buildPdfFilename(originalName: string): string {
  const baseTitle = originalName.replace(/\.(xlsx?|xls|ods|csv)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim();
  return `${cleanTitle || 'spreadsheet'}.pdf`;
}

export function parseSpreadsheetMetadata(buffer: Buffer): SpreadsheetMetadata {
  try {
    const wb = XLSX.read(buffer, { type: 'buffer' });
    const sheetNames = wb.SheetNames || [];
    const rowCounts: Record<string, number> = {};
    let totalCells = 0;

    for (const name of sheetNames) {
      const ws = wb.Sheets[name];
      if (ws) {
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
        rowCounts[name] = rows.length;
        if (ws['!ref']) {
          const range = XLSX.utils.decode_range(ws['!ref']);
          totalCells += (range.e.r - range.s.r + 1) * (range.e.c - range.s.c + 1);
        }
      }
    }

    return { sheetNames, rowCounts, totalCells };
  } catch {
    return { sheetNames: ['Sheet1'], rowCounts: { Sheet1: 0 }, totalCells: 0 };
  }
}

async function convertWithPdfKitFallback(
  buffer: Buffer,
  sheetName?: string
): Promise<Buffer> {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const targetSheet = (sheetName && wb.SheetNames.includes(sheetName))
    ? sheetName
    : (wb.SheetNames[0] || 'Sheet1');
  const ws = wb.Sheets[targetSheet];
  const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, defval: '' }) as string[][];

  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));

  return new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(14).font('Helvetica-Bold').text(`Feuille : ${targetSheet}`, { align: 'left' });
    doc.moveDown(0.8);

    rows.forEach((row, ri) => {
      const text = (Array.isArray(row) ? row : [])
        .slice(0, 15)
        .map((c) => String(c ?? '').trim().slice(0, 35))
        .join('  |  ');
      if (!text.trim()) return;

      if (ri === 0) {
        doc.fontSize(9).font('Helvetica-Bold').text(text, { lineGap: 2 });
      } else {
        doc.fontSize(8).font('Helvetica').text(text, { lineGap: 1 });
      }
    });

    doc.end();
  });
}

export async function convertExcelToPdf(
  buffer: Buffer,
  options: ConvertExcelToPdfOptions = {}
): Promise<ExcelToPdfServerResult> {
  if (!buffer || buffer.length < 100) {
    const err = new Error('Invalid or empty spreadsheet buffer');
    (err as any).code = 'INVALID_BUFFER';
    throw err;
  }

  const rawName = options.filename || 'spreadsheet.xlsx';
  const outFilename = buildPdfFilename(rawName);
  const metadata = parseSpreadsheetMetadata(buffer);
  const ext = rawName.includes('.') ? rawName.split('.').pop()?.toLowerCase() ?? 'xlsx' : 'xlsx';

  let bufferToConvert = buffer;
  let selectedSheet = options.sheet;

  if (selectedSheet && metadata.sheetNames.includes(selectedSheet)) {
    try {
      const wb = XLSX.read(buffer, { type: 'buffer' });
      const newWb = XLSX.utils.book_new();
      const ws = wb.Sheets[selectedSheet];
      if (ws) {
        XLSX.utils.book_append_sheet(newWb, ws, selectedSheet);
        bufferToConvert = XLSX.write(newWb, { type: 'buffer', bookType: 'xlsx' });
      }
    } catch {
      // If sheet isolation fails, proceed with original buffer
      selectedSheet = undefined;
    }
  }

  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await convertWithLibreOffice(bufferToConvert, ext, 'pdf');
  } catch {
    pdfBuffer = await convertWithPdfKitFallback(bufferToConvert, selectedSheet);
  }

  return {
    pdfBuffer,
    filename: outFilename,
    sheetNames: metadata.sheetNames,
    selectedSheet,
  };
}

export async function handleExcelToPdf(req: Request, res: Response): Promise<void> {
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

  try {
    const result = await convertExcelToPdf(req.file.buffer, {
      filename: originalName,
      sheet,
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
        pdfBase64: result.pdfBuffer.toString('base64'),
      });
      return;
    }

    const baseName = result.filename.replace(/\.pdf$/i, '');
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': buildContentDisposition(baseName, 'pdf'),
    });
    res.send(result.pdfBuffer);
  } catch (error: any) {
    if (error?.code === 'INVALID_BUFFER') {
      apiError(res, 400, 'INVALID_BUFFER', error.message);
      return;
    }
    apiError(
      res,
      500,
      'CONVERSION_FAILED',
      error?.message || 'Excel to PDF conversion failed'
    );
  }
}
