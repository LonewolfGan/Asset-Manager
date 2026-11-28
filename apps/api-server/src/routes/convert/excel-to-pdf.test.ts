import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  buildPdfFilename,
  parseSpreadsheetMetadata,
  convertExcelToPdf,
  handleExcelToPdf,
} from './excel-to-pdf-handler.js';

function createSampleXlsxBuffer(): Buffer {
  const wb = XLSX.utils.book_new();
  const ws1Data = [
    ['ID', 'Produit', 'Prix (€)', 'Quantité'],
    [1, 'Clavier Mécanique', 120, 5],
    [2, 'Écran 4K HDR', 450, 2],
    [3, 'Souris Ergonomique', 80, 10],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(ws1Data);
  XLSX.utils.book_append_sheet(wb, ws1, 'Ventes');

  const ws2Data = [
    ['Mois', 'Revenu'],
    ['Janvier', 15000],
    ['Février', 18500],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
  XLSX.utils.book_append_sheet(wb, ws2, 'Synthèse');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

describe('Excel to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('rapport-annuel.xlsx'), 'rapport-annuel.pdf');
    assert.equal(buildPdfFilename('inventaire.xls'), 'inventaire.pdf');
    assert.equal(buildPdfFilename('metrics.ods'), 'metrics.pdf');
    assert.equal(buildPdfFilename('export.csv'), 'export.pdf');
    assert.equal(buildPdfFilename('   '), 'spreadsheet.pdf');
    assert.equal(buildPdfFilename('.xlsx'), 'spreadsheet.pdf');
  });

  it('parseSpreadsheetMetadata accurately extracts sheet names and row counts', () => {
    const buf = createSampleXlsxBuffer();
    const meta = parseSpreadsheetMetadata(buf);
    assert.equal(meta.sheetNames.length, 2);
    assert.ok(meta.sheetNames.includes('Ventes'));
    assert.ok(meta.sheetNames.includes('Synthèse'));
    assert.equal(meta.rowCounts['Ventes'], 4);
    assert.equal(meta.rowCounts['Synthèse'], 3);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertExcelToPdf(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid XLSX buffer into a valid PDF document (%PDF magic bytes)', async () => {
    const buf = createSampleXlsxBuffer();
    const result = await convertExcelToPdf(buf, { filename: 'stats.xlsx' });

    assert.ok(result.pdfBuffer.length > 500);
    // PDF Magic Bytes: %PDF (0x25 0x50 0x44 0x46)
    const header = result.pdfBuffer.subarray(0, 4).toString('ascii');
    assert.equal(header, '%PDF');
    assert.equal(result.filename, 'stats.pdf');
    assert.equal(result.sheetNames.length, 2);
  });

  it('converts a specific selected sheet into PDF', async () => {
    const buf = createSampleXlsxBuffer();
    const result = await convertExcelToPdf(buf, {
      filename: 'stats.xlsx',
      sheet: 'Synthèse',
    });

    assert.ok(result.pdfBuffer.length > 500);
    const header = result.pdfBuffer.subarray(0, 4).toString('ascii');
    assert.equal(header, '%PDF');
    assert.equal(result.selectedSheet, 'Synthèse');
  });

  it('handleExcelToPdf returns 400 when req.file is missing', async () => {
    const req = { file: undefined, body: {}, headers: {} } as any;
    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleExcelToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handleExcelToPdf returns 415 when uploaded file is not a spreadsheet', async () => {
    const req = {
      file: {
        originalname: 'binary.exe',
        mimetype: 'application/octet-stream',
        buffer: Buffer.from('non-excel executable payload'),
      },
      body: {},
      headers: {},
    } as any;

    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleExcelToPdf(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleExcelToPdf sets Content-Type application/pdf and RFC 5987 headers for valid upload', async () => {
    const buf = createSampleXlsxBuffer();
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'comptabilite 2026.xlsx',
        mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: buf,
      },
      body: {},
      headers: {},
    } as any;

    const res = {
      set(keyOrObj: any, val?: string) {
        if (typeof keyOrObj === 'string') {
          headers[keyOrObj.toLowerCase()] = val ?? '';
        } else {
          for (const [k, v] of Object.entries(keyOrObj)) {
            headers[k.toLowerCase()] = String(v);
          }
        }
        return this;
      },
      send(b: Buffer) {
        sentBuffer = b;
        return this;
      },
    } as any;

    await handleExcelToPdf(req, res);

    assert.equal(headers['content-type'], 'application/pdf');
    assert.ok(headers['content-disposition']?.includes('comptabilite 2026.pdf'));
    assert.ok(Buffer.isBuffer(sentBuffer));
    assert.equal((sentBuffer as Buffer).subarray(0, 4).toString('ascii'), '%PDF');
  });

  it('handleExcelToPdf returns JSON with base64 PDF and sheet metadata when requested via Accept: application/json', async () => {
    const buf = createSampleXlsxBuffer();
    let jsonData: any = null;

    const req = {
      file: {
        originalname: 'budget.xlsx',
        mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: buf,
      },
      body: { sheet: 'Ventes' },
      headers: { accept: 'application/json' },
    } as any;

    const res = {
      json(data: any) {
        jsonData = data;
        return this;
      },
    } as any;

    await handleExcelToPdf(req, res);

    assert.ok(jsonData !== null);
    assert.equal(jsonData.filename, 'budget.pdf');
    assert.equal(jsonData.selectedSheet, 'Ventes');
    assert.ok(typeof jsonData.pdfBase64 === 'string');
    assert.ok(jsonData.sheetNames.length >= 2);
  });
});
