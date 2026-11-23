import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createImageCropEngine,
  type ImageCropMetadata,
  type ImageCropExecuteOptions,
} from '@/engine/engines/image-crop-engine';
import * as logicModule from '@/lib/image-crop-logic';

describe('imageCropEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const validCrop = { x: 10, y: 10, w: 200, h: 150 };

  it('validates conforming image files and dimensions', async () => {
    const engine = createImageCropEngine({ crop: validCrop });
    const validFile = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });
    const isValid = await engine.validate(validFile);
    expect(isValid).toBe(true);
  });

  it('rejects unsupported file types', async () => {
    const engine = createImageCropEngine({ crop: validCrop });
    const pdfFile = new File(['mock content'], 'doc.pdf', { type: 'application/pdf' });
    const isValid = await engine.validate(pdfFile);
    expect(isValid).toBe(false);
  });

  it('rejects oversized files exceeding 50 MB', async () => {
    const engine = createImageCropEngine({ crop: validCrop });
    const hugeFile = new File(['mock content'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(hugeFile, 'size', { value: 60 * 1024 * 1024 });
    const isValid = await engine.validate(hugeFile);
    expect(isValid).toBe(false);
  });

  it('rejects invalid or non-finite crop rectangles', async () => {
    const engine = createImageCropEngine({ crop: { x: 0, y: 0, w: -10, h: 100 } });
    const validFile = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });
    const isValid = await engine.validate(validFile);
    expect(isValid).toBe(false);
  });

  it('aborts execution when signal is already cancelled', async () => {
    const engine = createImageCropEngine({ crop: validCrop });
    const file = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });
    const ac = new AbortController();
    ac.abort();

    await expect(engine.execute(file, { signal: ac.signal })).rejects.toThrow(
      /aborted/i
    );
  });

  it('executes in browser when Canvas 2D crop succeeds', async () => {
    const mockBlob = new Blob(['cropped bytes'], { type: 'image/jpeg' });
    vi.spyOn(logicModule, 'cropImageInBrowser').mockResolvedValue(mockBlob);

    const progressSpy = vi.fn();
    const engine = createImageCropEngine({ crop: validCrop, isFr: true });
    const file = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });

    const result = await engine.execute(file, { onProgress: progressSpy });
    expect(result.data).toBe(mockBlob);
    expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: expect.any(Number) }));
    expect(engine.lastMetadata).toEqual({
      finalW: 200,
      finalH: 150,
      sizeBefore: file.size,
      sizeAfter: mockBlob.size,
      filename: 'photo_cropped.jpg',
    });
  });

  it('falls back to server API when in-browser canvas crop fails', async () => {
    vi.spyOn(logicModule, 'cropImageInBrowser').mockRejectedValue(
      new Error('Canvas 2D unavailable in headless')
    );

    const serverBlob = new Blob(['server cropped data'], { type: 'image/png' });
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(serverBlob),
    } as unknown as Response);

    const engine = createImageCropEngine({ crop: validCrop, isFr: false });
    const file = new File(['mock content'], 'photo.png', { type: 'image/png' });

    const result = await engine.execute(file);
    expect(result.data).toBe(serverBlob);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/tools/image-crop'),
      expect.objectContaining({ method: 'POST' })
    );
    expect(engine.lastMetadata?.finalW).toBe(200);
    expect(engine.lastMetadata?.finalH).toBe(150);
  });

  it('sanitizes server and internal errors without technical leaks', async () => {
    vi.spyOn(logicModule, 'cropImageInBrowser').mockRejectedValue(
      new Error('Canvas failed')
    );

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'sharp extract_area segmentation fault in libvips' }),
    } as unknown as Response);

    const engine = createImageCropEngine({ crop: validCrop, isFr: true });
    const file = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });

    await expect(engine.execute(file)).rejects.toThrow(
      'Une erreur interne est survenue lors du recadrage.'
    );
  });
});
