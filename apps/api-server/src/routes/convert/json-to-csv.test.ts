import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvFilename,
  computeCsvStats,
  convertJsonToCsv,
  handleJsonToCsv,
  type JsonToCsvOptions,
} from './json-to-csv-handler.js';

describe('JSON to CSV High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildCsvFilename sanitizes and replaces extension with .csv', () => {
    assert.equal(buildCsvFilename('dataset.json'), 'dataset.csv');
    assert.equal(buildCsvFilename('nested.config.JSON'), 'nested.config.csv');
    assert.equal(buildCsvFilename(undefined, true), 'donnees.csv');
    assert.equal(buildCsvFilename(undefined, false), 'data.csv');
  });

  it('computeCsvStats accurately computes lines and estimated columns', () => {
    const csv = 'id,name,role\n1,Alice,Admin\n2,Bob,User\n';
    const stats = computeCsvStats(csv, ',');
    assert.equal(stats.rows, 2);
    assert.equal(stats.columns, 3);
    assert.equal(stats.characters, csv.length);
  });

  it('rejects empty or malformed JSON with descriptive error', () => {
    assert.throws(() => convertJsonToCsv(''), /vide|empty/i);
    assert.throws(() => convertJsonToCsv('   '), /vide|empty/i);
    assert.throws(() => convertJsonToCsv('{ invalid json }'), /invalide|invalid/i);
    assert.throws(() => convertJsonToCsv('[]'), /vide|empty/i);
  });

  it('converts standard array of objects into valid RFC 4180 CSV', () => {
    const json = JSON.stringify([
      { id: 1, name: 'Alice', active: true },
      { id: 2, name: 'Bob', active: false },
    ]);
    const csv = convertJsonToCsv(json);

    assert.match(csv, /id,name,active/);
    assert.match(csv, /1,Alice,true/);
    assert.match(csv, /2,Bob,false/);
  });

  it('flattens nested objects into dot-notation columns when flattenNested is true', () => {
    const json = JSON.stringify([
      { id: 1, user: { name: 'Alice', address: { city: 'Paris' } } },
      { id: 2, user: { name: 'Bob', address: { city: 'Lyon' } } },
    ]);
    const csv = convertJsonToCsv(json, { flattenNested: true });

    assert.match(csv, /id,user\.name,user\.address\.city/);
    assert.match(csv, /1,Alice,Paris/);
    assert.match(csv, /2,Bob,Lyon/);
  });

  it('preserves 2D array matrix representation without generating synthetic keys', () => {
    const matrix = [
      ['Code', 'Label', 'Price'],
      ['A1', 'Book', 15.5],
      ['B2', 'Pen', 2.0],
    ];
    const csv = convertJsonToCsv(JSON.stringify(matrix));

    assert.match(csv, /Code,Label,Price/);
    assert.match(csv, /A1,Book,15\.5/);
    assert.match(csv, /B2,Pen,2/);
  });

  it('supports custom delimiter such as semicolon (;) for Excel FR', () => {
    const json = JSON.stringify([
      { ref: 'P1', amount: '10,50' },
      { ref: 'P2', amount: '20,00' },
    ]);
    const csv = convertJsonToCsv(json, { delimiter: ';' });

    assert.match(csv, /ref;amount/);
    assert.match(csv, /P1;10,50/);
    assert.match(csv, /P2;20,00/);
  });

  it('adds UTF-8 Byte Order Mark (BOM) when excelBom option is enabled', () => {
    const json = JSON.stringify([{ name: 'Éléphant' }]);
    const csv = convertJsonToCsv(json, { excelBom: true });

    assert.equal(csv.charCodeAt(0), 0xfeff);
    assert.match(csv, /Éléphant/);
  });

  it('handleJsonToCsv returns 400 when both file and jsonText are missing', async () => {
    let status = 0;
    let jsonBody: any = null;
    const req: any = { body: {} };
    const res: any = {
      status(s: number) {
        status = s;
        return this;
      },
      json(j: any) {
        jsonBody = j;
        return this;
      },
    };

    await handleJsonToCsv(req, res, () => {});
    assert.equal(status, 400);
    assert.match(jsonBody.error, /fournir/i);
  });

  it('handleJsonToCsv returns 415 when uploaded file is not JSON', async () => {
    let status = 0;
    let jsonBody: any = null;
    const req: any = {
      file: {
        originalname: 'test.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4'),
      },
      body: {},
    };
    const res: any = {
      status(s: number) {
        status = s;
        return this;
      },
      json(j: any) {
        jsonBody = j;
        return this;
      },
    };

    await handleJsonToCsv(req, res, () => {});
    assert.equal(status, 415);
    assert.match(jsonBody.error, /format|invalide/i);
  });

  it('handleJsonToCsv sets Content-Type text/csv and RFC 5987 headers for valid upload', async () => {
    const jsonPayload = JSON.stringify([{ item: 'Apple', count: 5 }]);
    const headers: Record<string, string> = {};
    let sentData: any = null;
    const req: any = {
      file: {
        originalname: 'inventaire.json',
        mimetype: 'application/json',
        buffer: Buffer.from(jsonPayload, 'utf-8'),
      },
      body: {},
    };
    const res: any = {
      setHeader(name: string, val: string) {
        headers[name] = val;
      },
      status() {
        return {
          json() {
            return this;
          },
        };
      },
      send(data: any) {
        sentData = data;
        return this;
      },
    };

    await handleJsonToCsv(req, res, () => {});
    assert.equal(headers['Content-Type'], 'text/csv; charset=utf-8');
    assert.match(headers['Content-Disposition'], /filename="inventaire\.csv"/);
    assert.match(headers['Content-Disposition'], /filename\*=UTF-8''inventaire\.csv/);
    assert.match(sentData.toString(), /item,count/);
  });

  it('handleJsonToCsv converts pasted JSON body { jsonText } and returns CSV', async () => {
    const headers: Record<string, string> = {};
    let sentData: any = null;
    const req: any = {
      body: {
        jsonText: JSON.stringify([{ score: 100 }]),
        delimiter: ';',
      },
    };
    const res: any = {
      setHeader(name: string, val: string) {
        headers[name] = val;
      },
      status() {
        return {
          json() {
            return this;
          },
        };
      },
      send(data: any) {
        sentData = data;
        return this;
      },
    };

    await handleJsonToCsv(req, res, () => {});
    assert.equal(headers['Content-Type'], 'text/csv; charset=utf-8');
    assert.match(sentData.toString(), /score\r?\n100/);
  });
});
