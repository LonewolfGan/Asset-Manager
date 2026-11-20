import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createEpubToPdfEngine, epubToPdfEngine } from '@/engine/engines/epub-to-pdf-engine';

describe('epubToPdfEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(epubToPdfEngine.id).toBe('epub-to-pdf');
    expect(epubToPdfEngine.name).toBe('EPUB to PDF');
  });

  it('converts an EPUB file and invokes onProgress callback', async () => {
    const mockFile = new File(['PK\x03\x04 mock epub content'], 'roman.epub', {
      type: 'application/epub+zip',
    });
    const mockPdfBlob = new Blob(['%PDF-1.7 mock pdf content'], {
      type: 'application/pdf',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await epubToPdfEngine.execute(mockFile, {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockPdfBlob);
    expect(result.filename).toBe('roman.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockPdfBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['PK\x03\x04'], 'test.epub', {
      type: 'application/epub+zip',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      epubToPdfEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.epub', {
      type: 'application/epub+zip',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(epubToPdfEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['PK\x03\x04'], 'book.epub', {
      type: 'application/epub+zip',
    });
    const mockPdfBlob = new Blob(['%PDF mock'], {
      type: 'application/pdf',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const result = await epubToPdfEngine.execute(mockFile, {
      baseName: 'custom_output.pdf',
    });

    expect(result.filename).toBe('custom_output.pdf');
  });
});
