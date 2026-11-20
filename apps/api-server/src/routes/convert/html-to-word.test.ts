import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWordFilename,
  validateHtmlPayload,
  convertHtmlToWord,
  handleHtmlToWord,
  type HtmlToWordResult,
} from './html-to-word-handler.js';

export function createSampleHtml(content = 'Hello EverydayTools HTML to Word'): Buffer {
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Document Test</title>
</head>
<body>
  <h1>Titre Principal</h1>
  <p>${content}</p>
  <table>
    <tr><th>En-tête 1</th><th>En-tête 2</th></tr>
    <tr><td>Donnée 1</td><td>Donnée 2</td></tr>
  </table>
</body>
</html>`;
  return Buffer.from(html, 'utf-8');
}

describe('HTML to Word High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildWordFilename sanitizes name and replaces extension with .docx', () => {
    assert.equal(buildWordFilename('page.html'), 'page.docx');
    assert.equal(buildWordFilename('document.htm'), 'document.docx');
    assert.equal(buildWordFilename('../secret.html'), 'secret.docx');
    assert.equal(buildWordFilename('c:\\windows\\system32\\calc.html'), 'calc.docx');
    assert.equal(buildWordFilename(''), 'document.docx');
    assert.equal(buildWordFilename(undefined), 'document.docx');
    assert.equal(buildWordFilename('.html'), 'document.docx');
  });

  it('validateHtmlPayload accepts valid HTML and rejects invalid files', () => {
    const validBuf = createSampleHtml();
    const validResult = validateHtmlPayload(
      {
        buffer: validBuf,
        originalname: 'index.html',
        mimetype: 'text/html',
        size: validBuf.length,
      },
      false
    );
    assert.equal(validResult.isValid, true);

    const nonHtmlBuf = Buffer.from('NOT AN HTML FILE JUST RANDOM BYTES WITHOUT ANY TAGS', 'utf-8');
    const invalidResult = validateHtmlPayload(
      {
        buffer: nonHtmlBuf,
        originalname: 'data.bin',
        mimetype: 'application/octet-stream',
        size: nonHtmlBuf.length,
      },
      false
    );
    assert.equal(invalidResult.isValid, false);
    assert.equal(invalidResult.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const tinyBuf = Buffer.from('<b>hi</b>', 'utf-8'); // < 10 bytes
    const res = validateHtmlPayload(
      {
        buffer: tinyBuf,
        originalname: 'tiny.html',
        mimetype: 'text/html',
        size: tinyBuf.length,
      },
      false
    );
    assert.equal(res.isValid, false);
    assert.equal(res.code, 'INVALID_BUFFER');
  });

  it('converts a valid HTML buffer into a valid DOCX buffer (PK signature)', async () => {
    const htmlBuf = createSampleHtml('Conversion HTML vers Word via LibreOffice 2026');
    const result: HtmlToWordResult = await convertHtmlToWord(htmlBuf, 'page.html');

    assert.ok(result.buffer.length > 0);
    assert.equal(result.filename, 'page.docx');
    assert.equal(result.originalSize, htmlBuf.length);
    assert.equal(result.convertedSize, result.buffer.length);

    // Microsoft Word / ZIP PK signature check: PK\x03\x04
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
    assert.equal(result.buffer[2], 0x03);
    assert.equal(result.buffer[3], 0x04);
  });

  it('converts HTML containing French accents and Unicode characters without corruption', async () => {
    const htmlBuf = createSampleHtml('Facture d’électricité & Règlement Général Européen 2026');
    const result: HtmlToWordResult = await convertHtmlToWord(htmlBuf, 'facture_fr.html');

    assert.ok(result.buffer.length > 0);
    assert.equal(result.filename, 'facture_fr.docx');
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
  });

  it('handleHtmlToWord returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const mockReq: any = { file: undefined, headers: {} };
    const mockRes: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    };

    await handleHtmlToWord(mockReq, mockRes);
    assert.equal(statusCode, 400);
    assert.ok(jsonBody.error);
  });

  it('handleHtmlToWord returns 415 when uploaded file is not HTML', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const fakeBuffer = Buffer.from('NOT AN HTML FILE AT ALL WITH ENOUGH BYTES TO EXCEED MINIMUM LENGTH', 'utf-8');
    const mockReq: any = {
      file: {
        buffer: fakeBuffer,
        originalname: 'script.py',
        mimetype: 'text/x-python',
        size: fakeBuffer.length,
      },
      headers: {},
    };
    const mockRes: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    };

    await handleHtmlToWord(mockReq, mockRes);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody.code, 'INVALID_FORMAT');
  });

  it('handleHtmlToWord returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const validBuf = createSampleHtml();
    const mockReq: any = {
      file: {
        buffer: validBuf,
        originalname: 'big.html',
        mimetype: 'text/html',
        size: 55 * 1024 * 1024,
      },
      headers: {},
    };
    const mockRes: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    };

    await handleHtmlToWord(mockReq, mockRes);
    assert.equal(statusCode, 413);
    assert.equal(jsonBody.code, 'FILE_TOO_LARGE');
  });

  it('handleHtmlToWord converts uploaded HTML file and sets RFC 5987 headers', async () => {
    const htmlBuf = createSampleHtml('Compte-rendu d’activité');
    let statusCode = 200;
    const headersSent: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const mockReq: any = {
      file: {
        buffer: htmlBuf,
        originalname: 'compte_rendu_activité.html',
        mimetype: 'text/html',
        size: htmlBuf.length,
      },
      headers: {
        'accept-language': 'fr-FR',
      },
      body: {},
    };

    const mockRes: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        return this;
      },
      setHeader(name: string, value: string) {
        headersSent[name] = value;
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    };

    await handleHtmlToWord(mockReq, mockRes);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer);
    assert.equal(headersSent['Content-Type'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    assert.ok(headersSent['Content-Disposition'].includes('compte_rendu_activit'));
    assert.equal(headersSent['X-Conversion-Engine'], 'libreoffice-writer-web');
    assert.ok(headersSent['X-Original-Size']);
    assert.ok(headersSent['X-Converted-Size']);
  });
});
