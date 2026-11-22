import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  pdfToMarkdownEngine,
  createPdfToMarkdownEngine,
} from '@/engine/engines/pdf-to-markdown-engine';

describe('PDF to Markdown Engine Contract (TDD)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('exposes contract metadata complying with ToolEngineContract', () => {
    expect(pdfToMarkdownEngine.id).toBe('pdf-to-markdown');
    expect(pdfToMarkdownEngine.name).toBe('PDF to Markdown Engine');
    expect(typeof pdfToMarkdownEngine.execute).toBe('function');
  });

  it('executes API conversion and returns ToolResult with data Blob, filename and resultSize', async () => {
    const mockMarkdown = '# Architecture Whitepaper 2026\n\n- High-throughput conversion\n- GFM tables';
    const mockBlob = new Blob([mockMarkdown], {
      type: 'text/markdown; charset=utf-8',
    });

    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({
        'Content-Type': 'text/markdown; charset=utf-8',
        'X-Page-Count': '2',
      }),
      text: async () => mockMarkdown,
      blob: async () => mockBlob,
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['%PDF-1.4 sample content'], 'whitepaper.pdf', {
      type: 'application/pdf',
    });

    const progressReports: number[] = [];
    const result = await pdfToMarkdownEngine.execute(testFile, {
      onProgress: (p) => progressReports.push(p.percent),
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, calledOptions] = fetchSpy.mock.calls[0];
    expect(calledUrl).toContain('/convert/pdf-to-markdown');
    expect(calledOptions.method).toBe('POST');
    expect(calledOptions.body).toBeInstanceOf(FormData);

    expect(result.filename).toBe('whitepaper.md');
    expect(result.resultSize).toBe(mockBlob.size);
    expect(result.originalSize).toBe(testFile.size);
    expect(result.mimeType).toBe('text/markdown; charset=utf-8');
    expect(result.data).toBeInstanceOf(Blob);
    expect(progressReports).toEqual([20, 50, 85, 100]);
  });

  it('supports custom baseName and factory instantiation', async () => {
    const engine = createPdfToMarkdownEngine({ baseName: 'custom-export' });
    const mockBlob = new Blob(['# Heading'], { type: 'text/markdown' });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({ 'Content-Type': 'text/markdown' }),
        text: async () => '# Heading',
        blob: async () => mockBlob,
      })
    );

    const testFile = new File(['%PDF-1.4 data'], 'original.pdf', {
      type: 'application/pdf',
    });
    const result = await engine.execute(testFile);
    expect(result.filename).toBe('custom-export.md');
  });

  it('aborts cleanly when signal is triggered', async () => {
    const controller = new AbortController();
    controller.abort();

    const testFile = new File(['%PDF-1.4 data'], 'test.pdf', {
      type: 'application/pdf',
    });

    await expect(
      pdfToMarkdownEngine.execute(testFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('throws descriptive error on server HTTP error response', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: false,
      clone: () => ({
        json: async () => ({ error: 'PDF is password-protected or corrupt' }),
      }),
      text: async () => 'PDF is password-protected or corrupt',
    });
    vi.stubGlobal('fetch', fetchSpy);

    const testFile = new File(['corrupt'], 'bad.pdf', { type: 'application/pdf' });

    await expect(pdfToMarkdownEngine.execute(testFile)).rejects.toThrow();
  });
});
