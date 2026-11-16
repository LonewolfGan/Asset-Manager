import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  wordToPdfEngine,
  createWordToPdfEngine,
  type WordToPdfExecuteOptions,
  type WordToPdfMetadata,
} from '@/engine/engines/word-to-pdf-engine';

describe('Word to PDF Engine Contract (TDD RED)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exposes contract metadata complying with ToolEngineContract', () => {
    expect(wordToPdfEngine.id).toBe('word-to-pdf');
    expect(wordToPdfEngine.name).toBe('Word to PDF');
    expect(typeof wordToPdfEngine.execute).toBe('function');
  });

  it('aborts immediately if AbortSignal is already aborted', async () => {
    const file = new File(['mock word docx bytes'], 'sample.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const controller = new AbortController();
    controller.abort();

    const engine = createWordToPdfEngine();
    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow(/aborted/i);
  });

  it('successfully converts word document to PDF with real progress tracking', async () => {
    const fakePdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]); // %PDF-1.7
    const mockResponse = new Response(fakePdfBytes, {
      status: 200,
      headers: {
        'content-type': 'application/pdf',
        'content-disposition': 'attachment; filename="document.pdf"',
      },
    });

    vi.mocked(fetch).mockResolvedValueOnce(mockResponse);

    const file = new File(['fake docx'], 'annual_report.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const progressStages: string[] = [];
    const engine = createWordToPdfEngine();

    const result = await engine.execute(file, {
      onProgress: (p) => {
        if (p.stage) progressStages.push(p.stage);
      },
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('annual_report.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(progressStages).toContain('reading');
    expect(progressStages).toContain('converting');
    expect(progressStages).toContain('complete');

    const meta = result.metadata as WordToPdfMetadata;
    expect(meta.originalSize).toBe(file.size);
    expect(meta.resultSize).toBe(fakePdfBytes.length);
  });

  it('throws descriptive error if server returns non-ok status', async () => {
    const mockErrorResponse = new Response(
      JSON.stringify({ error: { message: 'Corrupted document' } }),
      {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }
    );

    vi.mocked(fetch).mockResolvedValueOnce(mockErrorResponse);

    const file = new File(['bad docx'], 'bad.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const engine = createWordToPdfEngine();
    await expect(engine.execute(file, { isFr: true })).rejects.toThrow(
      /Corrupted document/i
    );
  });
});
