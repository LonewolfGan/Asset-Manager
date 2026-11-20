import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import type { Request, Response } from 'express';
import {
  buildPdfFilename,
  validatePptxPayload,
  convertPptxToPdf,
  handlePptxToPdf,
  MAX_PPTX_FILE_SIZE,
} from './pptx-to-pdf-handler.js';

export function createSamplePptx(title = 'EverydayTools Présentation Test'): Buffer {
  const pyCode = `
import pptx, io, sys
p = pptx.Presentation()
s = p.slides.add_slide(p.slide_layouts[0])
s.shapes.title.text = """${title}"""
b = io.BytesIO()
p.save(b)
sys.stdout.buffer.write(b.getvalue())
`;
  return execSync('python3', { input: pyCode, maxBuffer: 10 * 1024 * 1024 });
}

describe('PPTX to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes name and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('diapositives.pptx'), 'diapositives.pdf');
    assert.equal(buildPdfFilename('presentation_2026.ppt'), 'presentation_2026.pdf');
    assert.equal(buildPdfFilename('../../../etc/passwd.pptx'), 'passwd.pdf');
    assert.equal(buildPdfFilename(''), 'presentation.pdf');
    assert.equal(buildPdfFilename(undefined), 'presentation.pdf');
  });

  it('validatePptxPayload accepts valid PPTX and rejects invalid files', () => {
    const validBuffer = createSamplePptx();

    const validResult = validatePptxPayload(
      validBuffer,
      'diaporama.pptx',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
    assert.equal(validResult.isValid, true);

    const invalidExtResult = validatePptxPayload(
      validBuffer,
      'document.exe',
      'application/x-msdownload'
    );
    assert.equal(invalidExtResult.isValid, false);
    assert.equal(invalidExtResult.code, 'INVALID_FORMAT');
  });

  it('rejects empty or under-sized buffer with descriptive error', () => {
    const emptyBuffer = Buffer.alloc(10);
    const result = validatePptxPayload(emptyBuffer, 'test.pptx');
    assert.equal(result.isValid, false);
    assert.equal(result.code, 'CORRUPT_PAYLOAD');
  });

  it('rejects files exceeding 50MB ceiling with PAYLOAD_TOO_LARGE', () => {
    const largeBuffer = Buffer.alloc(MAX_PPTX_FILE_SIZE + 1024);
    largeBuffer[0] = 0x50;
    largeBuffer[1] = 0x4b;
    const result = validatePptxPayload(largeBuffer, 'large.pptx');
    assert.equal(result.isValid, false);
    assert.equal(result.code, 'PAYLOAD_TOO_LARGE');
  });

  it('converts a valid PPTX buffer into a valid PDF (PDF signature)', async () => {
    const samplePptx = createSamplePptx('Présentation d\'Équipe 2026');
    const result = await convertPptxToPdf(samplePptx, 'equipe.pptx');

    assert.ok(result.buffer);
    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'equipe.pdf');
    assert.equal(result.originalSize, samplePptx.length);
    assert.equal(result.convertedSize, result.buffer.length);
    assert.equal(result.slideCount, 1);

    // Verify PDF header %PDF-1.
    const pdfHeader = result.buffer.subarray(0, 5).toString('ascii');
    assert.equal(pdfHeader, '%PDF-');
  });

  it('converts PPTX containing French accents and Unicode characters without corruption', async () => {
    const samplePptx = createSamplePptx('Stratégie & Développement International — Événements');
    const result = await convertPptxToPdf(samplePptx, 'stratégie.pptx');

    assert.ok(result.buffer.length > 500);
    const pdfHeader = result.buffer.subarray(0, 5).toString('ascii');
    assert.equal(pdfHeader, '%PDF-');
    assert.equal(result.filename, 'stratégie.pdf');
  });

  it('handlePptxToPdf returns 400 when file is missing', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req = {
      file: undefined,
      headers: { 'accept-language': 'fr' },
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    } as unknown as Response;

    await handlePptxToPdf(req, res);

    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handlePptxToPdf returns 415 when uploaded file is not PPTX', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req = {
      file: {
        buffer: Buffer.from('NOT A PPTX FILE CONTENT THAT IS VALID'),
        originalname: 'script.sh',
        mimetype: 'application/x-sh',
      },
      headers: { 'accept-language': 'en' },
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    } as unknown as Response;

    await handlePptxToPdf(req, res);

    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'INVALID_FORMAT');
  });

  it('handlePptxToPdf returns 413 when file exceeds 50MB ceiling', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const oversizedBuffer = Buffer.alloc(MAX_PPTX_FILE_SIZE + 2048);
    oversizedBuffer[0] = 0x50;
    oversizedBuffer[1] = 0x4b;

    const req = {
      file: {
        buffer: oversizedBuffer,
        originalname: 'huge_deck.pptx',
        mimetype: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      },
      headers: { 'accept-language': 'fr' },
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
        jsonBody = body;
        return this;
      },
    } as unknown as Response;

    await handlePptxToPdf(req, res);

    assert.equal(statusCode, 413);
    assert.equal(jsonBody?.code, 'PAYLOAD_TOO_LARGE');
  });

  it('handlePptxToPdf converts uploaded PPTX file and sets RFC 5987 headers', async () => {
    let statusCode = 0;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const pptxBuffer = createSamplePptx('Présentation Trimestrielle Q4');

    const req = {
      file: {
        buffer: pptxBuffer,
        originalname: 'présentation_q4.pptx',
        mimetype: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      },
      headers: { 'accept-language': 'fr-FR' },
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: any) {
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

    await handlePptxToPdf(req, res);

    assert.equal(statusCode, 200);
    assert.equal(headers['content-type'], 'application/pdf');
    assert.ok(headers['content-disposition']?.includes('filename*=UTF-8\'\'pr%C3%A9sentation_q4.pdf'));
    assert.equal(headers['x-conversion-engine'], 'vector-presentation-pdf-engine');
    assert.equal(headers['x-slide-count'], '1');
    assert.ok(sentBuffer !== null);
    assert.equal((sentBuffer as unknown as Buffer).subarray(0, 5).toString('ascii'), '%PDF-');
  });
});
