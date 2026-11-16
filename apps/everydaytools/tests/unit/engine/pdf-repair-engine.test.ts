import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  pdfRepairEngine,
  createPdfRepairEngine,
  type PdfRepairExecuteOptions,
  type PdfRepairMetadata,
} from '@/engine/engines/pdf-repair-engine';
import { PDFDocument } from 'pdf-lib';

describe('PDF Repair Engine Contract (TDD RED)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exposes contract metadata complying with ToolEngineContract', () => {
    expect(pdfRepairEngine.id).toBe('pdf-repair');
    expect(pdfRepairEngine.name).toBe('Repair PDF');
    expect(typeof pdfRepairEngine.execute).toBe('function');
  });

  it('aborts immediately if AbortSignal is already aborted', async () => {
    const file = new File(['%PDF-1.4 mock content'], 'broken.pdf', {
      type: 'application/pdf',
    });
    const controller = new AbortController();
    controller.abort();

    const engine = createPdfRepairEngine();
    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow(/aborted/i);
  });

  it('repairs client-side when pdf-lib can parse and re-serialize the document', async () => {
    // Generate valid sample bytes that pdf-lib can load
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const validBytes = await doc.save();

    const file = new File([validBytes], 'damaged_trailer.pdf', {
      type: 'application/pdf',
    });

    const progressUpdates: number[] = [];
    const engine = createPdfRepairEngine();

    const result = await engine.execute(file, {
      onProgress: (p) => progressUpdates.push(p.percent),
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('damaged_trailer_repaired.pdf');
    expect(result.metadata.method).toBe('client');
    expect(progressUpdates).toContain(100);
  });

  it('falls back to server API endpoint when client-side repair throws', async () => {
    // Mock PDFDocument.load to throw, simulating severe damage
    vi.spyOn(PDFDocument, 'load').mockRejectedValueOnce(
      new Error('Severe structural corruption')
    );

    const mockRepairedBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const mockBlob = new Blob([mockRepairedBytes], { type: 'application/pdf' });

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockBlob,
      headers: {
        get: (h: string) => {
          const lower = h.toLowerCase();
          if (lower === 'content-type') return 'application/pdf';
          if (lower === 'x-repair-method') return 'qpdf';
          if (lower === 'x-linearized') return 'true';
          return null;
        },
      },
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['severely corrupt binary'], 'corrupt_doc.pdf', {
      type: 'application/pdf',
    });

    const engine = createPdfRepairEngine();
    const result = await engine.execute(testFile);

    expect(fetchSpy).toHaveBeenCalled();
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('corrupt_doc_repaired.pdf');
    expect(result.metadata.method).toBe('qpdf');
    expect(result.metadata.isLinearized).toBe(true);
  });

  it('handles server errors gracefully and throws localized error', async () => {
    vi.spyOn(PDFDocument, 'load').mockRejectedValueOnce(new Error('Corrupt'));

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Corrupted beyond recovery' }),
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['corrupt binary'], 'unfixable.pdf', {
      type: 'application/pdf',
    });

    const engine = createPdfRepairEngine();
    await expect(
      engine.execute(testFile, { isFr: true })
    ).rejects.toThrow(/Corrupted beyond recovery/i);
  });
});
