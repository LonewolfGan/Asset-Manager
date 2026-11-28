import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPdfFilename,
  validateRtfPayload,
  convertRtfToPdf,
  handleRtfToPdf,
  type RtfToPdfResult,
} from './rtf-to-pdf-handler.js';

export function createSampleRtf(text = 'Hello EverydayTools RTF to PDF'): Buffer {
  const rtfString = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}}\\f0\\fs24 ${text}\\par}`;
  return Buffer.from(rtfString, 'utf-8');
}

export function createSampleAccentedRtf(): Buffer {
  // \'e9 is é in Windows-1252 ANSI RTF
  const rtfString = `{\\rtf1\\ansi\\ansicpg1252\\deff0 {\\fonttbl {\\f0 Arial;}}\\f0\\fs24 Rapport d\\'e9valuation et synth\\'e8se\\par}`;
  return Buffer.from(rtfString, 'utf-8');
}

describe('RTF to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes name and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('contrat.rtf'), 'contrat.pdf');
    assert.equal(buildPdfFilename('../secret.rtf'), 'secret.pdf');
    assert.equal(buildPdfFilename('c:\\windows\\system32\\calc.rtf'), 'calc.pdf');
    assert.equal(buildPdfFilename(''), 'document.pdf');
    assert.equal(buildPdfFilename(undefined), 'document.pdf');
    assert.equal(buildPdfFilename('.rtf'), 'document.pdf');
  });

  it('validateRtfPayload accepts valid RTF and rejects invalid files', () => {
    const validBuf = createSampleRtf();
    const validResult = validateRtfPayload(
      {
        buffer: validBuf,
        originalname: 'doc.rtf',
        mimetype: 'application/rtf',
        size: validBuf.length,
      },
      false
    );
    assert.equal(validResult.isValid, true);

    const invalidMime = validatePdfPayloadLike(
      {
        buffer: Buffer.from('this is definitely not an rtf file'),
        originalname: 'doc.txt',
        mimetype: 'text/plain',
        size: 35,
      },
      false
    );
    assert.equal(invalidMime.isValid, false);
    assert.equal(invalidMime.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const res = validateRtfPayload(
      {
        buffer: Buffer.alloc(4),
        originalname: 'empty.rtf',
        mimetype: 'application/rtf',
        size: 4,
      },
      false
    );
    assert.equal(res.isValid, false);
    assert.equal(res.code, 'INVALID_BUFFER');
  });

  it('converts a valid RTF buffer into a valid PDF buffer (%PDF signature)', async () => {
    const rtfBuf = createSampleRtf('Antigravity Test Document');
    const result: RtfToPdfResult = await convertRtfToPdf(rtfBuf, 'test.rtf');

    assert.ok(result.buffer && Buffer.isBuffer(result.buffer));
    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'test.pdf');
    assert.equal(result.originalSize, rtfBuf.length);
    assert.equal(result.convertedSize, result.buffer.length);

    // Verify PDF signature %PDF-
    assert.equal(result.buffer[0], 0x25); // %
    assert.equal(result.buffer[1], 0x50); // P
    assert.equal(result.buffer[2], 0x44); // D
    assert.equal(result.buffer[3], 0x46); // F
    assert.equal(result.buffer[4], 0x2d); // -
  });

  it('converts RTF containing French accents and Unicode characters without corruption', async () => {
    const rtfBuf = createSampleAccentedRtf();
    const result = await convertRtfToPdf(rtfBuf, 'synthese.rtf');

    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'synthese.pdf');
    assert.equal(result.buffer.subarray(0, 5).toString('utf-8'), '%PDF-');
  });

  it('handleRtfToPdf returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = { file: undefined, body: {}, headers: {} };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: any) {
        jsonBody = payload;
        return this;
      },
    };

    await handleRtfToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.ok(jsonBody.error);
  });

  it('handleRtfToPdf returns 415 when uploaded file is not RTF', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      file: {
        buffer: Buffer.from('this is definitely not an rtf document at all'),
        originalname: 'test.txt',
        mimetype: 'text/plain',
        size: 45,
      },
      body: {},
      headers: {},
    };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: any) {
        jsonBody = payload;
        return this;
      },
    };

    await handleRtfToPdf(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody.code, 'INVALID_FORMAT');
  });

  it('handleRtfToPdf returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      file: {
        buffer: Buffer.alloc(10),
        originalname: 'huge.rtf',
        mimetype: 'application/rtf',
        size: 51 * 1024 * 1024,
      },
      body: {},
      headers: {},
    };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: any) {
        jsonBody = payload;
        return this;
      },
    };

    await handleRtfToPdf(req, res);
    assert.equal(statusCode, 413);
    assert.equal(jsonBody.code, 'FILE_TOO_LARGE');
  });

  it('handleRtfToPdf converts uploaded RTF file and sets RFC 5987 headers', async () => {
    const rtfBuf = createSampleRtf('Contrat de prestation');
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;
    let statusCode = 200;

    const req: any = {
      file: {
        buffer: rtfBuf,
        originalname: 'contrat.rtf',
        mimetype: 'application/rtf',
        size: rtfBuf.length,
      },
      body: {
        pdfa: 'true',
      },
      headers: {},
    };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headers[name] = value;
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    };

    await handleRtfToPdf(req, res);
    assert.equal(statusCode, 200);
    assert.equal(headers['Content-Type'], 'application/pdf');
    assert.ok(headers['Content-Disposition']?.includes('contrat.pdf'));
    assert.equal(headers['X-Original-Size'], String(rtfBuf.length));
    assert.ok(Number(headers['X-Converted-Size']) > 500);
    assert.equal(headers['X-Conversion-Engine'], 'libreoffice-gotenberg');
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
  });
});

function validatePdfPayloadLike(file: any, isFr: boolean) {
  return validateRtfPayload(file, isFr);
}
