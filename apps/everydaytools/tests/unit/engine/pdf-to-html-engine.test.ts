import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createPdfToHtmlEngine,
  pdfToHtmlEngine,
} from '@/engine/engines/pdf-to-html-engine';

describe('PDF to HTML Engine Contract & Execution Unit Tests', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('exposes contract compliant engine metadata', () => {
    expect(pdfToHtmlEngine.id).toBe('pdf-to-html');
    expect(pdfToHtmlEngine.name).toBe('PDF to HTML5 Engine');
    expect(typeof pdfToHtmlEngine.execute).toBe('function');
  });

  it('reports granular progress during execution stages', async () => {
    const mockBlob = new Blob(['<!DOCTYPE html><html><body>content</body></html>'], {
      type: 'text/html; charset=utf-8',
    });

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
      headers: new Headers({ 'X-Page-Count': '3' }),
    });

    const progressReports: number[] = [];
    const engine = createPdfToHtmlEngine();
    const file = new File(['%PDF-1.4 test'], 'whitepaper.pdf', {
      type: 'application/pdf',
    });

    const result = await engine.execute(file, {
      isFr: false,
      onProgress: (p) => progressReports.push(p.percent),
    });

    expect(progressReports).toContain(20);
    expect(progressReports).toContain(50);
    expect(progressReports).toContain(85);
    expect(progressReports).toContain(100);
    expect(result.filename).toBe('whitepaper.html');
    expect(result.data).toBe(mockBlob);
    expect(result.metadata?.pageCount).toBe(3);
  });

  it('honors AbortSignal and cancels execution', async () => {
    const controller = new AbortController();
    controller.abort();

    const engine = createPdfToHtmlEngine();
    const file = new File(['%PDF-1.4 test'], 'report.pdf', {
      type: 'application/pdf',
    });

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects invalid or empty files prior to network call', async () => {
    const engine = createPdfToHtmlEngine();
    const badFile = new File([''], 'empty.pdf', { type: 'application/pdf' });

    await expect(engine.execute(badFile)).rejects.toThrow();
  });

  it('re-throws user-friendly sanitized errors on network failures', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      clone() { return this; },
      json: () => Promise.resolve({ error: 'CONVERSION_FAILED', message: 'Traceback internal error' }),
      text: () => Promise.resolve('Traceback internal error'),
    });

    const engine = createPdfToHtmlEngine();
    const file = new File(['%PDF-1.4 test'], 'whitepaper.pdf', { type: 'application/pdf' });

    await expect(engine.execute(file, { isFr: true })).rejects.toThrow();
  });
});
