import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  buildCsvFilename,
  computeCsvStats,
  convertExcelToCsv,
  handleExcelToCsv,
} from './excel-to-csv-handler.js';

function createSampleXlsxBuffer(): Buffer {
  const wb = XLSX.utils.book_new();
  const ws1Data = [
    ['ID', 'Produit', 'Prix (€)', 'Stock'],
    [101, 'Café Espresso', '2.50', 50],
    [102, 'Thé Vert Bio', '3.00', 30],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(ws1Data);
  XLSX.utils.book_append_sheet(wb, ws1, 'Produits');

  const ws2Data = [
    ['Code', 'Ville', 'Statut'],
    ['PAR', 'Paris', 'Actif'],
    ['LYO', 'Lyon', 'En attente'],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
  XLSX.utils.book_append_sheet(wb, ws2, 'Agences');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

describe('Excel to CSV High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildCsvFilename sanitizes and replaces extension with .csv', () => {
    assert.equal(buildCsvFilename('comptabilite.xlsx'), 'comptabilite.csv');
    assert.equal(buildCsvFilename('data.xls'), 'data.csv');
    assert.equal(buildCsvFilename('table.ods'), 'table.csv');
    assert.equal(buildCsvFilename('   '), 'spreadsheet.csv');
    assert.equal(buildCsvFilename('.xlsx'), 'spreadsheet.csv');
  });

  it('computeCsvStats accurately computes rows, columns and characters', () => {
    const csvContent = 'ID,Nom,Prix\n1,Article,10\n2,Autre,20';
    const stats = computeCsvStats(csvContent, ',');
    assert.equal(stats.rows, 3);
    assert.equal(stats.columns, 3);
    assert.ok(stats.characters > 20);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertExcelToCsv(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid XLSX buffer into standard comma-separated CSV with UTF-8 BOM', async () => {
    const buf = createSampleXlsxBuffer();
    const result = await convertExcelToCsv(buf, { filename: 'catalogue.xlsx' });

    assert.ok(result.csv.includes('Café Espresso'));
    assert.ok(result.csv.includes('Produit,Prix (€),Stock'));
    assert.equal(result.filename, 'catalogue.csv');
    assert.equal(result.selectedSheet, 'Produits');
    assert.equal(result.sheetNames.length, 2);
    // Verifies UTF-8 BOM prefix (\ufeff)
    assert.equal(result.csv.charCodeAt(0), 0xfeff);
  });

  it('supports custom delimiter such as semicolon (;)', async () => {
    const buf = createSampleXlsxBuffer();
    const result = await convertExcelToCsv(buf, {
      filename: 'catalogue.xlsx',
      delimiter: ';',
      sheet: 'Agences',
    });

    assert.ok(result.csv.includes('Code;Ville;Statut'));
    assert.ok(result.csv.includes('PAR;Paris;Actif'));
    assert.equal(result.selectedSheet, 'Agences');
  });

  it('handleExcelToCsv returns 400 when req.file is missing', async () => {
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

    await handleExcelToCsv(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handleExcelToCsv returns 415 when uploaded file is not a spreadsheet', async () => {
    const req = {
      file: {
        originalname: 'script.sh',
        mimetype: 'application/x-sh',
        buffer: Buffer.from('#!/bin/bash\necho hello'),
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

    await handleExcelToCsv(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleExcelToCsv sets Content-Type text/csv and RFC 5987 headers for valid upload', async () => {
    const buf = createSampleXlsxBuffer();
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'inventaire 2026.xlsx',
        mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: buf,
      },
      body: { delimiter: ',' },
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

    await handleExcelToCsv(req, res);

    assert.ok(headers['content-type']?.includes('text/csv'));
    assert.ok(headers['content-disposition']?.includes('inventaire 2026.csv'));
    assert.ok(Buffer.isBuffer(sentBuffer));
    assert.ok((sentBuffer as Buffer).toString('utf-8').includes('Café Espresso'));
  });

  it('handleExcelToCsv returns JSON with stats and raw CSV when requested via Accept: application/json', async () => {
    const buf = createSampleXlsxBuffer();
    let jsonData: any = null;

    const req = {
      file: {
        originalname: 'export.xlsx',
        mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: buf,
      },
      body: { sheet: 'Produits', delimiter: ';' },
      headers: { accept: 'application/json' },
    } as any;

    const res = {
      json(data: any) {
        jsonData = data;
        return this;
      },
    } as any;

    await handleExcelToCsv(req, res);

    assert.ok(jsonData !== null);
    assert.equal(jsonData.filename, 'export.csv');
    assert.equal(jsonData.selectedSheet, 'Produits');
    assert.ok(jsonData.csv.includes('Café Espresso'));
    assert.equal(jsonData.stats.rows, 3);
  });
});
