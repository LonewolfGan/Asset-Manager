import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  pdfReorderEngine,
  createPdfReorderEngine,
  type PdfReorderExecuteOptions,
  type PdfReorderMetadata,
} from '@/engine/engines/pdf-reorder-engine';
import { PDFDocument } from 'pdf-lib';

describe('PDF Reorder Engine Contract (TDD RED)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exposes contract metadata complying with ToolEngineContract', () => {
    expect(pdfReorderEngine.id).toBe('reorder-pdf');
    expect(pdfReorderEngine.name).toBe('Reorder PDF');
    expect(typeof pdfReorderEngine.execute).toBe('function');
  });

  it('aborts immediately if AbortSignal is already aborted', async () => {
    const file = new File(['%PDF-1.4 mock content'], 'doc.pdf', {
      type: 'application/pdf',
    });
    const controller = new AbortController();
    controller.abort();

    const engine = createPdfReorderEngine();
    await expect(
      engine.execute(file, { signal: controller.signal, pageNumbers: [1] })
    ).rejects.toThrow(/aborted/i);
  });

  it('rejects execution when pageNumbers array is empty or undefined', async () => {
    const file = new File(['%PDF-1.4 mock'], 'doc.pdf', { type: 'application/pdf' });
    const engine = createPdfReorderEngine();

    await expect(engine.execute(file, { pageNumbers: [] })).rejects.toThrow(
      /page/i
    );
  });

  it('reorders pages client-side using pdf-lib with progress tracking', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    doc.addPage([200, 200]);
    doc.addPage([200, 200]);
    const validBytes = await doc.save();

    const file = new File([validBytes], 'pages_123.pdf', {
      type: 'application/pdf',
    });

    const progressUpdates: number[] = [];
    const engine = createPdfReorderEngine();

    // Reorder: reverse pages [3, 2, 1]
    const result = await engine.execute(file, {
      pageNumbers: [3, 2, 1],
      onProgress: (p) => progressUpdates.push(p.percent),
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('pages_123_reordered.pdf');
    expect(result.metadata.method).toBe('client');
    expect(result.metadata.pageCount).toBe(3);
    expect(progressUpdates).toContain(100);

    // Verify loaded result has 3 pages
    const reloaded = await PDFDocument.load(await result.data.arrayBuffer());
    expect(reloaded.getPageCount()).toBe(3);
  });

  it('falls back to server API endpoint when client-side copyPages throws', async () => {
    vi.spyOn(PDFDocument, 'load').mockRejectedValueOnce(
      new Error('Severe in-browser load failure')
    );

    const mockReorderedBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const mockBlob = new Blob([mockReorderedBytes], { type: 'application/pdf' });

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockBlob,
      headers: {
        get: (h: string) => {
          const lower = h.toLowerCase();
          if (lower === 'content-type') return 'application/pdf';
          if (lower === 'x-page-count') return '2';
          if (lower === 'x-linearized') return 'true';
          return null;
        },
      },
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['complex server pdf'], 'complex.pdf', {
      type: 'application/pdf',
    });

    const engine = createPdfReorderEngine();
    const result = await engine.execute(testFile, { pageNumbers: [2, 1] });

    expect(fetchSpy).toHaveBeenCalled();
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('complex_reordered.pdf');
    expect(result.metadata.method).toBe('qpdf');
  });

  it('handles server errors gracefully and throws localized message', async () => {
    vi.spyOn(PDFDocument, 'load').mockRejectedValueOnce(new Error('Corrupt'));

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Invalid page order indices' }),
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['corrupt binary'], 'bad.pdf', {
      type: 'application/pdf',
    });

    const engine = createPdfReorderEngine();
    await expect(
      engine.execute(testFile, { pageNumbers: [99], isFr: true })
    ).rejects.toThrow(/Invalid page order indices/i);
  });
});
