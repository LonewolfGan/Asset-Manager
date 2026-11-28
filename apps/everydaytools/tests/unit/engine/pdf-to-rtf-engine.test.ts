import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPdfToRtfEngine, pdfToRtfEngine } from '@/engine/engines/pdf-to-rtf-engine';

describe('pdfToRtfEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(pdfToRtfEngine.id).toBe('pdf-to-rtf');
    expect(pdfToRtfEngine.name).toBe('PDF to RTF');
  });

  it('converts a PDF file and invokes onProgress callback', async () => {
    const mockFile = new File(['%PDF-1.4 mock pdf content'], 'rapport.pdf', {
      type: 'application/pdf',
    });
    const mockRtfBlob = new Blob(['{\\rtf1\\ansi test}'], { type: 'application/rtf' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockRtfBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await pdfToRtfEngine.execute(mockFile, {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockRtfBlob);
    expect(result.filename).toBe('rapport.rtf');
    expect(result.mimeType).toBe('application/rtf');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockRtfBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['%PDF-1.4 mock content'], 'test.pdf', {
      type: 'application/pdf',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      pdfToRtfEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(pdfToRtfEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['%PDF-1.4 mock'], 'my_doc.pdf', {
      type: 'application/pdf',
    });
    const mockRtfBlob = new Blob(['{\\rtf1 test}'], { type: 'application/rtf' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockRtfBlob,
    } as Response);

    const result = await pdfToRtfEngine.execute(mockFile, {
      baseName: 'custom_output.rtf',
    });

    expect(result.filename).toBe('custom_output.rtf');
  });
});
