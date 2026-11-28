import { describe, it, expect, vi, beforeEach } from 'vitest';
import { imageResizeEngine } from '@/engine/engines/image-resize-engine';

function createMockImageFile(
  name = 'photo.jpg',
  size = 50000,
  type = 'image/jpeg'
): File {
  const bytes = new Uint8Array(size);
  return new File([bytes], name, { type });
}

describe('imageResizeEngine (TDD)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('has correct engine identification metadata', () => {
    expect(imageResizeEngine.id).toBe('image-resize');
    expect(imageResizeEngine.name).toBe('Resize Image');
  });

  it('rejects empty or null file input', async () => {
    await expect(
      imageResizeEngine.execute(null as any, { targetW: 800, targetH: 600 })
    ).rejects.toThrow('Image file is required.');
  });

  it('rejects file exceeding 50 MB ceiling', async () => {
    const hugeFile = createMockImageFile('huge.jpg', 55 * 1024 * 1024);
    await expect(
      imageResizeEngine.execute(hugeFile, { targetW: 800, targetH: 600 })
    ).rejects.toThrow(/50 MB|50 Mo/);
  });

  it('rejects unsupported file format', async () => {
    const textFile = new File(['text'], 'doc.txt', { type: 'text/plain' });
    await expect(
      imageResizeEngine.execute(textFile, { targetW: 800, targetH: 600 })
    ).rejects.toThrow(/unsupported|valid/i);
  });

  it('rejects invalid or missing target dimensions', async () => {
    const file = createMockImageFile();
    await expect(
      imageResizeEngine.execute(file, { targetW: 0, targetH: 600 })
    ).rejects.toThrow(/dimensions/i);

    await expect(
      imageResizeEngine.execute(file, { targetW: 800, targetH: 25000 })
    ).rejects.toThrow(/10 000|10,000/);
  });

  it('respects AbortSignal prior to execution', async () => {
    const controller = new AbortController();
    controller.abort();
    const file = createMockImageFile();

    await expect(
      imageResizeEngine.execute(file, {
        targetW: 800,
        targetH: 600,
        signal: controller.signal,
      })
    ).rejects.toThrow();
  });

  it('executes server fallback with multipart upload and returns ToolResult', async () => {
    const file = createMockImageFile('avatar.png', 100000, 'image/png');
    const mockResizedBlob = new Blob(['resized-binary-data'], { type: 'image/png' });
    const progressSpy = vi.fn();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      blob: async () => mockResizedBlob,
      headers: new Headers({
        'Content-Type': 'image/png',
        'X-Original-Size': '100000',
        'Content-Disposition': 'attachment; filename="avatar_resized.png"',
      }),
    } as Response);

    const result = await imageResizeEngine.execute(file, {
      targetW: 400,
      targetH: 400,
      preferServer: true,
      onProgress: progressSpy,
    });

    expect(result.data).toBe(mockResizedBlob);
    expect(result.mimeType).toBe('image/png');
    expect(result.filename).toBe('avatar_resized.png');
    expect(result.originalSize).toBe(100000);
    expect(result.metadata?.finalW).toBe(400);
    expect(result.metadata?.finalH).toBe(400);

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/tools/image-resize'),
      expect.objectContaining({ method: 'POST' })
    );

    expect(progressSpy).toHaveBeenCalledWith(
      expect.objectContaining({ percent: expect.any(Number) })
    );
    expect(progressSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ percent: 100, stage: 'done' })
    );
  });
});
