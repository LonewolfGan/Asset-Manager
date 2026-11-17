import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createExcelToPdfEngine } from '@/engine/engines/excel-to-pdf-engine';

describe('excelToPdfEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes correct engine metadata conforming to ToolEngineContract', () => {
    const engine = createExcelToPdfEngine();
    expect(engine.id).toBe('excel-to-pdf');
    expect(engine.name).toBe('Excel to PDF');
  });

  it('aborts early when AbortSignal is already triggered', async () => {
    const engine = createExcelToPdfEngine();
    const file = new File(['mock content'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow();
  });

  it('executes conversion and returns valid PDF blob and sheet metadata', async () => {
    const fakePdfBase64 = btoa('%PDF-1.7 mock binary content');
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        filename: 'bilan.pdf',
        sheetNames: ['Feuille1', 'Feuille2'],
        selectedSheet: 'Feuille2',
        pdfBase64: fakePdfBase64,
      }),
    });
    globalThis.fetch = mockFetch;

    const engine = createExcelToPdfEngine();
    const file = new File(['xlsx binary'], 'bilan.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (file as any).arrayBuffer = vi.fn().mockResolvedValue(new ArrayBuffer(16));

    const progressReports: number[] = [];
    const result = await engine.execute(file, {
      sheet: 'Feuille2',
      onProgress: (p) => progressReports.push(p.percent),
    });

    expect(mockFetch).toHaveBeenCalled();
    expect(result.filename).toBe('bilan.pdf');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.data.type).toBe('application/pdf');
    expect(result.metadata.engine).toBe('server-libreoffice');
    expect(result.metadata.selectedSheet).toBe('Feuille2');
    expect(result.metadata.sheetNames).toEqual(['Feuille1', 'Feuille2']);
    expect(progressReports).toContain(100);
  });

  it('handles server failure with clear descriptive error message', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
    });
    globalThis.fetch = mockFetch;

    const engine = createExcelToPdfEngine();
    const file = new File(['xlsx binary'], 'error.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (file as any).arrayBuffer = vi.fn().mockResolvedValue(new ArrayBuffer(16));

    await expect(engine.execute(file, { isFr: true })).rejects.toThrow('Échec de conversion serveur (502)');
  });
});
