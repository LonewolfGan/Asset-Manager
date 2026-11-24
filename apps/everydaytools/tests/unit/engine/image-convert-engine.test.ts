import { describe, it, expect, vi } from 'vitest';
import {
  ImageConvertEngine,
  imageConvertEngine,
  validateImageConvertInput,
} from '@/engine/engines/image-convert-engine';

describe('ImageConvertEngine', () => {
  it('instantiates with proper id, name, and description', () => {
    expect(imageConvertEngine.id).toBe('image-convert');
    expect(imageConvertEngine.name).toBeTruthy();
    expect(imageConvertEngine.description).toBeTruthy();
  });

  it('validates input correctly', () => {
    const invalid = validateImageConvertInput(null as any, true);
    expect(invalid.isValid).toBe(false);

    const valid = validateImageConvertInput({
      file: new File(['fake'], 'test.png', { type: 'image/png' }),
      toMime: 'image/webp',
    });
    expect(valid.isValid).toBe(true);
  });

  it('rejects file larger than 50MB in validation', () => {
    const hugeFile = {
      name: 'large.png',
      size: 55 * 1024 * 1024,
      type: 'image/png',
    } as unknown as File;

    const res = validateImageConvertInput({ file: hugeFile, toMime: 'image/jpeg' }, true);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('50 Mo');
  });

  it('handles abort signal cleanly', async () => {
    const controller = new AbortController();
    controller.abort();
    const engine = new ImageConvertEngine();

    const file = new File(['test'], 'sample.jpg', { type: 'image/jpeg' });
    await expect(
      engine.execute(
        { file, toMime: 'image/png' },
        { signal: controller.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });

  it('converts to PDF in client side via canvasToBlob mock', async () => {
    const engine = new ImageConvertEngine();
    const mockBlob = new Blob(['%PDF-1.4 mock content'], { type: 'application/pdf' });

    vi.spyOn(engine as any, 'convertClientSide').mockResolvedValue(mockBlob);

    const file = new File(['mock image'], 'photo.png', { type: 'image/png' });
    const result = await engine.execute({
      file,
      toMime: 'application/pdf',
    });

    expect(result.data.mimeType).toBe('application/pdf');
    expect(result.data.filename).toBe('photo.pdf');
    expect(result.data.blob.type).toBe('application/pdf');
  });
});
