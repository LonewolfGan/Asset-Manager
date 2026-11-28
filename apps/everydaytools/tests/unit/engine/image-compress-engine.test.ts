import { describe, it, expect, vi, beforeEach } from 'vitest';
import { imageCompressEngine } from '@/engine/engines/image-compress-engine';

function createMockImageFile(
  name = 'photo.jpg',
  size = 50000,
  type = 'image/jpeg'
): File {
  const bytes = new Uint8Array(size);
  return new File([bytes], name, { type });
}

describe('imageCompressEngine (TDD)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('has correct engine identification metadata', () => {
    expect(imageCompressEngine.id).toBe('image-compress');
    expect(imageCompressEngine.name).toBe('Compress Image');
  });

  it('rejects empty or null file input', async () => {
    await expect(imageCompressEngine.execute(null as any)).rejects.toThrow(
      'Image file is required.'
    );
  });

  it('rejects file exceeding 50 MB ceiling', async () => {
    const hugeFile = createMockImageFile('huge.jpg', 55 * 1024 * 1024);
    await expect(imageCompressEngine.execute(hugeFile)).rejects.toThrow(
      /50 MB|50 Mo/
    );
  });

  it('rejects unsupported file format', async () => {
    const textFile = new File(['hello'], 'doc.txt', { type: 'text/plain' });
    await expect(imageCompressEngine.execute(textFile)).rejects.toThrow(
      /unsupported|invalide/i
    );
  });

  it('respects AbortSignal prior to execution', async () => {
    const controller = new AbortController();
    controller.abort();
    const file = createMockImageFile();

    await expect(
      imageCompressEngine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('compiles image and returns ToolResult with telemetry metadata', async () => {
    const file = createMockImageFile('avatar.png', 100000, 'image/png');
    const mockCompressedBlob = new Blob(['compressed-image'], { type: 'image/png' });
    const progressSpy = vi.fn();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      blob: async () => mockCompressedBlob,
      headers: new Headers({
        'X-Original-Size': '100000',
        'X-Compressed-Size': '40000',
        'X-Compression-Gain': '60',
      }),
    } as Response);

    const result = await imageCompressEngine.execute(file, {
      level: 'balanced',
      onProgress: progressSpy,
    });

    expect(result.data).toBe(mockCompressedBlob);
    expect(result.mimeType).toBe('image/png');
    expect(result.filename).toBe('avatar-compressed.png');
    expect(result.originalSize).toBe(100000);
    expect(result.resultSize).toBe(40000);
    expect(result.metadata?.gain).toBe(60);

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/tools/image-compress'),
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
