import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createImageOcrEngine } from '@/engine/engines/image-ocr-engine';

describe('imageOcrEngine (TDD)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  const sampleFile = new File(['mock-image-bytes'], 'receipt.png', {
    type: 'image/png',
  });

  it('rejects with AbortError when signal is already aborted', async () => {
    const engine = createImageOcrEngine();
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(sampleFile, { signal: controller.signal })
    ).rejects.toThrow(/aborted/i);
  });

  it('successfully calls /api/extract/ocr and constructs text blob with metadata', async () => {
    const mockJson = {
      text: 'Total: $42.50\nThank you for your visit!',
      lang: 'eng',
      method: 'cli',
      wordCount: 7,
      charCount: 39,
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockJson,
      headers: new Headers({
        'x-ocr-method': 'cli',
      }),
    } as any);

    const onProgress = vi.fn();
    const engine = createImageOcrEngine({ lang: 'eng', isFr: false });

    const result = await engine.execute(sampleFile, { onProgress });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('receipt-ocr.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
    expect(result.metadata?.text).toBe(mockJson.text);
    expect(result.metadata?.wordCount).toBe(7);
    expect(result.metadata?.charCount).toBe(39);
    expect(result.metadata?.method).toBe('cli');
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('filters out diagram hallucinations from backend and throws friendly empty error', async () => {
    // Backend returns diagram hallucination
    const mockJson = {
      text: 'ON\nO\n',
      lang: 'eng',
      method: 'cli',
      wordCount: 2,
      charCount: 5,
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockJson,
      headers: new Headers({
        'x-ocr-method': 'cli',
      }),
    } as any);

    const engine = createImageOcrEngine({ isFr: true });

    await expect(engine.execute(sampleFile)).rejects.toThrow(
      "Aucun texte n'a pu être extrait de cette image."
    );
  });

  it('handles backend error response and throws descriptive error if fallback also fails', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Image decoding failed' }),
    } as any);

    const engine = createImageOcrEngine({ isFr: true });

    await expect(engine.execute(sampleFile)).rejects.toThrow();
  });
});
