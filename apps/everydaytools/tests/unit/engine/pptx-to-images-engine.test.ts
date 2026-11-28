import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createPptxToImagesEngine,
  pptxToImagesEngine,
  type PptxToImagesExecuteEngineOptions,
} from '@/engine/engines/pptx-to-images-engine';

describe('pptxToImagesEngine [TDD RED/GREEN]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(pptxToImagesEngine.id).toBe('pptx-to-images');
    expect(pptxToImagesEngine.name).toBe('PowerPoint to Images');
  });

  it('converts a PPTX file and invokes onProgress callback', async () => {
    const mockFile = new File(['PK\x03\x04 mock pptx content'], 'deck.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const mockZipBlob = new Blob(['PK\x03\x04 mock zip archive'], {
      type: 'application/zip',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        'content-disposition': 'attachment; filename="deck_slides.zip"',
        'x-slide-count': '8',
        'x-output-format': 'png',
        'x-output-dpi': '150',
      }),
      blob: async () => mockZipBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const options: PptxToImagesExecuteEngineOptions = {
      format: 'png',
      dpi: 150,
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    };

    const result = await pptxToImagesEngine.execute(mockFile, options);

    expect(result.data).toBe(mockZipBlob);
    expect(result.filename).toBe('deck_slides.zip');
    expect(result.mimeType).toBe('application/zip');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockZipBlob.size);
    expect(result.metadata?.slideCount).toBe(8);
    expect(result.metadata?.format).toBe('png');
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['PK\x03\x04'], 'test.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      pptxToImagesEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(pptxToImagesEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['PK\x03\x04'], 'slideshow.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const mockZipBlob = new Blob(['PK\x03\x04 mock'], {
      type: 'application/zip',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        'content-disposition': 'attachment; filename="slideshow_slides.zip"',
      }),
      blob: async () => mockZipBlob,
    } as Response);

    const result = await pptxToImagesEngine.execute(mockFile, {
      baseName: 'custom_deck.zip',
    });

    expect(result.filename).toBe('custom_deck.zip');
  });
});
