import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createTxtToDocxEngine,
  type TxtToDocxExecuteOptions,
} from '@/engine/engines/txt-to-docx-engine';

vi.mock('@/lib/txt-to-docx-logic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/txt-to-docx-logic')>();
  return {
    ...actual,
    convertTxtToDocx: vi.fn().mockImplementation(async () => {
      return new Blob(['PK Mock DOCX Content'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
    }),
  };
});

describe('TXT to DOCX Engine (ToolEngineContract)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('converts TXT file to DOCX blob with metadata', async () => {
    const engine = createTxtToDocxEngine();
    const textContent = 'Rapport technique 2026\nOpérations validées.';
    const file = new File([textContent], 'rapport.txt', { type: 'text/plain' });

    const result = await engine.execute(file, {
      fontFamily: 'Calibri',
      fontSize: 11,
      lineSpacing: '1.15',
      margin: 'normal',
      lineNumbers: false,
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('rapport.docx');
    expect(result.mimeType).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    expect(result.metadata?.originalSize).toBe(file.size);
    expect((result.metadata?.options as any)?.fontFamily).toBe('Calibri');
  });

  it('triggers progress callbacks in sequence: reading -> converting -> done', async () => {
    const engine = createTxtToDocxEngine();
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
    const engine = createTxtToDocxEngine();
    const file = new File(['   \n\t  '], 'empty.txt', { type: 'text/plain' });

    await expect(engine.execute(file)).rejects.toThrow(/texte.*vide|empty/i);
  });

  it('supports cancellation via AbortSignal', async () => {
    const engine = createTxtToDocxEngine();
    const file = new File(['Notes'], 'notes.txt', { type: 'text/plain' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });
});
