import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createFlipRotateEngine,
  type FlipRotateExecuteOptions,
  type FlipRotateMetadata,
} from '@/engine/engines/flip-rotate-engine';
import * as logicModule from '@/lib/flip-rotate-logic';

describe('flipRotateEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const validOptions: FlipRotateExecuteOptions = {
    rotation: 90,
    flipH: false,
    flipV: false,
    outputFormat: 'image/png',
  };

  it('validates conforming image files and options', async () => {
    const engine = createFlipRotateEngine(validOptions);
    const validFile = new File(['mock content'], 'sample.jpg', { type: 'image/jpeg' });
    const isValid = await engine.validate(validFile);
    expect(isValid).toBe(true);
  });

  it('rejects unsupported file formats', async () => {
    const engine = createFlipRotateEngine(validOptions);
    const pdfFile = new File(['mock content'], 'doc.pdf', { type: 'application/pdf' });
    const isValid = await engine.validate(pdfFile);
    expect(isValid).toBe(false);
  });

  it('rejects oversized files exceeding 50 MB', async () => {
    const engine = createFlipRotateEngine(validOptions);
    const hugeFile = new File(['mock content'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(hugeFile, 'size', { value: 60 * 1024 * 1024 });
    const isValid = await engine.validate(hugeFile);
    expect(isValid).toBe(false);
  });

  it('rejects invalid or non-finite rotation options', async () => {
    const engine = createFlipRotateEngine({ rotation: NaN });
    const file = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });
    const isValid = await engine.validate(file);
    expect(isValid).toBe(false);
  });

  it('aborts execution when signal is cancelled', async () => {
    const engine = createFlipRotateEngine(validOptions);
    const file = new File(['mock content'], 'sample.jpg', { type: 'image/jpeg' });
    const ac = new AbortController();
    ac.abort();

    await expect(engine.execute(file, { signal: ac.signal })).rejects.toThrow(
      /aborted/i
    );
  });

  it('executes in browser when Canvas 2D flip & rotate succeeds', async () => {
    const mockBlob = new Blob(['browser rotated content'], { type: 'image/png' });
    vi.spyOn(logicModule, 'flipRotateImageInBrowser').mockResolvedValue(mockBlob);

    const progressSpy = vi.fn();
    const engine = createFlipRotateEngine({ ...validOptions, isFr: true });
    const file = new File(['mock content'], 'sample.jpg', { type: 'image/jpeg' });

    const result = await engine.execute(file, { onProgress: progressSpy });
    expect(result.data).toBe(mockBlob);
    expect(result.filename).toBe('sample_oriented.png');
    expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: expect.any(Number) }));
    expect(engine.lastMetadata).toEqual({
      rotation: 90,
      flipH: false,
      flipV: false,
      outputFormat: 'image/png',
      sizeBefore: file.size,
      sizeAfter: mockBlob.size,
      filename: 'sample_oriented.png',
    });
  });

  it('falls back to server API when in-browser execution throws', async () => {
    vi.spyOn(logicModule, 'flipRotateImageInBrowser').mockRejectedValue(
      new Error('Canvas 2D unavailable in headless environment')
    );

    const serverBlob = new Blob(['server transformed bytes'], { type: 'image/jpeg' });
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(serverBlob),
    } as unknown as Response);

    const engine = createFlipRotateEngine({
      rotation: 180,
      flipH: true,
      flipV: false,
      outputFormat: 'image/jpeg',
      isFr: false,
    });
    const file = new File(['mock content'], 'photo.png', { type: 'image/png' });

    const result = await engine.execute(file);
    expect(result.data).toBe(serverBlob);
    expect(result.filename).toBe('photo_oriented.jpg');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/tools/flip-rotate'),
      expect.objectContaining({ method: 'POST' })
    );
    expect(engine.lastMetadata?.rotation).toBe(180);
    expect(engine.lastMetadata?.flipH).toBe(true);
  });

  it('sanitizes server and internal errors without technical leaks', async () => {
    vi.spyOn(logicModule, 'flipRotateImageInBrowser').mockRejectedValue(
      new Error('Canvas failed')
    );

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'sharp vips_affine segmentation fault in C++' }),
    } as unknown as Response);

    const engine = createFlipRotateEngine(validOptions);
    const file = new File(['mock content'], 'photo.jpg', { type: 'image/jpeg' });

    await expect(engine.execute(file)).rejects.toThrow(
      'Une erreur interne est survenue lors de la transformation.'
    );
  });
});
