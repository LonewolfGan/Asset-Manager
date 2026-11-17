import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import {
  buildEpubFilename,
  computeEpubStats,
  convertWordToEpub,
  handleWordToEpub,
} from './word-to-epub-handler.js';

describe('Word to EPUB High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildEpubFilename sanitizes and replaces extension with .epub', () => {
    assert.equal(buildEpubFilename('mon-manuscrit.docx'), 'mon-manuscrit.epub');
    assert.equal(buildEpubFilename('roman.doc'), 'roman.epub');
    assert.equal(buildEpubFilename('draft.v1.final.docx'), 'draft.v1.final.epub');
    assert.equal(buildEpubFilename('   '), 'document.epub');
    assert.equal(buildEpubFilename('.docx'), 'document.epub');
  });

  it('computeEpubStats accurately counts words, characters and lines', () => {
    const text = 'Premier chapitre du livre.\nVoici une deuxième phrase avec du contenu.';
    const stats = computeEpubStats(text);
    assert.equal(stats.lines, 2);
    assert.ok(stats.words >= 9);
    assert.ok(stats.characters >= 50);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertWordToEpub(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid DOCX buffer into a valid EPUB archive (PK zip header)', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'Les Étoiles du Nord', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Ceci est le premier paragraphe du chapitre introductif.' }),
                new TextRun({ text: ' La suite est tout aussi passionnante.', bold: true }),
              ],
            }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const result = await convertWordToEpub(docxBuffer, {
      filename: 'etoiles.docx',
      title: 'Les Étoiles du Nord',
      author: 'Auteur Célèbre',
    });

    assert.ok(result.epubBuffer.length > 500);
    // Magic bytes for ZIP / EPUB archive: 0x50, 0x4B, 0x03, 0x04 (PK\x03\x04)
    assert.equal(result.epubBuffer[0], 0x50);
    assert.equal(result.epubBuffer[1], 0x4b);
    assert.equal(result.epubBuffer[2], 0x03);
    assert.equal(result.epubBuffer[3], 0x04);
    assert.ok(result.rawText.includes('Les Étoiles du Nord'));
    assert.ok(result.rawText.includes('Ceci est le premier paragraphe'));
    assert.equal(result.title, 'Les Étoiles du Nord');
  });

  it('handleWordToEpub returns 400 when req.file is missing', async () => {
    const req = { file: undefined, body: {}, headers: {} } as any;
    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleWordToEpub(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handleWordToEpub returns 415 when uploaded file is not a Word document', async () => {
    const req = {
      file: {
        originalname: 'archive.tar.gz',
        mimetype: 'application/gzip',
        buffer: Buffer.from('fake binary data'),
      },
      body: {},
      headers: {},
    } as any;

    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleWordToEpub(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleWordToEpub sets Content-Type application/epub+zip and RFC 5987 headers for valid upload', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'Epub Generation API', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Testing attachment response.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'livre-test.docx',
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: docxBuffer,
      },
      body: {
        title: 'Livre de Test',
        author: 'Auteur Test',
      },
      headers: {},
    } as any;

    const res = {
      set(keyOrObj: any, val?: string) {
        if (typeof keyOrObj === 'string') {
          headers[keyOrObj.toLowerCase()] = val ?? '';
        } else {
          for (const [k, v] of Object.entries(keyOrObj)) {
            headers[k.toLowerCase()] = String(v);
          }
        }
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    } as any;

    await handleWordToEpub(req, res);

    assert.equal(headers['content-type'], 'application/epub+zip');
    assert.ok(headers['content-disposition']?.includes('livre-test.epub'));
    assert.ok(Buffer.isBuffer(sentBuffer));
    assert.equal((sentBuffer as Buffer)[0], 0x50);
    assert.equal((sentBuffer as Buffer)[1], 0x4b);
  });

  it('handleWordToEpub returns JSON with base64 EPUB when requested via Accept: application/json', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'JSON Output Test', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Verifying base64 payload.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    let jsonData: any = null;

    const req = {
      file: {
        originalname: 'manuscrit.docx',
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: docxBuffer,
      },
      body: {},
      headers: {
        accept: 'application/json',
      },
    } as any;

    const res = {
      json(data: any) {
        jsonData = data;
        return this;
      },
    } as any;

    await handleWordToEpub(req, res);

    assert.ok(jsonData !== null);
    assert.equal(jsonData.filename, 'manuscrit.epub');
    assert.ok(typeof jsonData.epubBase64 === 'string');
    assert.ok(jsonData.stats.words > 0);
  });
});
