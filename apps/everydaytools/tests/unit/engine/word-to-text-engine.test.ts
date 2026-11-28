import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createWordToTextEngine } from '@/engine/engines/word-to-text-engine';
import mammoth from 'mammoth';

describe('word-to-text-engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes engine with correct id and properties', () => {
    const engine = createWordToTextEngine();
    expect(engine.id).toBe('word-to-text');
    expect(engine.name).toBe('Word to Text');
    expect(typeof engine.execute).toBe('function');
  });

  it('converts modern .docx in-browser via mammoth without network requests', async () => {
    const engine = createWordToTextEngine({ isFr: false });
    const mockFile = new File(['fake docx binary content'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(32));

    const extractSpy = vi.spyOn(mammoth, 'extractRawText').mockResolvedValue({
      value: 'Hello World\nSecond paragraph with text.',
      messages: [],
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const progressEvents: Array<{ percent: number; stage?: string }> = [];

    const result = await engine.execute(mockFile, {
      onProgress: (p) => progressEvents.push({ percent: p.percent, stage: p.stage }),
    });

    expect(extractSpy).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.filename).toBe('sample.txt');
    expect(result.mimeType).toBe('text/plain; charset=utf-8');
    expect(result.metadata?.engine).toBe('browser-mammoth');
    expect(result.metadata?.textOutput).toBe('Hello World\nSecond paragraph with text.');
    expect((result.metadata?.stats as any).words).toBe(6);
    expect(progressEvents.some((p) => p.stage === 'completed' && p.percent === 100)).toBe(true);
  });

  it('strips UTF-8 BOM if present in extracted text', async () => {
    const engine = createWordToTextEngine();
    const mockFile = new File(['fake docx'], 'bom-sample.docx');
    vi.spyOn(mockFile, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'extractRawText').mockResolvedValue({
      value: '\ufeffText starting with BOM',
      messages: [],
    });

    const result = await engine.execute(mockFile);
    expect(result.metadata?.textOutput).toBe('Text starting with BOM');
    expect(result.metadata?.textOutput?.charCodeAt(0)).not.toBe(0xfeff);
  });

  it('routes legacy binary .doc directly to server endpoint', async () => {
    const engine = createWordToTextEngine({ isFr: true });
    const mockDocFile = new File(['legacy binary doc'], 'contract.doc', {
      type: 'application/msword',
    });

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => 'Contenu extrait depuis LibreOffice serveur',
    } as Response);

    const mammothSpy = vi.spyOn(mammoth, 'extractRawText');

    const result = await engine.execute(mockDocFile);

    expect(mammothSpy).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalled();
    expect(result.filename).toBe('contract.txt');
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.textOutput).toBe('Contenu extrait depuis LibreOffice serveur');
  });

  it('falls back to server endpoint when in-browser extraction throws', async () => {
    const engine = createWordToTextEngine();
    const mockDocx = new File(['corrupt zip structure'], 'corrupt.docx');
    vi.spyOn(mockDocx, 'arrayBuffer').mockResolvedValue(new ArrayBuffer(16));
    vi.spyOn(mammoth, 'extractRawText').mockRejectedValue(new Error('Can not find that file'));

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => 'Recovered server plain text',
    } as Response);

    const result = await engine.execute(mockDocx);

    expect(fetchMock).toHaveBeenCalled();
    expect(result.metadata?.engine).toBe('server-libreoffice');
    expect(result.metadata?.textOutput).toBe('Recovered server plain text');
  });

  it('respects abort signal and aborts early', async () => {
    const engine = createWordToTextEngine();
    const mockFile = new File(['doc'], 'sample.docx');
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(mockFile, { signal: controller.signal })).rejects.toThrow();
  });

  it('handles server failure with localized error message', async () => {
    const engine = createWordToTextEngine({ isFr: true });
    const mockDocFile = new File(['doc'], 'sample.doc');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: 'Erreur interne soffice' }),
    } as Response);

    await expect(engine.execute(mockDocFile)).rejects.toThrow('Erreur interne soffice');
  });
});
