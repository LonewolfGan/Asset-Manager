import { describe, it, expect, beforeEach } from 'vitest';
import { createJsonToCsvEngine } from '@/engine/engines/json-to-csv-engine';

describe('JSON to CSV Client Engine (TDD)', () => {
  let engine: ReturnType<typeof createJsonToCsvEngine>;

  beforeEach(() => {
    engine = createJsonToCsvEngine();
  });

  it('converts basic JSON array into CSV with correct metadata', async () => {
    const jsonContent = JSON.stringify([
      { id: 1, name: 'Alice', role: 'Admin' },
      { id: 2, name: 'Bob', role: 'User' },
    ]);
    const file = new File([jsonContent], 'users.json', { type: 'application/json' });

    const result = await engine.execute(file);

    expect(result.filename).toBe('users.csv');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.metadata.stats).toBeDefined();

    const csvText = result.metadata.textOutput as string;
    expect(csvText).toContain('id,name,role');
    expect(csvText).toContain('1,Alice,Admin');
    expect(csvText).toContain('2,Bob,User');
  });

  it('flattens nested objects when flattenNested is enabled', async () => {
    const jsonContent = JSON.stringify([
      { id: 1, user: { name: 'Alice', address: { city: 'Paris' } } },
    ]);
    const file = new File([jsonContent], 'nested.json', { type: 'application/json' });

    const result = await engine.execute(file, { flattenNested: true });
    const csvText = result.metadata.textOutput as string;

    expect(csvText).toContain('id,user.name,user.address.city');
    expect(csvText).toContain('1,Alice,Paris');
  });

  it('unions asymmetric object keys across records without data loss', async () => {
    const jsonContent = JSON.stringify([
      { id: 1, name: 'Alice' },
      { id: 2, role: 'User' },
    ]);
    const file = new File([jsonContent], 'asymmetric.json', { type: 'application/json' });

    const result = await engine.execute(file);
    const csvText = result.metadata.textOutput as string;

    expect(csvText).toContain('id,name,role');
    expect(csvText).toContain('1,Alice,');
    expect(csvText).toContain('2,,User');
  });

  it('supports 2D array matrix input without synthetic keys', async () => {
    const jsonContent = JSON.stringify([
      ['ColA', 'ColB'],
      [10, 20],
      [30, 40],
    ]);
    const file = new File([jsonContent], 'matrix.json', { type: 'application/json' });

    const result = await engine.execute(file);
    const csvText = result.metadata.textOutput as string;

    expect(csvText).toContain('ColA,ColB');
    expect(csvText).toContain('10,20');
  });

  it('supports custom delimiter such as semicolon (;)', async () => {
    const jsonContent = JSON.stringify([{ a: 1, b: 2 }]);
    const file = new File([jsonContent], 'data.json', { type: 'application/json' });

    const result = await engine.execute(file, { delimiter: ';' });
    const csvText = result.metadata.textOutput as string;

    expect(csvText).toContain('a;b');
    expect(csvText).toContain('1;2');
  });

  it('adds UTF-8 Byte Order Mark when excelBom is enabled', async () => {
    const jsonContent = JSON.stringify([{ name: 'Éléphant' }]);
    const file = new File([jsonContent], 'accents.json', { type: 'application/json' });

    const result = await engine.execute(file, { excelBom: true });
    const csvText = result.metadata.textOutput as string;

    expect(csvText.charCodeAt(0)).toBe(0xfeff);
    expect(csvText).toContain('Éléphant');
  });

  it('reports progress updates through onProgress callback', async () => {
    const progressUpdates: any[] = [];
    const jsonContent = JSON.stringify([{ a: 1 }]);
    const file = new File([jsonContent], 'data.json', { type: 'application/json' });

    await engine.execute(file, {
      onProgress: (p) => progressUpdates.push(p),
    });

    expect(progressUpdates.length).toBeGreaterThanOrEqual(3);
    expect(progressUpdates[0].stage).toBe('reading');
    expect(progressUpdates[progressUpdates.length - 1].stage).toBe('done');
    expect(progressUpdates[progressUpdates.length - 1].percent).toBe(100);
  });

  it('respects AbortSignal and throws when aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['[{"a":1}]'], 'data.json', { type: 'application/json' });

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow(
      'Operation aborted'
    );
  });
});
