import { describe, it, expect } from 'vitest';
import { JsonDiffEngine } from '@/engine/engines/json-diff-engine';

describe('JsonDiffEngine (TDD)', () => {
  const engine = new JsonDiffEngine();

  it('reports empty and ok when both inputs are blank', async () => {
    const res = (await engine.execute({ left: '', right: '   ' })).data;
    expect(res.parseLeft.empty).toBe(true);
    expect(res.parseRight.empty).toBe(true);
    expect(res.deltas).toEqual([]);
    expect(res.metrics.isIdentical).toBe(false);
  });

  it('detects syntax errors in invalid JSON', async () => {
    const res = (await engine.execute({
      left: '{ invalid json }',
      right: '{"valid": true}',
    })).data;
    expect(res.parseLeft.ok).toBe(false);
    expect(res.parseLeft.error).toBeTruthy();
    expect(res.parseRight.ok).toBe(true);
    expect(res.deltas).toEqual([]);
  });

  it('identifies identical payloads with key normalization', async () => {
    const left = '{"b": 2, "a": 1}';
    const right = '{\n  "a": 1,\n  "b": 2\n}';
    const res = (await engine.execute(
      { left, right },
      { normalizeKeys: true }
    )).data;
    expect(res.deltas).toHaveLength(0);
    expect(res.metrics.isIdentical).toBe(true);
    expect(res.metrics.total).toBe(0);
  });

  it('computes semantic deltas (add, remove, modify)', async () => {
    const left = JSON.stringify({
      user: 'Alice',
      role: 'dev',
      tags: ['ts', 'react'],
    });
    const right = JSON.stringify({
      user: 'Alice',
      role: 'lead',
      tags: ['ts', 'react', 'node'],
      active: true,
    });
    const res = (await engine.execute({ left, right })).data;
    expect(res.metrics.isIdentical).toBe(false);
    expect(res.metrics.added).toBe(2); // active, tags[2]
    expect(res.metrics.modified).toBe(1); // role
    expect(res.metrics.removed).toBe(0);

    const paths = res.deltas.map((d) => d.path);
    expect(paths).toContain('active');
    expect(paths).toContain('role');
    expect(paths).toContain('tags[2]');
  });

  it('generates aligned and unified diff lines with filterOnlyDiffs option', async () => {
    const left = '{"status": "pending"}';
    const right = '{"status": "ready"}';
    const resAll = (await engine.execute({ left, right }, { filterOnlyDiffs: false })).data;
    const resFiltered = (await engine.execute({ left, right }, { filterOnlyDiffs: true })).data;

    expect(resAll.alignedLines.length).toBeGreaterThan(resFiltered.alignedLines.length);
    expect(resFiltered.unifiedLines.every((l) => l.type !== 'same')).toBe(true);
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ left: '{"a": 1}', right: '{"a": 1}' });
    expect(res.metrics.isIdentical).toBe(true);
  });
});
