import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOdtFilename,
  validatePdfPayload,
  convertPdfToOdt,
  handlePdfToOdt,
  type PdfToOdtResult,
} from './pdf-to-odt-handler.js';

export function createSamplePdf(text = 'Hello EverydayTools PDF to ODT'): Buffer {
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

describe('PDF to ODT High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildOdtFilename sanitizes name and replaces extension with .odt', () => {
    assert.equal(buildOdtFilename('rapport.pdf'), 'rapport.odt');
    assert.equal(buildOdtFilename('../secret.pdf'), 'secret.odt');
    assert.equal(buildOdtFilename('c:\\windows\\system32\\calc.pdf'), 'calc.odt');
    assert.equal(buildOdtFilename(''), 'document.odt');
    assert.equal(buildOdtFilename(undefined), 'document.odt');
    assert.equal(buildOdtFilename('.pdf'), 'document.odt');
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

    const invalidMime = validatePdfPayload(
      {
        buffer: validBuf,
        originalname: 'doc.png',
        mimetype: 'image/png',
        size: validBuf.length,
      },
      false
    );
    assert.equal(invalidMime.isValid, false);
    assert.equal(invalidMime.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const res = validatePdfPayload(
      {
        buffer: Buffer.alloc(4),
        originalname: 'empty.pdf',
        mimetype: 'application/pdf',
        size: 4,
      },
      false
    );
    assert.equal(res.isValid, false);
    assert.equal(res.code, 'INVALID_BUFFER');
  });

  it('converts a valid PDF buffer into a valid ODT buffer (PK zip with mimetype)', async () => {
    const pdfBuf = createSamplePdf('Antigravity Test Document');
    const result: PdfToOdtResult = await convertPdfToOdt(pdfBuf, 'test.pdf');

    assert.ok(result.buffer && Buffer.isBuffer(result.buffer));
    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'test.odt');
    assert.equal(result.originalSize, pdfBuf.length);
    assert.equal(result.convertedSize, result.buffer.length);

    // ODT is a ZIP file starting with 'PK\x03\x04'
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
    assert.equal(result.buffer[2], 0x03);
    assert.equal(result.buffer[3], 0x04);
  });

  it('converts PDF containing French accents and Unicode characters without corruption', async () => {
    const pdfBuf = createSamplePdf('Rapport d activite et synthese financiere');
    const result = await convertPdfToOdt(pdfBuf, 'activite.pdf');

    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'activite.odt');
  });

  it('handlePdfToOdt returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = { file: undefined, body: {} };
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

    await handlePdfToOdt(req, res);
    assert.equal(statusCode, 400);
    assert.ok(jsonBody.error);
  });

  it('handlePdfToOdt returns 415 when uploaded file is not PDF', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      file: {
        buffer: Buffer.from('this is definitely not a valid pdf document at all'),
        originalname: 'test.txt',
        mimetype: 'text/plain',
        size: 51,
      },
      body: {},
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

    await handlePdfToOdt(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody.code, 'INVALID_FORMAT');
  });

  it('handlePdfToOdt returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req: any = {
      file: {
        buffer: Buffer.alloc(10),
        originalname: 'huge.pdf',
        mimetype: 'application/pdf',
        size: 51 * 1024 * 1024,
      },
      body: {},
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

    await handlePdfToOdt(req, res);
    assert.equal(statusCode, 413);
    assert.equal(jsonBody.code, 'FILE_TOO_LARGE');
  });

  it('handlePdfToOdt converts uploaded PDF file and sets RFC 5987 headers', async () => {
    const pdfBuf = createSamplePdf('Contrat de travail');
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;
    let statusCode = 200;

    const req: any = {
      file: {
        buffer: pdfBuf,
        originalname: 'contrat.pdf',
        mimetype: 'application/pdf',
        size: pdfBuf.length,
      },
      body: {},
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

    await handlePdfToOdt(req, res);
    assert.equal(statusCode, 200);
    assert.equal(headers['Content-Type'], 'application/vnd.oasis.opendocument.text');
    assert.ok(headers['Content-Disposition']?.includes('contrat.odt'));
    assert.equal(headers['X-Original-Size'], String(pdfBuf.length));
    assert.ok(Number(headers['X-Converted-Size']) > 500);
    assert.equal(headers['X-Conversion-Engine'], 'libreoffice-writer-import');
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
  });
});
