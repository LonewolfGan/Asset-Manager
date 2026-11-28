import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import { CsvViewerEngine } from '@/engine/engines/csv-viewer-engine';

describe('CsvViewerEngine (TDD)', () => {
  const engine = new CsvViewerEngine();

  it('parses standard comma-delimited CSV text', async () => {
    const csv = 'Name,Age,Role\nAlice,30,Developer\nBob,25,Designer';
    const res = (await engine.execute({ content: csv, filename: 'team.csv' })).data;

    expect(res.headers).toEqual(['Name', 'Age', 'Role']);
    expect(res.rows).toEqual([
      ['Alice', '30', 'Developer'],
      ['Bob', '25', 'Designer'],
    ]);
    expect(res.rowCount).toBe(2);
    expect(res.columnCount).toBe(3);
    expect(res.detectedDelimiter).toBe(',');
    expect(res.documentName).toBe('team');
    expect(res.isExcel).toBe(false);
  });

  it('throws an error on empty input content', async () => {
    await expect(engine.execute({ content: '   ' })).rejects.toThrow();
  });

  it('parses semicolon-delimited CSV and auto-detects delimiter', async () => {
    const csv = 'Produit;Prix;Quantite\nPomme;2.5;10\nOrange;3.0;5';
    const res = (await engine.execute({ content: csv, filename: 'ventes.csv' })).data;

    expect(res.detectedDelimiter).toBe(';');
    expect(res.headers).toEqual(['Produit', 'Prix', 'Quantite']);
    expect(res.rows).toHaveLength(2);
  });

  it('parses TSV (tab-delimited) text', async () => {
    const tsv = 'ID\tTitle\tStatus\n1\tTask A\tDone\n2\tTask B\tPending';
    const res = (await engine.execute({ content: tsv, filename: 'tasks.tsv' })).data;

    expect(res.detectedDelimiter).toBe('\t');
    expect(res.headers).toEqual(['ID', 'Title', 'Status']);
    expect(res.rows).toHaveLength(2);
  });

  it('normalizes missing cells to empty strings to match header length', async () => {
    const csv = 'A,B,C\n1,2\n3,4,5,6';
    const res = (await engine.execute({ content: csv })).data;

    expect(res.headers).toEqual(['A', 'B', 'C']);
    expect(res.rows[0]).toEqual(['1', '2', '']);
    expect(res.rows[1]).toEqual(['3', '4', '5']);
  });

  it('parses binary Excel buffer (XLSX) correctly', async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Item', 'Score'],
      ['Alpha', 100],
      ['Beta', 90],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });

    const res = (await engine.execute({
      buffer,
      filename: 'scores.xlsx',
    })).data;

    expect(res.isExcel).toBe(true);
    expect(res.headers).toEqual(['Item', 'Score']);
    expect(res.rows).toEqual([
      ['Alpha', '100'],
      ['Beta', '90'],
    ]);
    expect(res.rowCount).toBe(2);
  });

  it('provides synchronous executeSync method', () => {
    const csv = 'ColA,ColB\nVal1,Val2';
    const res = engine.executeSync({ content: csv });
    expect(res.headers).toEqual(['ColA', 'ColB']);
    expect(res.rows).toEqual([['Val1', 'Val2']]);
  });
});
