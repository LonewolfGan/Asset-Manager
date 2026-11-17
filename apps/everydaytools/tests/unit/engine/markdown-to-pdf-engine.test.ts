import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMarkdownToPdfEngine } from '@/engine/engines/markdown-to-pdf-engine';
import * as logic from '@/lib/markdown-to-pdf-logic';

describe('Markdown to PDF Engine (ToolEngineContract)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('converts markdown file to PDF blob with metadata', async () => {
    const mockBlob = new Blob(['%PDF-1.4 mock content'], { type: 'application/pdf' });
    vi.spyOn(logic, 'convertMarkdownToPdf').mockResolvedValue({
      blob: mockBlob,
      filename: 'doc.pdf',
      sizeAfter: mockBlob.size,
      sizeBefore: 100,
    });

    const engine = createMarkdownToPdfEngine();
    const file = new File(['# Title\n\nSome body text'], 'doc.md', { type: 'text/markdown' });

    const result = await engine.execute(file, {
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'compact',
      theme: 'academic',
    });

    expect(result.data).toBe(mockBlob);
    expect(result.filename).toBe('doc.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata.options).toMatchObject({
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'compact',
      theme: 'academic',
    });
  });

  it('triggers progress callbacks in sequence: reading -> converting -> done', async () => {
    const mockBlob = new Blob(['%PDF-1.4 mock content'], { type: 'application/pdf' });
    vi.spyOn(logic, 'convertMarkdownToPdf').mockResolvedValue({
      blob: mockBlob,
      filename: 'sample.pdf',
      sizeAfter: mockBlob.size,
      sizeBefore: 50,
    });

    const progressStages: string[] = [];
    const engine = createMarkdownToPdfEngine();
    const file = new File(['# Sample Markdown'], 'sample.md', { type: 'text/markdown' });

    await engine.execute(file, {
      onProgress: (p) => {
        if (p.stage) progressStages.push(p.stage);
      },
    });

    expect(progressStages).toEqual(['reading', 'converting', 'done']);
  });

  it('rejects empty or whitespace-only markdown file', async () => {
    const engine = createMarkdownToPdfEngine();
    const emptyFile = new File(['   \n\t  '], 'empty.md', { type: 'text/markdown' });

    await expect(engine.execute(emptyFile)).rejects.toThrow(
      /Le contenu Markdown est vide|Markdown content is empty/
    );
  });

  it('supports cancellation via AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();

    const engine = createMarkdownToPdfEngine();
    const file = new File(['# Aborted'], 'abort.md', { type: 'text/markdown' });

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow();
  });
});
