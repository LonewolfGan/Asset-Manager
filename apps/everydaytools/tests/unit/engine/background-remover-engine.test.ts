import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  BackgroundRemoverEngine,
  createBackgroundRemoverEngine,
  backgroundRemoverEngine,
} from '@/engine/engines/background-remover-engine';

describe('BackgroundRemoverEngine TDD', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('implements ToolEngineContract with correct id and name', () => {
    const engine = createBackgroundRemoverEngine();
    expect(engine.id).toBe('background-remover');
    expect(engine.name).toBe('Background Remover Engine');
    expect(typeof engine.execute).toBe('function');
    expect(typeof engine.validate).toBe('function');
  });

  it('validates valid input image successfully', async () => {
    const file = new File(['valid png data'], 'test.png', { type: 'image/png' });
    const res = await backgroundRemoverEngine.validate(file);
    expect(res.valid).toBe(true);
    expect(res.error).toBeUndefined();
  });

  it('rejects oversized input image', async () => {
    const largeFile = new File(['x'], 'large.jpg', { type: 'image/jpeg' });
    Object.defineProperty(largeFile, 'size', { value: 30 * 1024 * 1024 });
    const res = await backgroundRemoverEngine.validate(largeFile);
    expect(res.valid).toBe(false);
    expect(res.error).toContain('20 Mo');
  });

  it('executes server API call successfully and returns ToolResult<Blob>', async () => {
    const mockOutputBlob = new Blob(['cutout-png-bytes'], { type: 'image/png' });
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockOutputBlob,
    });

    const file = new File(['mock input'], 'portrait.jpg', { type: 'image/jpeg' });
    const onProgress = vi.fn();

    const result = await backgroundRemoverEngine.execute(file, { onProgress });

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(result.data).toBe(mockOutputBlob);
    expect(result.filename).toBe('portrait-no-bg.png');
    expect(result.mimeType).toBe('image/png');
    expect(result.originalSize).toBe(file.size);
    expect(result.resultSize).toBe(mockOutputBlob.size);
    expect(onProgress).toHaveBeenCalledWith({ percent: 100 });
  });

  it('respects AbortSignal and aborts execution', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['data'], 'test.png', { type: 'image/png' });
    await expect(
      backgroundRemoverEngine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('sanitizes infrastructure leaks when server call fails', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: 'Crash in /tmp/rembg-999: onnxruntime u2net model failed',
      }),
    });

    const file = new File(['data'], 'fail.png', { type: 'image/png' });
    await expect(backgroundRemoverEngine.execute(file, { isFr: true })).rejects.toThrow();

    try {
      await backgroundRemoverEngine.execute(file, { isFr: true });
    } catch (e: any) {
      expect(e.message).not.toContain('/tmp/');
      expect(e.message).not.toContain('onnxruntime');
      expect(e.message).not.toContain('u2net');
      expect(e.message).toContain('détourage');
    }
  });
});
