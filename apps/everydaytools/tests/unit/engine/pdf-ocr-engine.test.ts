import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createPdfOcrEngine } from '@/engine/engines/pdf-ocr-engine';

describe('pdfOcrEngine (TDD)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  const sampleFile = new File(['%PDF-1.4 mock content'], 'contract.pdf', {
    type: 'application/pdf',
  });

  it('rejects with AbortError when signal is already aborted', async () => {
    const engine = createPdfOcrEngine();
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(sampleFile, { signal: controller.signal })
    ).rejects.toThrow(/aborted/i);
  });

  it('successfully calls /api/tools/pdf-ocr and constructs text blob with metadata', async () => {
    const mockJson = {
      text: '--- Page 1 ---\nInvoice #12345 Paid in Full',
      totalPages: 1,
      lang: 'fra',
      method: 'native',
      wordCount: 6,
      charCount: 42,
    };

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockJson,
      headers: new Headers({
        'x-total-pages': '1',
        'x-ocr-method': 'native',
      }),
    } as any);

    const onProgress = vi.fn();
    const engine = createPdfOcrEngine({ lang: 'fra', isFr: true });

    const result = await engine.execute(sampleFile, { onProgress });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('contract_texte.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
    expect(result.metadata?.text).toBe(mockJson.text);
    expect(result.metadata?.wordCount).toBe(6);
    expect(result.metadata?.charCount).toBe(42);
    expect(result.metadata?.totalPages).toBe(1);
    expect(result.metadata?.method).toBe('native');
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('handles backend error response gracefully', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'OCR process timed out' }),
    } as any);

    const engine = createPdfOcrEngine({ isFr: true });

    await expect(engine.execute(sampleFile)).rejects.toThrow(/OCR process timed out/);
  });

  it('throws descriptive error when no text is found in document', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        text: '   ',
        totalPages: 1,
        lang: 'eng',
        method: 'native',
      }),
    } as any);

    const engine = createPdfOcrEngine({ isFr: true });

    await expect(engine.execute(sampleFile)).rejects.toThrow(
      /Aucun texte n’a pu être extrait/
    );
  });
});
