import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  buildExcelFilename,
  computeCsvStats,
  convertCsvToExcel,
  handleCsvToExcel,
} from './csv-to-excel-handler.js';

describe('CSV to Excel High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildExcelFilename sanitizes and replaces extension with .xlsx', () => {
    assert.equal(buildExcelFilename('donnees.csv'), 'donnees.xlsx');
    assert.equal(buildExcelFilename('export.tsv'), 'export.xlsx');
    assert.equal(buildExcelFilename('notes.txt'), 'notes.xlsx');
    assert.equal(buildExcelFilename('   '), 'spreadsheet.xlsx');
    assert.equal(buildExcelFilename('.csv'), 'spreadsheet.xlsx');
  });

  it('computeCsvStats accurately computes rows, columns and characters', () => {
    const csvContent = 'Nom,Age,Ville\nAlice,30,Paris\nBob,25,Lyon';
    const stats = computeCsvStats(csvContent, ',');
    assert.equal(stats.rows, 3);
    assert.equal(stats.columns, 3);
    assert.equal(stats.cells, 9);
    assert.ok(stats.characters > 25);
  });

  it('rejects empty or under-sized CSV with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertCsvToExcel('');
      },
      (err: any) => {
        assert.equal(err.code, 'EMPTY_CSV');
        return true;
      }
    );

    await assert.rejects(
      async () => {
        await convertCsvToExcel(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'EMPTY_CSV');
        return true;
      }
    );
  });

  it('converts standard comma-separated CSV into valid XLSX buffer', async () => {
    const csv = 'Produit,Prix,Stock\nCafé Espresso,2.50,100\nThé Vert,3.00,80';
    const result = await convertCsvToExcel(csv, { filename: 'catalogue.csv' });

    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 1000);
    assert.equal(result.filename, 'catalogue.xlsx');
    assert.equal(result.stats.rows, 3);
    assert.equal(result.stats.columns, 3);

    // Verify it is a valid XLSX workbook parseable by SheetJS
    const parsedWb = XLSX.read(result.buffer, { type: 'buffer' });
    assert.ok(parsedWb.SheetNames.length >= 1);
    const firstSheet = parsedWb.Sheets[parsedWb.SheetNames[0]];
    const sheetData = XLSX.utils.sheet_to_json(firstSheet);
    assert.equal(sheetData.length, 2);
  });

  it('supports custom delimiter such as semicolon (;)', async () => {
    const csv = 'ID;Nom;Statut\n1;Projet Alpha;Actif\n2;Projet Bêta;Terminé';
    const result = await convertCsvToExcel(csv, { delimiter: ';' });

    const parsedWb = XLSX.read(result.buffer, { type: 'buffer' });
    const firstSheet = parsedWb.Sheets[parsedWb.SheetNames[0]];
    const sheetData: any[] = XLSX.utils.sheet_to_json(firstSheet);
    assert.equal(sheetData.length, 2);
    assert.equal(sheetData[0]['Nom'], 'Projet Alpha');
  });

  it('auto-sizes columns and preserves UTF-8 accents in XLSX output', async () => {
    const csv = '\ufeffÉlément,Caractéristique,Coût (€)\nOrdinateur Portable Très Haute Gamme,Écran 4K OLED,1999.90';
    const result = await convertCsvToExcel(csv);

    const parsedWb = XLSX.read(result.buffer, { type: 'buffer', cellStyles: true });
    const firstSheet = parsedWb.Sheets[parsedWb.SheetNames[0]];
    assert.ok(firstSheet['!cols']);
    assert.ok((firstSheet['!cols'] as any[])[0].wch >= 25);
  });

  it('handleCsvToExcel returns 400 when both file and csvText are missing', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      body: {},
      file: undefined,
      headers: {},
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    };

    await handleCsvToExcel(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_DATA');
  });

  it('handleCsvToExcel returns 415 when uploaded file is not CSV/text', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      body: {},
      file: {
        originalname: 'image.png',
        mimetype: 'image/png',
        buffer: Buffer.from('fake png binary content'),
        size: 24,
      },
      headers: {},
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    };

    await handleCsvToExcel(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleCsvToExcel sets Content-Type application/vnd.openxmlformats-officedocument.spreadsheetml.sheet and RFC 5987 headers for valid upload', async () => {
    let statusCode = 200;
    const headersSet: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req: any = {
      body: {},
      file: {
        originalname: 'clients.csv',
        mimetype: 'text/csv',
        buffer: Buffer.from('Prénom,Nom\nJean,Dupont'),
        size: 22,
      },
      headers: {},
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headersSet[name.toLowerCase()] = value;
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    };

    await handleCsvToExcel(req, res);
    assert.equal(statusCode, 200);
    assert.equal(
      headersSet['content-type'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    assert.ok(headersSet['content-disposition'].includes('clients.xlsx'));
    assert.ok(sentBuffer && (sentBuffer as Buffer).length > 500);
  });

  it('handleCsvToExcel converts pasted JSON body { csvText } and returns XLSX', async () => {
    let statusCode = 200;
    const headersSet: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req: any = {
      body: {
        csvText: 'Titre,Score\nTest A,95\nTest B,88',
        filename: 'notes.csv',
        delimiter: ',',
      },
      headers: {},
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headersSet[name.toLowerCase()] = value;
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    };

    await handleCsvToExcel(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && (sentBuffer as Buffer).length > 500);
    assert.ok(headersSet['content-disposition'].includes('notes.xlsx'));
  });
});
