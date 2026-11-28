import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import { createExcelToCsvEngine } from '@/engine/engines/excel-to-csv-engine';

function createSampleWorkbookBuffer(): Uint8Array {
  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet([
    ['Code', 'Produit', 'Prix'],
    ['P01', 'Clavier', 50],
    ['P02', 'Souris', 25],
  ]);
  XLSX.utils.book_append_sheet(wb, ws1, 'Stock');

  const ws2 = XLSX.utils.aoa_to_sheet([
    ['Zone', 'Taxe'],
    ['EU', 0.2],
  ]);
  XLSX.utils.book_append_sheet(wb, ws2, 'Taxes');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

describe('excelToCsvEngine', () => {
  it('exposes correct engine metadata conforming to ToolEngineContract', () => {
    const engine = createExcelToCsvEngine();
    expect(engine.id).toBe('excel-to-csv');
    expect(engine.name).toBe('Excel to CSV');
  });

  it('aborts early when AbortSignal is already triggered', async () => {
    const engine = createExcelToCsvEngine();
    const file = new File(['mock content'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow();
  });

  it('converts an Excel file into CSV Blob and returns rich metadata', async () => {
    const buf = createSampleWorkbookBuffer();
    const file = new File([buf], 'inventaire.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const progressReports: number[] = [];
    const engine = createExcelToCsvEngine();
    const result = await engine.execute(file, {
      sheet: 'Stock',
      delimiter: ',',
      onProgress: (p) => progressReports.push(p.percent),
    });

    expect(result.filename).toBe('inventaire-Stock.csv');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.data.type).toContain('text/csv');
    expect(result.metadata.engine).toBe('browser-sheetjs');
    expect(result.metadata.selectedSheet).toBe('Stock');
    expect(result.metadata.sheetNames).toEqual(['Stock', 'Taxes']);
    expect(result.metadata.textOutput).toContain('Clavier,50');
    expect(result.metadata.rowsCount).toBe(3);
    expect(progressReports).toContain(100);
  });

  it('handles custom semicolon delimiter', async () => {
    const buf = createSampleWorkbookBuffer();
    const file = new File([buf], 'tarifs.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const engine = createExcelToCsvEngine();
    const result = await engine.execute(file, {
      sheet: 'Taxes',
      delimiter: ';',
    });

    expect(result.metadata.delimiter).toBe(';');
    expect(result.metadata.textOutput).toContain('Zone;Taxe');
    expect(result.metadata.textOutput).toContain('EU;0.2');
  });
});
