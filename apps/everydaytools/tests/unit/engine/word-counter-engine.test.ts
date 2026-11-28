import { describe, it, expect } from 'vitest';
import { wordCounterEngine } from '../../../src/engine/engines/word-counter-engine';

describe('wordCounterEngine', () => {
  it('analyzes text input cleanly and returns comprehensive stats', async () => {
    const text = 'EverydayTools provides fast, private client-side utilities.';
    const result = await wordCounterEngine.execute({ type: 'text', text });

    expect(result.data.stats.words).toBe(6);
    expect(result.data.stats.characters).toBe(text.length);
    expect(result.data.text).toBe(text);
    expect(result.filename).toBe('word-counter-stats.json');
  });

  it('handles empty text input without throwing', async () => {
    const result = await wordCounterEngine.execute({ type: 'text', text: '' });
    expect(result.data.stats.words).toBe(0);
    expect(result.data.stats.characters).toBe(0);
  });

  it('emits onProgress milestones during execution', async () => {
    const stages: string[] = [];
    await wordCounterEngine.execute(
      { type: 'text', text: 'Sample text to measure progress.' },
      {
        onProgress: (p) => {
          stages.push(p.stage);
        },
      }
    );

    expect(stages).toContain('init');
    expect(stages).toContain('analyzing');
    expect(stages).toContain('completed');
  });

  it('aborts operation when AbortSignal is signaled', async () => {
    const ac = new AbortController();
    ac.abort();

    await expect(
      wordCounterEngine.execute(
        { type: 'text', text: 'Aborted text' },
        { signal: ac.signal }
      )
    ).rejects.toThrow();
  });

  it('rejects empty file inputs with localized message', async () => {
    const emptyFile = new File([''], 'empty.txt', { type: 'text/plain' });
    await expect(
      wordCounterEngine.execute({ type: 'file', file: emptyFile }, { isFr: true })
    ).rejects.toThrow('vide');
  });

  it('reads and analyzes valid file inputs', async () => {
    const file = new File(['Analysis of an uploaded text document.'], 'doc.txt', {
      type: 'text/plain',
    });
    const result = await wordCounterEngine.execute({ type: 'file', file });

    expect(result.data.stats.words).toBe(6);
    expect(result.data.inputBytes).toBe(file.size);
  });
});
