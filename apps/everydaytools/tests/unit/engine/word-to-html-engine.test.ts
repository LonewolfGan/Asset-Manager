import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createWordToHtmlEngine } from '@/engine/engines/word-to-html-engine';
import mammoth from 'mammoth';

describe('word-to-html-engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes engine with correct id and properties', () => {
    const engine = createWordToHtmlEngine();
    expect(engine.id).toBe('word-to-html');
    expect(engine.name).toBe('Word to HTML');
    expect(typeof engine.execute).toBe('function');
  });

  it('converts modern .docx in-browser via mammoth without network requests', async () => {
    const engine = createWordToHtmlEngine({ isFr: false, standalone: true });
    const mockFile = new File(['fake docx content'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(32));

    const convertSpy = vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '<h1>Web Documentation</h1><p>Paragraph with <strong>bold</strong> styling.</p>',
      messages: [],
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const progressEvents: Array<{ percent: number; stage?: string }> = [];

    const result = await engine.execute(mockFile, {
      onProgress: (p) => progressEvents.push({ percent: p.percent, stage: p.stage }),
    });

    expect(convertSpy).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.filename).toBe('sample.html');
    expect(result.mimeType).toBe('text/html; charset=utf-8');
    expect(result.metadata?.engine).toBe('browser-mammoth');
    expect(result.metadata?.html).toContain('<!DOCTYPE html>');
    expect(result.metadata?.html).toContain('<h1>Web Documentation</h1>');
    expect(result.metadata?.html).toContain('<strong>bold</strong>');
    expect((result.metadata?.stats as any).headings).toBe(1);
    expect(progressEvents.some((p) => p.stage === 'completed' && p.percent === 100)).toBe(true);
  });

  it('strips UTF-8 BOM if present in extracted HTML', async () => {
    const engine = createWordToHtmlEngine({ standalone: false });
    const mockFile = new File(['fake docx'], 'bom.docx');
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '\ufeff<p>Text starting with BOM</p>',
      messages: [],
    });

    const result = await engine.execute(mockFile);
    expect(result.metadata?.html).toBe('<p>Text starting with BOM</p>');
    expect(result.metadata?.html?.charCodeAt(0)).not.toBe(0xfeff);
  });

  it('routes legacy binary .doc directly to server endpoint', async () => {
    const engine = createWordToHtmlEngine({ isFr: true, standalone: false });
    const mockDocFile = new File(['legacy binary doc'], 'contract.doc', {
      type: 'application/msword',
    });

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<h1>Contrat extrait depuis LibreOffice serveur</h1>',
    } as Response);

    const mammothSpy = vi.spyOn(mammoth, 'convertToHtml');

    const result = await engine.execute(mockDocFile);

    expect(mammothSpy).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalled();
    expect(result.filename).toBe('contract.html');
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.html).toBe('<h1>Contrat extrait depuis LibreOffice serveur</h1>');
  });

  it('falls back to server endpoint when in-browser extraction throws', async () => {
    const engine = createWordToHtmlEngine({ standalone: false });
    const mockDocx = new File(['corrupt structure'], 'corrupt.docx');
    vi.spyOn(mockDocx, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'convertToHtml').mockRejectedValue(new Error('Zip error'));

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<h1>Recovered server HTML</h1>',
    } as Response);

    const result = await engine.execute(mockDocx);

    expect(fetchMock).toHaveBeenCalled();
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.html).toBe('<h1>Recovered server HTML</h1>');
  });

  it('respects abort signal and aborts early', async () => {
    const engine = createWordToHtmlEngine();
    const mockFile = new File(['doc'], 'sample.docx');
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(mockFile, { signal: controller.signal })).rejects.toThrow();
  });

  it('handles server failure with localized error message', async () => {
    const engine = createWordToHtmlEngine({ isFr: true });
    const mockDocFile = new File(['doc'], 'sample.doc');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: 'Erreur conversion serveur' }),
    } as Response);

    await expect(engine.execute(mockDocFile)).rejects.toThrow('Erreur conversion serveur');
  });
});
