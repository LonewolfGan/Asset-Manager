import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createEpubToWordEngine, epubToWordEngine } from '@/engine/engines/epub-to-word-engine';

describe('epubToWordEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(epubToWordEngine.id).toBe('epub-to-word');
    expect(epubToWordEngine.name).toBe('EPUB to Word');
  });

  it('converts an EPUB file and invokes onProgress callback', async () => {
    const mockFile = new File(['PK\x03\x04 mock epub content'], 'roman.epub', {
      type: 'application/epub+zip',
    });
    const mockDocxBlob = new Blob(['PK\x03\x04 mock docx content'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockDocxBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await epubToWordEngine.execute(mockFile, {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockDocxBlob);
    expect(result.filename).toBe('roman.docx');
    expect(result.mimeType).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockDocxBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['PK\x03\x04'], 'test.epub', {
      type: 'application/epub+zip',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      epubToWordEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.epub', {
      type: 'application/epub+zip',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(epubToWordEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['PK\x03\x04'], 'book.epub', {
      type: 'application/epub+zip',
    });
    const mockDocxBlob = new Blob(['PK\x03\x04 mock docx'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockDocxBlob,
    } as Response);

    const result = await epubToWordEngine.execute(mockFile, {
      baseName: 'custom_output.docx',
    });

    expect(result.filename).toBe('custom_output.docx');
  });
});
