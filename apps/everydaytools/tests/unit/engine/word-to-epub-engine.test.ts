import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createWordToEpubEngine } from '@/engine/engines/word-to-epub-engine';
import mammoth from 'mammoth';

describe('wordToEpubEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes correct engine metadata conforming to ToolEngineContract', () => {
    const engine = createWordToEpubEngine();
    expect(engine.id).toBe('word-to-epub');
    expect(engine.name).toBe('Word to EPUB');
  });

  it('aborts early when AbortSignal is already triggered', async () => {
    const engine = createWordToEpubEngine();
    const file = new File(['mock content'], 'test.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow();
  });

  it('converts a DOCX file in-browser and returns valid EPUB blob and metadata', async () => {
    vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '<h1>Chapter One</h1><p>The story begins here.</p>',
      messages: [],
    });
    vi.spyOn(mammoth, 'extractRawText').mockResolvedValue({
      value: 'Chapter One\nThe story begins here.',
      messages: [],
    });

    const engine = createWordToEpubEngine();
    const file = new File(['docx binary'], 'my-novel.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (file as any).arrayBuffer = vi.fn().mockResolvedValue(new ArrayBuffer(16));

    const progressReports: number[] = [];
    const result = await engine.execute(file, {
      title: 'My Novel',
      author: 'Author Name',
      onProgress: (p) => progressReports.push(p.percent),
    });

    expect(result.filename).toBe('my-novel.epub');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.data.type).toBe('application/epub+zip');
    expect(result.metadata.engine).toBe('browser-mammoth');
    expect(result.metadata.title).toBe('My Novel');
    expect(result.metadata.author).toBe('Author Name');
    expect(result.metadata.stats.words).toBeGreaterThan(0);
    expect(progressReports).toContain(100);
  });

  it('falls back to server conversion for legacy .doc binary files', async () => {
    const fakeEpubBase64 = btoa('PK\x03\x04fake-epub-binary');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        filename: 'legacy.epub',
        title: 'Legacy Title',
        epubBase64: fakeEpubBase64,
      }),
    });
    globalThis.fetch = mockFetch;

    const engine = createWordToEpubEngine();
    const file = new File(['doc binary'], 'legacy.doc', {
      type: 'application/msword',
    });

    const result = await engine.execute(file);
    expect(mockFetch).toHaveBeenCalled();
    expect(result.filename).toBe('legacy.epub');
    expect(result.metadata.engine).toBe('server-libreoffice');
  });

  it('handles server failure with clear descriptive error message', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    globalThis.fetch = mockFetch;

    const engine = createWordToEpubEngine();
    const file = new File(['doc binary'], 'broken.doc', {
      type: 'application/msword',
    });

    await expect(engine.execute(file, { isFr: true })).rejects.toThrow('Échec de conversion serveur (500)');
  });
});
