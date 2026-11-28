import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createHtmlToWordEngine, htmlToWordEngine } from '@/engine/engines/html-to-word-engine';

describe('htmlToWordEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(htmlToWordEngine.id).toBe('html-to-word');
    expect(htmlToWordEngine.name).toBe('HTML to Word');
  });

  it('converts an HTML file and invokes onProgress callback', async () => {
    const mockFile = new File(['<!DOCTYPE html><html><body>Test</body></html>'], 'page.html', {
      type: 'text/html',
    });
    const mockDocxBlob = new Blob(['PK\x03\x04 mock docx content'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockDocxBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await htmlToWordEngine.execute(mockFile, {
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockDocxBlob);
    expect(result.filename).toBe('page.docx');
    expect(result.mimeType).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockDocxBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['<html><body>Abort</body></html>'], 'test.html', {
      type: 'text/html',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      htmlToWordEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.html', {
      type: 'text/html',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(htmlToWordEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['<html><body>Hello</body></html>'], 'page.html', {
      type: 'text/html',
    });
    const mockDocxBlob = new Blob(['PK\x03\x04 mock'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockDocxBlob,
    } as Response);

    const result = await htmlToWordEngine.execute(mockFile, {
      baseName: 'custom_output.docx',
    });

    expect(result.filename).toBe('custom_output.docx');
  });
});
