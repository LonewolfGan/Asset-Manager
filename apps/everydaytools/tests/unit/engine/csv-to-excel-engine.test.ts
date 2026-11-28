import { describe, it, expect, vi } from 'vitest';
import { createCsvToExcelEngine } from '@/engine/engines/csv-to-excel-engine';

describe('CSV to Excel Client Engine (TDD)', () => {
  const engine = createCsvToExcelEngine();

  it('executes conversion and returns valid XLSX Blob and metadata', async () => {
    const csvContent = 'ID,Nom,Prix\n1,Café,2.50\n2,Thé,3.00';
    const file = new File([csvContent], 'produits.csv', { type: 'text/csv' });

    const result = await engine.execute(file);

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.data.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    expect(result.filename).toBe('produits.xlsx');
    expect(result.metadata.delimiter).toBe(',');
    expect(result.metadata.stats).toBeDefined();
    expect((result.metadata.stats as any).rows).toBe(3);
    expect((result.metadata.stats as any).columns).toBe(3);
    expect(result.metadata.engine).toBe('browser-sheetjs');
  });

  it('supports custom delimiter (;) and auto-sizes columns', async () => {
    const csvContent = 'Code;Description;Statut\nALPHA;Très Longue Description De Test;Actif';
    const file = new File([csvContent], 'donnees.csv', { type: 'text/csv' });

    const result = await engine.execute(file, {
      delimiter: ';',
      autoFitColumns: true,
      isFr: true,
    });

    expect(result.data).toBeInstanceOf(Blob);
    expect(result.metadata.delimiter).toBe(';');
    expect((result.metadata.stats as any).rows).toBe(2);
  });

  it('reports progress updates through onProgress callback', async () => {
    const progressUpdates: any[] = [];
    const csvContent = 'A,B\n1,2';
    const file = new File([csvContent], 'simple.csv', { type: 'text/csv' });

    await engine.execute(file, {
      onProgress: (p) => progressUpdates.push(p),
    });

    expect(progressUpdates.length).toBeGreaterThanOrEqual(3);
    expect(progressUpdates[0].stage).toBe('reading');
    expect(progressUpdates[progressUpdates.length - 1].stage).toBe('done');
    expect(progressUpdates[progressUpdates.length - 1].percent).toBe(100);
  });

  it('respects AbortSignal and throws AbortError when aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    const csvContent = 'A,B\n1,2';
    const file = new File([csvContent], 'aborted.csv', { type: 'text/csv' });

    await expect(
      engine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });
});
