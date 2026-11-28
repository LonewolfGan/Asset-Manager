import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createTxtToPdfEngine,
  type TxtToPdfExecuteOptions,
} from '@/engine/engines/txt-to-pdf-engine';

vi.mock('@/lib/txt-to-pdf-logic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/txt-to-pdf-logic')>();
  return {
    ...actual,
    convertTxtToPdf: vi.fn().mockImplementation(async () => {
      return new Blob(['%PDF-1.4 Mock PDF Content'], { type: 'application/pdf' });
    }),
  };
});

describe('TXT to PDF Engine (ToolEngineContract)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('converts TXT file to PDF blob with metadata', async () => {
    const engine = createTxtToPdfEngine();
    const textContent = 'Rapport technique 2026\nOpérations validées.';
    const file = new File([textContent], 'rapport.txt', { type: 'text/plain' });

    const result = await engine.execute(file, {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      fontFamily: 'Courier',
      fontSize: 11,
      lineNumbers: false,
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('rapport.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(file.size);
    expect((result.metadata?.options as any)?.fontFamily).toBe('Courier');
  });

  it('triggers progress callbacks in sequence: reading -> converting -> done', async () => {
    const engine = createTxtToPdfEngine();
    const file = new File(['Journal systeme'], 'log.txt', { type: 'text/plain' });
    const stages: string[] = [];

    await engine.execute(file, {
      onProgress: (p) => {
        if (p.stage) stages.push(p.stage);
      },
    });

    expect(stages).toEqual(['reading', 'converting', 'done']);
  });

  it('rejects empty or whitespace-only text file', async () => {
    const engine = createTxtToPdfEngine();
    const file = new File(['   \n\t  '], 'empty.txt', { type: 'text/plain' });

    await expect(engine.execute(file)).rejects.toThrow(/texte.*vide|empty/i);
  });

  it('supports cancellation via AbortSignal', async () => {
    const engine = createTxtToPdfEngine();
    const file = new File(['Notes'], 'notes.txt', { type: 'text/plain' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });
});
