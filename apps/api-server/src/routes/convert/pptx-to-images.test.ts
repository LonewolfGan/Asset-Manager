import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import type { Request, Response } from 'express';
import {
  buildZipFilename,
  validatePptxPayload,
  convertPptxToImages,
  handlePptxToImages,
  MAX_PPTX_FILE_SIZE,
} from './pptx-to-images-handler.js';

export function createSampleMultiSlidePptx(): Buffer {
  const pyCode = `
import pptx, io, sys
p = pptx.Presentation()
s1 = p.slides.add_slide(p.slide_layouts[0])
s1.shapes.title.text = "Diapositive 1 : Stratégie & Ambition"
s2 = p.slides.add_slide(p.slide_layouts[1])
s2.shapes.title.text = "Diapositive 2 : Résultats Trimestriels"
b = io.BytesIO()
p.save(b)
sys.stdout.buffer.write(b.getvalue())
`;
  return execSync('python3', { input: pyCode, maxBuffer: 10 * 1024 * 1024 });
}

describe('PPTX to Images High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildZipFilename sanitizes name and replaces extension with _slides.zip', () => {
    assert.equal(buildZipFilename('diapositives.pptx'), 'diapositives_slides.zip');
    assert.equal(buildZipFilename('presentation_2026.ppt'), 'presentation_2026_slides.zip');
    assert.equal(buildZipFilename('../../../etc/passwd.pptx'), 'passwd_slides.zip');
    assert.equal(buildZipFilename(''), 'presentation_slides.zip');
    assert.equal(buildZipFilename(undefined), 'presentation_slides.zip');
  });

  it('validatePptxPayload accepts valid PPTX and rejects invalid files', () => {
    const validBuffer = createSampleMultiSlidePptx();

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

  it('converts a multi-slide PPTX into a valid ZIP archive containing PNG slide images', async () => {
    const samplePptx = createSampleMultiSlidePptx();
    const result = await convertPptxToImages(samplePptx, 'deck.pptx', { format: 'png', dpi: 150 });

    assert.ok(result.buffer);
    assert.ok(result.buffer.length > 500);
    assert.equal(result.filename, 'deck_slides.zip');
    assert.equal(result.originalSize, samplePptx.length);
    assert.equal(result.convertedSize, result.buffer.length);
    assert.equal(result.slideCount, 2);
    assert.equal(result.format, 'png');

    // Verify ZIP magic bytes PK\x03\x04
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
  });

  it('supports JPEG format and custom resolution', async () => {
    const samplePptx = createSampleMultiSlidePptx();
    const result = await convertPptxToImages(samplePptx, 'photos.pptx', { format: 'jpeg', dpi: 150 });

    assert.ok(result.buffer.length > 500);
    assert.equal(result.slideCount, 2);
    assert.equal(result.format, 'jpg');
    assert.equal(result.buffer[0], 0x50);
    assert.equal(result.buffer[1], 0x4b);
  });

  it('handlePptxToImages returns 400 when file is missing', async () => {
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

    await handlePptxToImages(req, res);

    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handlePptxToImages returns 415 when uploaded file is not PPTX', async () => {
    let statusCode = 0;
    let jsonBody: any = null;

    const req = {
      file: {
        buffer: Buffer.alloc(200, 0x41),
        originalname: 'binary.bin',
        mimetype: 'application/octet-stream',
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

    await handlePptxToImages(req, res);

    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'INVALID_SIGNATURE');
  });

  it('handlePptxToImages returns 413 when file exceeds 50MB ceiling', async () => {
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

    await handlePptxToImages(req, res);

    assert.equal(statusCode, 413);
    assert.equal(jsonBody?.code, 'PAYLOAD_TOO_LARGE');
  });

  it('handlePptxToImages converts uploaded PPTX file and sets RFC 5987 headers', async () => {
    let statusCode = 0;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const pptxBuffer = createSampleMultiSlidePptx();

    const req = {
      file: {
        buffer: pptxBuffer,
        originalname: 'présentation_images.pptx',
        mimetype: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      },
      headers: { 'accept-language': 'fr-FR' },
      query: { format: 'png', dpi: '150' },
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

    await handlePptxToImages(req, res);

    assert.equal(statusCode, 200);
    assert.equal(headers['content-type'], 'application/zip');
    assert.ok(headers['content-disposition']?.includes('filename*=UTF-8\'\'pr%C3%A9sentation_images_slides.zip'));
    assert.equal(headers['x-conversion-engine'], 'vector-presentation-images-engine');
    assert.equal(headers['x-output-format'], 'png');
    assert.equal(headers['x-output-dpi'], '150');
    assert.equal(headers['x-slide-count'], '2');
    assert.ok(sentBuffer !== null);
    assert.equal((sentBuffer as unknown as Buffer)[0], 0x50);
    assert.equal((sentBuffer as unknown as Buffer)[1], 0x4b);
  });
});
