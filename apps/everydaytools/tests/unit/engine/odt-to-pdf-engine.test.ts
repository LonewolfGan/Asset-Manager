import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createOdtToPdfEngine, odtToPdfEngine } from '@/engine/engines/odt-to-pdf-engine';

describe('odtToPdfEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(odtToPdfEngine.id).toBe('odt-to-pdf');
    expect(odtToPdfEngine.name).toBe('ODT to PDF');
  });

  it('converts an ODT file and invokes onProgress callback', async () => {
    const mockFile = new File(['mock odt content'], 'rapport.odt', {
      type: 'application/vnd.oasis.opendocument.text',
    });
    const mockPdfBlob = new Blob(['%PDF-1.4 mock pdf'], { type: 'application/pdf' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await odtToPdfEngine.execute(mockFile, {
      pdfa: false,
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockPdfBlob);
    expect(result.filename).toBe('rapport.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockPdfBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['mock content'], 'test.odt', {
      type: 'application/vnd.oasis.opendocument.text',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      odtToPdfEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.odt', {
      type: 'application/vnd.oasis.opendocument.text',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(odtToPdfEngine.execute(oversized)).rejects.toThrow();
  });
});
