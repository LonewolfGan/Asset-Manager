import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import {
  CsvEditorEngine,
  csvEditorEngine,
} from '@/engine/engines/csv-editor-engine';

describe('CsvEditorEngine (TDD RED/GREEN Phase)', () => {
  it('exposes contract properties correctly', () => {
    expect(csvEditorEngine.id).toBe('csv-editor');
    expect(csvEditorEngine.name).toBeTruthy();
    expect(csvEditorEngine.description).toBeTruthy();
  });

  it('generates a blank table structure in executeSync', () => {
    const resFr = csvEditorEngine.executeSync({ mode: 'blank' }, { isFr: true });
    expect(resFr.headers).toEqual(['Colonne 1', 'Colonne 2', 'Colonne 3', 'Colonne 4']);
    expect(resFr.rows.length).toBe(5);
    expect(resFr.documentName).toBe('nouveau_tableau');
    expect(resFr.format).toBe('blank');

    const resEn = csvEditorEngine.executeSync({ mode: 'blank' }, { isFr: false });
    expect(resEn.headers).toEqual(['Column 1', 'Column 2', 'Column 3', 'Column 4']);
    expect(resEn.documentName).toBe('new_table');
  });

  it('generates sample data in executeSync', () => {
    const resFr = csvEditorEngine.executeSync({ mode: 'sample' }, { isFr: true });
    expect(resFr.headers).toContain('Nom & Prénom');
    expect(resFr.rows.length).toBeGreaterThan(0);
    expect(resFr.documentName).toBe('donnees_exemple');
    expect(resFr.format).toBe('sample');

    const resEn = csvEditorEngine.executeSync({ mode: 'sample' }, { isFr: false });
    expect(resEn.headers).toContain('Full Name');
    expect(resEn.documentName).toBe('sample_data');
  });

  it('parses CSV text in executeSync', () => {
    const csv = 'Name,Age,Role\nAlice,30,Developer\nBob,25,Designer';
    const res = csvEditorEngine.executeSync({ content: csv, filename: 'team.csv' });

    expect(res.headers).toEqual(['Name', 'Age', 'Role']);
    expect(res.rows).toEqual([
      ['Alice', '30', 'Developer'],
      ['Bob', '25', 'Designer'],
    ]);
    expect(res.rowCount).toBe(2);
    expect(res.columnCount).toBe(3);
    expect(res.documentName).toBe('team');
    expect(res.format).toBe('csv');
  });

  it('throws an error on empty CSV text in executeSync', () => {
    expect(() =>
      csvEditorEngine.executeSync({ content: '   ' }, { isFr: true })
    ).toThrow('vide');
  });

  it('parses Excel ArrayBuffer in executeSync', () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['SKU', 'Price'],
      ['ABC-1', 49.99],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const u8 = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });

    const res = csvEditorEngine.executeSync(
      { buffer: u8, filename: 'catalog.xlsx' },
      { isFr: true }
    );

    expect(res.headers).toEqual(['SKU', 'Price']);
    expect(res.rows).toEqual([['ABC-1', '49.99']]);
    expect(res.documentName).toBe('catalog');
    expect(res.format).toBe('xlsx');
  });

  it('aborts when signal is aborted', () => {
    const controller = new AbortController();
    controller.abort();

    expect(() =>
      csvEditorEngine.executeSync({ mode: 'blank' }, { signal: controller.signal })
    ).toThrow('aborted');
  });

  it('asynchronously executes and returns a ToolResult with CSV blob', async () => {
    const result = await csvEditorEngine.execute({
      mode: 'sample',
      exportFormat: 'csv',
    });

    expect(result.data.headers.length).toBeGreaterThan(0);
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('text/csv;charset=utf-8');
    expect(result.filename.endsWith('.csv')).toBe(true);
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('asynchronously executes and returns a ToolResult with Excel blob', async () => {
    const result = await csvEditorEngine.execute({
      mode: 'blank',
      exportFormat: 'xlsx',
    });

    expect(result.data.rows.length).toBe(5);
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toContain('spreadsheetml');
    expect(result.filename.endsWith('.xlsx')).toBe(true);
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('exports CSV and Excel blobs correctly using exportBlob helper', async () => {
    const headers = ['A', 'B'];
    const rows = [['1', '2']];

    const csvBlob = csvEditorEngine.exportBlob(headers, rows, 'csv', ';');
    expect(csvBlob.type).toContain('text/csv');
    const csvText = await csvBlob.text();
    expect(csvText).toContain('A;B');
    expect(csvText).toContain('1;2');

    const xlsxBlob = csvEditorEngine.exportBlob(headers, rows, 'xlsx');
    expect(xlsxBlob.type).toContain('spreadsheetml');
    expect(xlsxBlob.size).toBeGreaterThan(0);
  });
});
