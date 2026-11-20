import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createPdfToPptxEngine,
  pdfToPptxEngine,
  type PdfToPptxExecuteEngineOptions,
} from '@/engine/engines/pdf-to-pptx-engine';

describe('pdfToPptxEngine [TDD RED/GREEN]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(pdfToPptxEngine.id).toBe('pdf-to-pptx');
    expect(pdfToPptxEngine.name).toBe('PDF to PowerPoint Engine');
  });

  it('converts a PDF file and invokes onProgress callback', async () => {
    const mockFile = new File(['%PDF-1.4 mock pdf content'], 'presentation.pdf', {
      type: 'application/pdf',
    });
    const mockPptxBlob = new Blob(['PK\x03\x04 mock pptx content'], {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        'content-disposition': 'attachment; filename="presentation.pptx"',
        'x-slide-count': '4',
      }),
      blob: async () => mockPptxBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const options: PdfToPptxExecuteEngineOptions = {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    };

    const result = await pdfToPptxEngine.execute(mockFile, options);

    expect(result.data).toBe(mockPptxBlob);
    expect(result.filename).toBe('presentation.pptx');
    expect(result.mimeType).toBe('application/vnd.openxmlformats-officedocument.presentationml.presentation');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockPptxBlob.size);
    expect(result.metadata?.slideCount).toBe(4);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['%PDF-1.4'], 'test.pdf', {
      type: 'application/pdf',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      pdfToPptxEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(pdfToPptxEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['%PDF-1.4'], 'slides.pdf', {
      type: 'application/pdf',
    });
    const mockPptxBlob = new Blob(['PK\x03\x04 mock'], {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        'content-disposition': 'attachment; filename="slides.pptx"',
      }),
      blob: async () => mockPptxBlob,
    } as Response);

    const result = await pdfToPptxEngine.execute(mockFile, {
      baseName: 'custom_output.pptx',
    });

    expect(result.filename).toBe('custom_output.pptx');
  });
});
