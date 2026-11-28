import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createWordToMarkdownEngine } from '@/engine/engines/word-to-markdown-engine';
import mammoth from 'mammoth';

describe('word-to-markdown-engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes engine with correct id and properties', () => {
    const engine = createWordToMarkdownEngine();
    expect(engine.id).toBe('word-to-markdown');
    expect(engine.name).toBe('Word to Markdown');
    expect(typeof engine.execute).toBe('function');
  });

  it('converts modern .docx in-browser via mammoth and turndown without network requests', async () => {
    const engine = createWordToMarkdownEngine({ isFr: false });
    const mockFile = new File(['fake docx content'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(32));

    const convertSpy = vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '<h1>Project Brief</h1><p>Description with <strong>bold</strong> text.</p>',
      messages: [],
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const progressEvents: Array<{ percent: number; stage?: string }> = [];

    const result = await engine.execute(mockFile, {
      onProgress: (p) => progressEvents.push({ percent: p.percent, stage: p.stage }),
    });

    expect(convertSpy).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.filename).toBe('sample.md');
    expect(result.mimeType).toBe('text/markdown; charset=utf-8');
    expect(result.metadata?.engine).toBe('browser-mammoth');
    expect(result.metadata?.markdown).toContain('# Project Brief');
    expect(result.metadata?.markdown).toContain('**bold**');
    expect((result.metadata?.stats as any).headings).toBe(1);
    expect(progressEvents.some((p) => p.stage === 'completed' && p.percent === 100)).toBe(true);
  });

  it('strips UTF-8 BOM if present in extracted markdown', async () => {
    const engine = createWordToMarkdownEngine();
    const mockFile = new File(['fake docx'], 'bom.docx');
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '<p>\ufeffText with BOM</p>',
      messages: [],
    });

    const result = await engine.execute(mockFile);
    expect(result.metadata?.markdown).toBe('Text with BOM');
    expect(result.metadata?.markdown?.charCodeAt(0)).not.toBe(0xfeff);
  });

  it('routes legacy binary .doc directly to server endpoint', async () => {
    const engine = createWordToMarkdownEngine({ isFr: true });
    const mockDocFile = new File(['legacy binary doc'], 'spec.doc', {
      type: 'application/msword',
    });

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '# Document extrait via LibreOffice serveur',
    } as Response);

    const mammothSpy = vi.spyOn(mammoth, 'convertToHtml');

    const result = await engine.execute(mockDocFile);

    expect(mammothSpy).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalled();
    expect(result.filename).toBe('spec.md');
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.markdown).toBe('# Document extrait via LibreOffice serveur');
  });

  it('falls back to server endpoint when in-browser extraction throws', async () => {
    const engine = createWordToMarkdownEngine();
    const mockDocx = new File(['corrupt structure'], 'corrupt.docx');
    vi.spyOn(mockDocx, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'convertToHtml').mockRejectedValue(new Error('Zip format error'));

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '# Fallback server markdown',
    } as Response);

    const result = await engine.execute(mockDocx);

    expect(fetchMock).toHaveBeenCalled();
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.markdown).toBe('# Fallback server markdown');
  });

  it('respects abort signal and aborts early', async () => {
    const engine = createWordToMarkdownEngine();
    const mockFile = new File(['doc'], 'sample.docx');
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(mockFile, { signal: controller.signal })).rejects.toThrow();
  });

  it('handles server failure with localized error message', async () => {
    const engine = createWordToMarkdownEngine({ isFr: true });
    const mockDocFile = new File(['doc'], 'sample.doc');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: 'Erreur conversion serveur' }),
    } as Response);

    await expect(engine.execute(mockDocFile)).rejects.toThrow('Erreur conversion serveur');
  });
});
