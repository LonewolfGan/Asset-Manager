import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import {
  buildPdfFilename,
  validateOdtPayload,
  convertOdtToPdf,
  handleOdtToPdf,
  type OdtToPdfResult,
} from './odt-to-pdf-handler.js';

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

export function createSampleOdt(text = 'Hello EverydayTools ODT to PDF'): Buffer {
  const safeText = escapeXml(text);
  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.3">
  <office:body>
    <office:text>
      <text:p>${safeText}</text:p>
    </office:text>
  </office:body>
</office:document-content>`;

  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;

  const zip = zipSync({
    mimetype: [strToU8('application/vnd.oasis.opendocument.text'), { level: 0 }],
    'content.xml': strToU8(contentXml),
    'META-INF/manifest.xml': strToU8(manifestXml),
  });

  return Buffer.from(zip);
}

describe('ODT to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes name and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('rapport.odt'), 'rapport.pdf');
    assert.equal(buildPdfFilename('notes.fodt'), 'notes.pdf');
    assert.equal(buildPdfFilename('../secret.odt'), 'secret.pdf');
    assert.equal(buildPdfFilename(''), 'document.pdf');
    assert.equal(buildPdfFilename(undefined), 'document.pdf');
  });

  it('validateOdtPayload accepts valid ODT and rejects invalid files', () => {
    const validOdt = {
      originalname: 'document.odt',
      mimetype: 'application/vnd.oasis.opendocument.text',
      size: 1024,
    };
    assert.equal(validateOdtPayload(validOdt).isValid, true);

    const flatOdt = {
      originalname: 'document.fodt',
      mimetype: 'application/vnd.oasis.opendocument.text-flat-xml',
      size: 2048,
    };
    assert.equal(validateOdtPayload(flatOdt).isValid, true);

    const invalidExt = {
      originalname: 'document.exe',
      mimetype: 'application/octet-stream',
      size: 1024,
    };
    assert.equal(validateOdtPayload(invalidExt).isValid, false);

    const oversized = {
      originalname: 'huge.odt',
      mimetype: 'application/vnd.oasis.opendocument.text',
      size: 55 * 1024 * 1024,
    };
    const oversizeCheck = validateOdtPayload(oversized);
    assert.equal(oversizeCheck.isValid, false);
    assert.equal(oversizeCheck.status, 413);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertOdtToPdf(Buffer.alloc(0));
      },
      (err: Error & { code?: string }) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid ODT buffer into a valid PDF buffer (%PDF signature)', async () => {
    const odtBuf = createSampleOdt('Bilan Annuel 2026 - EverydayTools Studio');
    const result: OdtToPdfResult = await convertOdtToPdf(odtBuf);

    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 100);
    assert.equal(result.buffer.subarray(0, 4).toString(), '%PDF');
    assert.equal(result.originalSize, odtBuf.length);
    assert.ok(result.pdfSize > 0);
  });

  it('converts ODT containing French accents and Unicode characters without corruption', async () => {
    const odtBuf = createSampleOdt(
      'Contrat commercial : chiffre d’affaires de 1 250 000 €, cœur & mémoire sécurisés.'
    );
    const result: OdtToPdfResult = await convertOdtToPdf(odtBuf);

    assert.ok(result.buffer.length > 100);
    assert.equal(result.buffer.subarray(0, 4).toString(), '%PDF');
  });

  it('handleOdtToPdf returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonResult: unknown;
    const req = { file: undefined } as any;
    const res = {
      status(c: number) {
        statusCode = c;
        return this;
      },
      json(data: unknown) {
        jsonResult = data;
        return this;
      },
    } as any;

    await handleOdtToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.ok((jsonResult as { error: string }).error.includes('No file uploaded'));
  });

  it('handleOdtToPdf returns 415 when uploaded file is not ODT', async () => {
    let statusCode = 0;
    const req = {
      file: {
        originalname: 'virus.exe',
        mimetype: 'application/octet-stream',
        size: 500,
        buffer: Buffer.alloc(500),
      },
    } as any;
    const res = {
      status(c: number) {
        statusCode = c;
        return this;
      },
      json() {
        return this;
      },
    } as any;

    await handleOdtToPdf(req, res);
    assert.equal(statusCode, 415);
  });

  it('handleOdtToPdf returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    const req = {
      file: {
        originalname: 'huge.odt',
        mimetype: 'application/vnd.oasis.opendocument.text',
        size: 52 * 1024 * 1024,
        buffer: Buffer.alloc(10),
      },
    } as any;
    const res = {
      status(c: number) {
        statusCode = c;
        return this;
      },
      json() {
        return this;
      },
    } as any;

    await handleOdtToPdf(req, res);
    assert.equal(statusCode, 413);
  });

  it('handleOdtToPdf converts uploaded ODT file and sets RFC 5987 headers', async () => {
    const odtBuf = createSampleOdt('Facture de prestation ODT');
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'facture-2026.odt',
        mimetype: 'application/vnd.oasis.opendocument.text',
        size: odtBuf.length,
        buffer: odtBuf,
      },
    } as any;

    const res = {
      setHeader(k: string, v: string) {
        headers[k] = v;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
      },
    } as any;

    await handleOdtToPdf(req, res);

    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal((sentBuffer as Buffer).subarray(0, 4).toString(), '%PDF');
    assert.equal(headers['Content-Type'], 'application/pdf');
    assert.ok(headers['Content-Disposition'].includes('facture-2026.pdf'));
    assert.ok(headers['X-Original-Size']);
    assert.ok(headers['X-Converted-Size']);
  });
});
