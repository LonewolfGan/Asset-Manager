import { describe, it, expect } from 'vitest';
import { DiffCheckerEngine } from '@/engine/engines/diff-checker-engine';

describe('DiffCheckerEngine (TDD)', () => {
  const engine = new DiffCheckerEngine();

  it('handles empty input gracefully', async () => {
    const res = (await engine.execute({ textA: '', textB: '' })).data;
    expect(res.lines).toEqual([]);
    expect(res.stats.similarityPct).toBe(100);
    expect(res.unifiedPatchText).toBe('');
  });

  it('detects identical texts with 100% similarity', async () => {
    const raw = 'Line 1\nLine 2\nLine 3';
    const res = (await engine.execute({ textA: raw, textB: raw })).data;
    expect(res.stats.unchanged).toBe(3);
    expect(res.stats.additions).toBe(0);
    expect(res.stats.deletions).toBe(0);
    expect(res.stats.similarityPct).toBe(100);
  });

  it('computes line additions and deletions', async () => {
    const textA = 'A\nB\nC';
    const textB = 'A\nC\nD';
    const res = (await engine.execute({ textA, textB })).data;
    expect(res.stats.deletions).toBe(1);
    expect(res.stats.additions).toBe(1);
    expect(res.stats.unchanged).toBe(2);
  });

  it('computes modifications with inline word-level tokens', async () => {
    const textA = 'The quick brown fox';
    const textB = 'The fast brown fox';
    const res = (await engine.execute({ textA, textB })).data;
    expect(res.stats.modifications).toBe(1);
    const mod = res.lines[0];
    expect(mod.type).toBe('modify');
    expect(mod.tokensA?.some((t) => t.text === 'quick' && t.type === 'delete')).toBe(true);
    expect(mod.tokensB?.some((t) => t.text === 'fast' && t.type === 'insert')).toBe(true);
  });

  it('honors ignoreWhitespace and ignoreCase options', async () => {
    const textA = '  hello   world  ';
    const textB = 'HELLO WORLD';
    const resDefault = (await engine.execute({ textA, textB })).data;
    expect(resDefault.stats.unchanged).toBe(0);

    const resIgnored = (await engine.execute({
      textA,
      textB,
      options: { ignoreWhitespace: true, ignoreCase: true },
    })).data;
    expect(resIgnored.stats.unchanged).toBe(1);
  });

  it('generates standard unified patch in execute result', async () => {
    const textA = 'foo\nbar';
    const textB = 'foo\nbaz';
    const result = await engine.execute({ textA, textB });
    expect(result.data.unifiedPatchText).toContain('--- original.txt');
    expect(result.data.unifiedPatchText).toContain('+++ modified.txt');
    expect(result.filename).toBe('changes.patch');
    expect(result.mimeType).toBe('text/x-diff');
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ textA: 'one', textB: 'two' });
    expect(res.stats.modifications).toBe(1);
    expect(res.unifiedPatchText).toContain('-one');
    expect(res.unifiedPatchText).toContain('+two');
  });
});
