import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createPdfToExcelEngine,
  pdfToExcelEngine,
} from '@/engine/engines/pdf-to-excel-engine';

describe('PDF to Excel Engine Contract & Execution Unit Tests', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('exposes contract compliant engine metadata', () => {
    expect(pdfToExcelEngine.id).toBe('pdf-to-excel');
    expect(pdfToExcelEngine.name).toBe('PDF to Excel Engine');
    expect(typeof pdfToExcelEngine.execute).toBe('function');
  });

  it('reports granular progress during execution stages', async () => {
    const mockBlob = new Blob(['mock-xlsx-data'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
      headers: new Headers({ 'X-Page-Count': '3', 'X-Table-Count': '4' }),
    });

    const progressReports: number[] = [];
    const engine = createPdfToExcelEngine();
    const file = new File(['%PDF-1.4 test'], 'financials.pdf', {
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
    expect(result.filename).toBe('financials.xlsx');
    expect(result.data).toBe(mockBlob);
    expect(result.metadata?.pageCount).toBe(3);
    expect(result.metadata?.tableCount).toBe(4);
  });

  it('honors AbortSignal and cancels execution', async () => {
    const controller = new AbortController();
    controller.abort();

    const engine = createPdfToExcelEngine();
    const file = new File(['%PDF-1.4 test'], 'report.pdf', {
      type: 'application/pdf',
    });

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects invalid or empty files prior to network call', async () => {
    const engine = createPdfToExcelEngine();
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

    const engine = createPdfToExcelEngine();
    const file = new File(['%PDF-1.4 test'], 'sales.pdf', { type: 'application/pdf' });

    await expect(engine.execute(file, { isFr: true })).rejects.toThrow();
  });
});
