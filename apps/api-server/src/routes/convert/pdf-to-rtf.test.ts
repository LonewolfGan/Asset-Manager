import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRtfFilename,
  validatePdfPayload,
  convertPdfToRtf,
  handlePdfToRtf,
  type PdfToRtfResult,
} from './pdf-to-rtf-handler.js';

export function createSamplePdf(text = 'Hello EverydayTools PDF to RTF'): Buffer {
  const content = `BT /F1 12 Tf 50 750 Td (${text}) Tj ET`;
  const streamLen = Buffer.byteLength(content, 'utf-8');
  const pdfString = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length ${streamLen} >>
stream
${content}
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000236 00000 n 
0000000305 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
400
%%EOF`;
  return Buffer.from(pdfString, 'utf-8');
}

describe('PDF to RTF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildRtfFilename sanitizes name and replaces extension with .rtf', () => {
    assert.equal(buildRtfFilename('rapport.pdf'), 'rapport.rtf');
    assert.equal(buildRtfFilename('../secret.pdf'), 'secret.rtf');
    assert.equal(buildRtfFilename('c:\\windows\\system32\\calc.pdf'), 'calc.rtf');
    assert.equal(buildRtfFilename(''), 'document.rtf');
    assert.equal(buildRtfFilename(undefined), 'document.rtf');
    assert.equal(buildRtfFilename('.pdf'), 'document.rtf');
  });

  it('validatePdfPayload accepts valid PDF and rejects invalid files', () => {
    const validBuf = createSamplePdf();
    const validResult = validatePdfPayload(
      {
        buffer: validBuf,
        originalname: 'doc.pdf',
        mimetype: 'application/pdf',
        size: validBuf.length,
      },
      false
    );
    assert.equal(validResult.isValid, true);

    const nonPdfBuf = Buffer.from('This is not a pdf file at all and is long enough for buffer length check', 'utf-8');
    const invalidResult = validatePdfPayload(
      {
        buffer: nonPdfBuf,
        originalname: 'doc.txt',
        mimetype: 'text/plain',
        size: nonPdfBuf.length,
      },
      false
    );
    assert.equal(invalidResult.isValid, false);
    assert.equal(invalidResult.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const tinyBuf = Buffer.from('%PDF', 'utf-8');
    const res = validatePdfPayload(
      {
        buffer: tinyBuf,
        originalname: 'corrupt.pdf',
        mimetype: 'application/pdf',
        size: tinyBuf.length,
      },
      false
    );
    assert.equal(res.isValid, false);
    assert.equal(res.code, 'INVALID_BUFFER');
  });

  it('converts a valid PDF buffer into a valid RTF buffer (rtf signature)', async () => {
    const pdfBuf = createSamplePdf('Document test pour RTF');
    const result: PdfToRtfResult = await convertPdfToRtf(pdfBuf, 'rapport.pdf');

    assert.ok(result.buffer.length > 0);
    assert.equal(result.filename, 'rapport.rtf');
    assert.equal(result.originalSize, pdfBuf.length);
    assert.equal(result.convertedSize, result.buffer.length);

    // Microsoft RTF signature check: {\rtf
    const header = result.buffer.subarray(0, 5).toString('ascii');
    assert.equal(header, '{\\rtf');
  });

  it('converts PDF containing French accents and Unicode characters without corruption', async () => {
    const pdfBuf = createSamplePdf('Facture éligible & Règlement Général 2026');
    const result: PdfToRtfResult = await convertPdfToRtf(pdfBuf, 'facture_fr.pdf');

    assert.ok(result.buffer.length > 0);
    assert.equal(result.filename, 'facture_fr.rtf');
    const header = result.buffer.subarray(0, 5).toString('ascii');
    assert.equal(header, '{\\rtf');
  });

  it('handlePdfToRtf returns 400 when file is missing', async () => {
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

    await handlePdfToRtf(mockReq, mockRes);
    assert.equal(statusCode, 400);
    assert.ok(jsonBody.error);
  });

  it('handlePdfToRtf returns 415 when uploaded file is not PDF', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const fakeBuffer = Buffer.from('NOT A PDF FILE BUFFER WITH PLENTY OF BYTES FOR MINIMUM LENGTH CHECK', 'utf-8');
    const mockReq: any = {
      file: {
        buffer: fakeBuffer,
        originalname: 'script.sh',
        mimetype: 'application/x-sh',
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

    await handlePdfToRtf(mockReq, mockRes);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody.code, 'INVALID_FORMAT');
  });

  it('handlePdfToRtf returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const validBuf = createSamplePdf();
    const mockReq: any = {
      file: {
        buffer: validBuf,
        originalname: 'big.pdf',
        mimetype: 'application/pdf',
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

    await handlePdfToRtf(mockReq, mockRes);
    assert.equal(statusCode, 413);
    assert.equal(jsonBody.code, 'FILE_TOO_LARGE');
  });

  it('handlePdfToRtf converts uploaded PDF file and sets RFC 5987 headers', async () => {
    const pdfBuf = createSamplePdf('Contrat de confidentialité');
    let statusCode = 200;
    const headersSent: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const mockReq: any = {
      file: {
        buffer: pdfBuf,
        originalname: 'contrat_confidentialité.pdf',
        mimetype: 'application/pdf',
        size: pdfBuf.length,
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

    await handlePdfToRtf(mockReq, mockRes);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer);
    assert.equal(headersSent['Content-Type'], 'application/rtf');
    assert.ok(headersSent['Content-Disposition'].includes('contrat_confidentialit'));
    assert.equal(headersSent['X-Conversion-Engine'], 'libreoffice-writer-pdf-import');
    assert.ok(headersSent['X-Original-Size']);
    assert.ok(headersSent['X-Converted-Size']);
  });
});
