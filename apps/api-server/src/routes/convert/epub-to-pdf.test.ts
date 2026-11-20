import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import { zipSync, strToU8 } from 'fflate';
import {
  buildPdfFilename,
  validateEpubPayload,
  convertEpubBufferToPdf,
  handleEpubToPdf,
} from './epub-to-pdf-handler.js';

function createMockEpubBuffer(title = 'Test Book', content = 'Contenu avec accents: é, è, à, ç.'): Buffer {
  const zipped = zipSync({
    'mimetype': [strToU8('application/epub+zip'), { level: 0 }],
    'META-INF/container.xml': strToU8(
      '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    ),
    'OEBPS/content.opf': strToU8(
      `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title><dc:creator>EverydayTools</dc:creator><dc:identifier id="BookId">urn:uuid:12345</dc:identifier></metadata><manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="ch1"/></spine></package>`
    ),
    'OEBPS/ch1.xhtml': strToU8(
      `<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><body><h1>${title}</h1><p>${content}</p></body></html>`
    ),
  });
  return Buffer.from(zipped);
}

describe('EPUB to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes name and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('livre.epub'), 'livre.pdf');
    assert.equal(buildPdfFilename('ROMAN.EPUB'), 'ROMAN.pdf');
    assert.equal(buildPdfFilename('../../../etc/passwd.epub'), 'passwd.pdf');
    assert.equal(buildPdfFilename('...hidden.epub'), 'hidden.pdf');
    assert.equal(buildPdfFilename('   '), 'document.pdf');
    assert.equal(buildPdfFilename(undefined), 'document.pdf');
  });

  it('validateEpubPayload accepts valid EPUB and rejects invalid files', () => {
    const validEpub = createMockEpubBuffer();
    const res = validateEpubPayload({
      buffer: validEpub,
      originalname: 'roman.epub',
      mimetype: 'application/epub+zip',
      size: validEpub.length,
    });
    assert.equal(res.isValid, true);

    const invalidExt = validateEpubPayload({
      buffer: Buffer.from('plain text'),
      originalname: 'document.txt',
      mimetype: 'text/plain',
      size: 10,
    });
    assert.equal(invalidExt.isValid, false);
    assert.equal(invalidExt.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const res = validateEpubPayload({
      buffer: Buffer.alloc(10),
      originalname: 'empty.epub',
      mimetype: 'application/epub+zip',
      size: 10,
    });
    assert.equal(res.isValid, false);
    assert.equal(res.code, 'CORRUPT_PAYLOAD');
  });

  it('converts a valid EPUB buffer into a valid PDF buffer (%PDF signature)', async () => {
    const epubBuffer = createMockEpubBuffer('Le Rouge et le Noir', 'Un chef-d’œuvre littéraire.');
    const result = await convertEpubBufferToPdf(epubBuffer, 'le-rouge-et-le-noir.epub');

    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 500);
    // PDF Magic signature %PDF-
    assert.equal(result.buffer[0], 0x25); // %
    assert.equal(result.buffer[1], 0x50); // P
    assert.equal(result.buffer[2], 0x44); // D
    assert.equal(result.buffer[3], 0x46); // F
    assert.equal(result.filename, 'le-rouge-et-le-noir.pdf');
    assert.ok(result.pageCount >= 1);
  });

  it('converts EPUB containing French accents and Unicode characters without corruption', async () => {
    const unicodeText = 'Éléphant en colère près de la forêt d’Aïn Sefra — 100€ & 42°C';
    const epubBuffer = createMockEpubBuffer('Titre Épicé', unicodeText);
    const result = await convertEpubBufferToPdf(epubBuffer, 'unicode_book.epub');

    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'unicode_book.pdf');
    assert.ok(result.pageCount >= 1);
  });

  it('handleEpubToPdf returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonResponse: any = null;

    const req = {
      file: undefined,
      query: {},
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonResponse = data;
        return this;
      },
    } as unknown as Response;

    await handleEpubToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonResponse.code, 'NO_FILE');
  });

  it('handleEpubToPdf returns 415 when uploaded file is not EPUB', async () => {
    let statusCode = 0;
    let jsonResponse: any = null;

    const req = {
      file: {
        buffer: Buffer.from('Not a zip or epub file at all'),
        originalname: 'script.js',
        mimetype: 'application/javascript',
        size: 28,
      },
      query: {},
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonResponse = data;
        return this;
      },
    } as unknown as Response;

    await handleEpubToPdf(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonResponse.code, 'INVALID_FORMAT');
  });

  it('handleEpubToPdf returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonResponse: any = null;

    const req = {
      file: {
        buffer: Buffer.alloc(100),
        originalname: 'huge.epub',
        mimetype: 'application/epub+zip',
        size: 55 * 1024 * 1024,
      },
      query: {},
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonResponse = data;
        return this;
      },
    } as unknown as Response;

    await handleEpubToPdf(req, res);
    assert.equal(statusCode, 413);
    assert.equal(jsonResponse.code, 'FILE_TOO_LARGE');
  });

  it('handleEpubToPdf converts uploaded EPUB file and sets RFC 5987 headers', async () => {
    const validEpub = createMockEpubBuffer('Poèmes Choisis', 'Voici des fruits, des fleurs, des feuilles et des branches.');
    let statusCode = 200;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        buffer: validEpub,
        originalname: 'poèmes_choisis.epub',
        mimetype: 'application/epub+zip',
        size: validEpub.length,
      },
      query: { isFr: 'true' },
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = value;
        return this;
      },
      send(data: Buffer) {
        sentBuffer = data;
        return this;
      },
    } as unknown as Response;

    await handleEpubToPdf(req, res);

    assert.equal(statusCode, 200);
    assert.equal(headers['content-type'], 'application/pdf');
    assert.ok(headers['content-disposition']?.includes('filename*=UTF-8\'\'po%C3%A8mes_choisis.pdf'));
    assert.equal(headers['x-conversion-engine'], 'pymupdf-2.0');
    assert.ok(headers['x-pdf-page-count'] !== undefined);
    assert.ok(sentBuffer !== null);
    assert.equal(sentBuffer![0], 0x25); // %
    assert.equal(sentBuffer![1], 0x50); // P
    assert.equal(sentBuffer![2], 0x44); // D
    assert.equal(sentBuffer![3], 0x46); // F
  });
});
