import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPptxToPdfEngine, pptxToPdfEngine } from '@/engine/engines/pptx-to-pdf-engine';

describe('pptxToPdfEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(pptxToPdfEngine.id).toBe('pptx-to-pdf');
    expect(pptxToPdfEngine.name).toBe('PowerPoint to PDF');
  });

  it('converts a PPTX file and invokes onProgress callback', async () => {
    const mockFile = new File(['PK\x03\x04 mock pptx content'], 'slides.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const mockPdfBlob = new Blob(['%PDF-1.7 mock pdf content'], {
      type: 'application/pdf',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await pptxToPdfEngine.execute(mockFile, {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockPdfBlob);
    expect(result.filename).toBe('slides.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockPdfBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['PK\x03\x04'], 'test.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      pptxToPdfEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(pptxToPdfEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['PK\x03\x04'], 'deck.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const mockPdfBlob = new Blob(['%PDF mock'], {
      type: 'application/pdf',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const result = await pptxToPdfEngine.execute(mockFile, {
      baseName: 'custom_output.pdf',
    });

    expect(result.filename).toBe('custom_output.pdf');
  });
});
