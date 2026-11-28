import { describe, it, expect, vi } from 'vitest';
import { imageToPdfEngine } from '@/engine/engines/image-to-pdf-engine';

// Minimal 1x1 transparent PNG data URI / buffer
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// Minimal 1x1 valid JPEG base64
const TINY_JPG_BASE64 =
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

function createMockPngFile(name = 'sample.png'): File {
  const binary = atob(TINY_PNG_BASE64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], name, { type: 'image/png' });
}

function createMockJpgBuffer(): ArrayBuffer {
  const binary = atob(TINY_JPG_BASE64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

describe('imageToPdfEngine (TDD)', () => {
  it('has correct engine identification metadata', () => {
    expect(imageToPdfEngine.id).toBe('image-to-pdf');
    expect(imageToPdfEngine.name).toBe('Image to PDF');
  });

  it('rejects empty or invalid file lists', async () => {
    await expect(imageToPdfEngine.execute([])).rejects.toThrow(
      'At least one image file is required.'
    );
  });

  it('respects AbortSignal prior to execution', async () => {
    const controller = new AbortController();
    controller.abort();
    const file = createMockPngFile();

    await expect(
      imageToPdfEngine.execute([file], { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('compiles multiple mock images into a PDF blob and emits progress', async () => {
    const file1 = createMockPngFile('page1.png');
    const file2 = createMockPngFile('page2.png');
    const progressSpy = vi.fn();

    const result = await imageToPdfEngine.execute([file1, file2], {
      pageSize: 'fit',
      isFr: true,
      onProgress: progressSpy,
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('application/pdf');
    expect(result.filename).toBe('images-combined.pdf');
    expect(result.resultSize).toBeGreaterThan(0);
    expect(result.metadata?.pageCount).toBe(2);

    expect(progressSpy).toHaveBeenCalledWith(
      expect.objectContaining({ percent: expect.any(Number) })
    );
    expect(progressSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ percent: 100, stage: 'done' })
    );
  });

  it('rejects files exceeding 100 MB cumulative limit', async () => {
    const hugeFile = createMockPngFile('huge.png');
    Object.defineProperty(hugeFile, 'size', { value: 105 * 1024 * 1024 });

    await expect(imageToPdfEngine.execute([hugeFile])).rejects.toThrow(
      'Cumulative image size exceeds the 100 MB limit.'
    );
  });

  it('delegates non-PNG/JPEG formats to backend /api/convert/image', async () => {
    const webpFile = new File(['webp-binary'], 'banner.webp', { type: 'image/webp' });
    const mockArrayBuffer = createMockJpgBuffer();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => mockArrayBuffer,
    } as Response);

    const result = await imageToPdfEngine.execute([webpFile], {
      pageSize: 'fit',
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('application/pdf');
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/convert/image'),
      expect.objectContaining({ method: 'POST' })
    );

    fetchSpy.mockRestore();
  });

  it('applies custom output filename when provided', async () => {
    const file = createMockPngFile('doc.png');
    const result = await imageToPdfEngine.execute([file], {
      outputFilename: 'my_portfolio.pdf',
    });

    expect(result.filename).toBe('my_portfolio.pdf');
  });
});
