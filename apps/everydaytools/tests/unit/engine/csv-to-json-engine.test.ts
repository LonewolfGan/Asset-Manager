import { describe, it, expect, beforeEach } from 'vitest';
import { createCsvToJsonEngine } from '@/engine/engines/csv-to-json-engine';

describe('CSV to JSON Client Engine (TDD)', () => {
  let engine: ReturnType<typeof createCsvToJsonEngine>;

  beforeEach(() => {
    engine = createCsvToJsonEngine();
  });

  it('converts basic CSV into JSON array of objects with correct metadata', async () => {
    const csvContent = 'id,name,role\n1,Alice,Admin\n2,Bob,User';
    const file = new File([csvContent], 'users.csv', { type: 'text/csv' });

    const result = await engine.execute(file);

    expect(result.filename).toBe('users.json');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.metadata.stats).toBeDefined();
    expect(result.metadata.outputFormat).toBe('array-of-objects');

    const parsedJson = JSON.parse(result.metadata.textOutput as string);
    expect(Array.isArray(parsedJson)).toBe(true);
    expect(parsedJson.length).toBe(2);
    expect(parsedJson[0]).toEqual({ id: 1, name: 'Alice', role: 'Admin' });
  });

  it('supports 2d-array matrix output format when specified', async () => {
    const csvContent = 'col1,col2\nval1,val2\nval3,val4';
    const file = new File([csvContent], 'matrix.csv', { type: 'text/csv' });

    const result = await engine.execute(file, { outputFormat: '2d-array' });
    const parsedJson = JSON.parse(result.metadata.textOutput as string);

    expect(Array.isArray(parsedJson)).toBe(true);
    expect(parsedJson.length).toBe(3);
    expect(parsedJson[0]).toEqual(['col1', 'col2']);
  });

  it('supports minified compact JSON output with indent: 0', async () => {
    const csvContent = 'x,y\n10,20';
    const file = new File([csvContent], 'coords.csv', { type: 'text/csv' });

    const result = await engine.execute(file, { indent: 0 });
    const text = result.metadata.textOutput as string;
    expect(text).not.toContain('\n');
  });

  it('reports progress updates through onProgress callback', async () => {
    const progressUpdates: any[] = [];
    const csvContent = 'a,b\n1,2';
    const file = new File([csvContent], 'data.csv', { type: 'text/csv' });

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

    const file = new File(['a,b\n1,2'], 'data.csv', { type: 'text/csv' });

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow(
      'Operation aborted'
    );
  });
});
