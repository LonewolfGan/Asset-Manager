import { test, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response } from 'express';
import { zipSync, strToU8 } from 'fflate';
import {
  buildWordFilename,
  validateEpubPayload,
  convertEpubBufferToWord,
  handleEpubToWord,
} from './epub-to-word-handler.js';

function createMockEpubBuffer(title = 'Roman Test', content = 'Contenu avec accents: é, è, à, ç, û.'): Buffer {
  const zipped = zipSync({
    'mimetype': [strToU8('application/epub+zip'), { level: 0 }],
    'META-INF/container.xml': strToU8(
      '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    ),
    'OEBPS/content.opf': strToU8(
      `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${title}</dc:title><dc:creator>Alexandre Dumas</dc:creator><dc:identifier id="BookId">urn:uuid:12345</dc:identifier></metadata><manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="ch1"/></spine></package>`
    ),
    'OEBPS/ch1.xhtml': strToU8(
      `<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><body><h1>${title}</h1><p>${content}</p></body></html>`
    ),
  });
  return Buffer.from(zipped);
}

describe('EPUB to Word High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildWordFilename sanitizes name and replaces extension with .docx', () => {
    assert.equal(buildWordFilename('manuscrit.epub'), 'manuscrit.docx');
    assert.equal(buildWordFilename('EBOOK.EPUB'), 'EBOOK.docx');
    assert.equal(buildWordFilename('../../../etc/passwd.epub'), 'passwd.docx');
    assert.equal(buildWordFilename('...hidden.epub'), 'hidden.docx');
    assert.equal(buildWordFilename('   '), 'document.docx');
    assert.equal(buildWordFilename(undefined), 'document.docx');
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
      buffer: Buffer.from('plain text that is long enough to exceed threshold'),
      originalname: 'document.txt',
      mimetype: 'text/plain',
      size: 55,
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

  it('converts a valid EPUB buffer into a valid DOCX buffer (PK signature)', async () => {
    const epubBuffer = createMockEpubBuffer('Le Comte de Monte-Cristo', 'Un trésor inestimable.');
    const result = await convertEpubBufferToWord(epubBuffer, 'monte-cristo.epub');

    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 500);
    // DOCX OpenXML Zip Magic signature PK\x03\x04
    assert.equal(result.buffer[0], 0x50); // P
    assert.equal(result.buffer[1], 0x4b); // K
    assert.equal(result.buffer[2], 0x03);
    assert.equal(result.buffer[3], 0x04);
    assert.equal(result.filename, 'monte-cristo.docx');
    assert.equal(result.title, 'Le Comte de Monte-Cristo');
  });

  it('converts EPUB containing French accents and Unicode characters without corruption', async () => {
    const unicodeText = 'Élévation poétique : forêt boréale, rivière d’argent & 100€';
    const epubBuffer = createMockEpubBuffer('Titre Épicé', unicodeText);
    const result = await convertEpubBufferToWord(epubBuffer, 'unicode_book.epub');

    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'unicode_book.docx');
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
  });

  it('handleEpubToWord returns 400 when file is missing', async () => {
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

    await handleEpubToWord(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonResponse.code, 'NO_FILE');
  });

  it('handleEpubToWord returns 415 when uploaded file is not EPUB', async () => {
    let statusCode = 0;
    let jsonResponse: any = null;

    const req = {
      file: {
        buffer: Buffer.from('Not a zip or epub file at all but with sufficient length for testing'),
        originalname: 'script.js',
        mimetype: 'application/javascript',
        size: 70,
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

    await handleEpubToWord(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonResponse.code, 'INVALID_FORMAT');
  });

  it('handleEpubToWord returns 413 when file exceeds 50MB ceiling', async () => {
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

    await handleEpubToWord(req, res);
    assert.equal(statusCode, 413);
    assert.equal(jsonResponse.code, 'FILE_TOO_LARGE');
  });

  it('handleEpubToWord converts uploaded EPUB file and sets RFC 5987 headers', async () => {
    const validEpub = createMockEpubBuffer('Mémoires d’un Éléphant', 'Chapitre préliminaire en français.');
    let statusCode = 200;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        buffer: validEpub,
        originalname: 'mémoires_elephant.epub',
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

    await handleEpubToWord(req, res);

    assert.equal(statusCode, 200);
    assert.equal(
      headers['content-type'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    assert.ok(headers['content-disposition']?.includes('filename*=UTF-8\'\'m%C3%A9moires_elephant.docx'));
    assert.equal(headers['x-conversion-engine'], 'document-engine-epub-spine');
    assert.ok(headers['x-book-title'] !== undefined);
    assert.ok(sentBuffer !== null);
    assert.equal(sentBuffer![0], 0x50); // P
    assert.equal(sentBuffer![1], 0x4b); // K
  });
});
