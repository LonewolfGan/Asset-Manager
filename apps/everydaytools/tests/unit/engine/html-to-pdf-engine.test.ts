import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createHtmlToPdfEngine,
  type HtmlToPdfExecuteOptions,
} from '@/engine/engines/html-to-pdf-engine';

vi.mock('@/lib/html-to-pdf-logic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/html-to-pdf-logic')>();
  return {
    ...actual,
    convertHtmlToPdf: vi.fn().mockImplementation(async () => {
      return new Blob(['%PDF-1.4 Mock PDF Content'], { type: 'application/pdf' });
    }),
  };
});

describe('HTML to PDF Engine (ToolEngineContract)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('converts HTML file to PDF blob with metadata', async () => {
    const engine = createHtmlToPdfEngine();
    const htmlContent = '<!DOCTYPE html><html><body><h1>Title</h1><p>Content</p></body></html>';
    const file = new File([htmlContent], 'page.html', { type: 'text/html' });

    const result = await engine.execute(file, {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      printBackground: true,
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('page.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(file.size);
    expect((result.metadata?.options as any)?.paperSize).toBe('A4');
  });

  it('triggers progress callbacks in sequence: reading -> converting -> done', async () => {
    const engine = createHtmlToPdfEngine();
    const file = new File(['<h1>Test</h1>'], 'test.html', { type: 'text/html' });
    const stages: string[] = [];

    await engine.execute(file, {
      onProgress: (p) => {
        if (p.stage) stages.push(p.stage);
      },
    });

    expect(stages).toEqual(['reading', 'converting', 'done']);
  });

  it('rejects empty or whitespace-only HTML file', async () => {
    const engine = createHtmlToPdfEngine();
    const file = new File(['   \n\t  '], 'empty.html', { type: 'text/html' });

    await expect(engine.execute(file)).rejects.toThrow(/HTML.*vide|empty/i);
  });

  it('supports cancellation via AbortSignal', async () => {
    const engine = createHtmlToPdfEngine();
    const file = new File(['<h1>Test</h1>'], 'test.html', { type: 'text/html' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });
});
