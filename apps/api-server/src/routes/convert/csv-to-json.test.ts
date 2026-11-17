import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildJsonFilename,
  computeJsonStats,
  convertCsvToJson,
  handleCsvToJson,
} from './csv-to-json-handler.js';

describe('CSV to JSON High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildJsonFilename sanitizes and replaces extension with .json', () => {
    assert.equal(buildJsonFilename('donnees.csv'), 'donnees.json');
    assert.equal(buildJsonFilename('export.tsv'), 'export.json');
    assert.equal(buildJsonFilename('data.txt'), 'data.json');
    assert.equal(buildJsonFilename('   '), 'data.json');
    assert.equal(buildJsonFilename('.csv'), 'data.json');
  });

  it('computeJsonStats accurately computes rows, keys, and character counts', () => {
    const jsonStr = JSON.stringify([
      { id: 1, name: 'Alice', role: 'Admin' },
      { id: 2, name: 'Bob', role: 'User' },
    ]);
    const stats = computeJsonStats(jsonStr);
    assert.equal(stats.rows, 2);
    assert.equal(stats.keysCount, 3);
    assert.ok(stats.characters > 20);
    assert.ok(stats.sizeBytes > 20);
  });

  it('rejects empty or under-sized CSV with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertCsvToJson('');
      },
      (err: any) => {
        assert.equal(err.code, 'EMPTY_CSV');
        return true;
      }
    );

    await assert.rejects(
      async () => {
        await convertCsvToJson(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'EMPTY_CSV');
        return true;
      }
    );
  });

  it('converts standard comma-separated CSV into valid JSON array of objects', async () => {
    const csv = 'id,nom,prix\n1,Café Espresso,2.50\n2,Thé Vert,3.00';
    const result = await convertCsvToJson(csv, { filename: 'catalogue.csv' });

    assert.ok(result.buffer instanceof Buffer);
    assert.equal(result.filename, 'catalogue.json');
    assert.equal(result.stats.rows, 2);
    assert.equal(result.stats.keysCount, 3);

    const parsed = JSON.parse(result.json);
    assert.ok(Array.isArray(parsed));
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].nom, 'Café Espresso');
  });

  it('supports 2d-array matrix output when outputFormat is 2d-array', async () => {
    const csv = 'Code,Ville\nPAR,Paris\nLYO,Lyon';
    const result = await convertCsvToJson(csv, { outputFormat: '2d-array' });

    const parsed = JSON.parse(result.json);
    assert.ok(Array.isArray(parsed));
    assert.equal(parsed.length, 3); // Header row + 2 data rows
    assert.deepEqual(parsed[0], ['Code', 'Ville']);
    assert.deepEqual(parsed[1], ['PAR', 'Paris']);
  });

  it('supports custom delimiter such as semicolon (;)', async () => {
    const csv = 'ID;Nom;Statut\n1;Projet Alpha;Actif\n2;Projet Bêta;Terminé';
    const result = await convertCsvToJson(csv, { delimiter: ';' });

    const parsed = JSON.parse(result.json);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].Nom, 'Projet Alpha');
  });

  it('supports compact minification (indent: 0) vs formatted indentation', async () => {
    const csv = 'a,b\n1,2';
    const compactResult = await convertCsvToJson(csv, { indent: 0 });
    assert.ok(!compactResult.json.includes('\n'));

    const prettyResult = await convertCsvToJson(csv, { indent: 2 });
    assert.ok(prettyResult.json.includes('\n'));
    assert.ok(prettyResult.json.includes('  '));
  });

  it('handleCsvToJson returns 400 when both file and csvText are missing', async () => {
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

    await handleCsvToJson(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_DATA');
  });

  it('handleCsvToJson returns 415 when uploaded file is not CSV/text', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      body: {},
      file: {
        originalname: 'binary.exe',
        mimetype: 'application/octet-stream',
        buffer: Buffer.from('fake exe content'),
        size: 16,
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

    await handleCsvToJson(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleCsvToJson sets Content-Type application/json and RFC 5987 headers for valid upload', async () => {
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

    await handleCsvToJson(req, res);
    assert.equal(statusCode, 200);
    assert.equal(headersSet['content-type'], 'application/json; charset=utf-8');
    assert.ok(headersSet['content-disposition'].includes('clients.json'));
    assert.ok(sentBuffer && (sentBuffer as Buffer).length > 10);
  });

  it('handleCsvToJson converts pasted JSON body { csvText } and returns JSON', async () => {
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

    await handleCsvToJson(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && (sentBuffer as Buffer).length > 10);
    assert.ok(headersSet['content-disposition'].includes('notes.json'));
  });
});
