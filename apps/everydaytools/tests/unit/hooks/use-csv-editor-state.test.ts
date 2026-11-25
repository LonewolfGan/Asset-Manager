import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import * as XLSX from 'xlsx';
import { useCsvEditorState } from '@/hooks/use-csv-editor-state';
import { LocaleProvider } from '@/contexts/locale-context';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
  trackToolError: vi.fn(),
}));

const mockDownloadBlob = vi.fn();
vi.mock('@/lib/download', () => ({
  downloadBlob: (blob: Blob, filename: string) => mockDownloadBlob(blob, filename),
}));

let mockHandoffFile: File | null = null;
let mockHandoffText: string | null = null;

vi.mock('@/lib/file-handoff', () => ({
  consumeHandoffFile: () => {
    const f = mockHandoffFile;
    mockHandoffFile = null;
    return f;
  },
  consumeHandoffText: () => {
    const t = mockHandoffText;
    mockHandoffText = null;
    return t;
  },
}));

describe('useCsvEditorState', () => {
  let container: HTMLDivElement;
  let root: Root;
  let hookValue: ReturnType<typeof useCsvEditorState>;

  const TestConsumer: React.FC<{ isFr?: boolean }> = ({ isFr = true }) => {
    hookValue = useCsvEditorState(isFr);
    return null;
  };

  const renderComponent = async (isFr = true) => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(TestConsumer, { isFr })
        )
      );
    });
  };

  beforeEach(() => {
    mockHandoffFile = null;
    mockHandoffText = null;
    mockDownloadBlob.mockClear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('starts in unready state with empty headers and rows', async () => {
    await renderComponent(true);
    expect(hookValue.table.isReady).toBe(false);
    expect(hookValue.table.headers).toEqual([]);
    expect(hookValue.table.rows).toEqual([]);
  });

  it('loads sample table via table.handleLoadSample', async () => {
    await renderComponent(true);

    act(() => {
      hookValue.table.handleLoadSample();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers.length).toBeGreaterThan(0);
    expect(hookValue.table.rows.length).toBeGreaterThan(0);
    expect(hookValue.table.documentName).toBe('donnees_exemple');
  });

  it('creates blank table via table.handleStartBlank', async () => {
    await renderComponent(true);

    act(() => {
      hookValue.table.handleStartBlank();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers).toHaveLength(4);
    expect(hookValue.table.rows).toHaveLength(5);
  });

  it('processes uploaded CSV file', async () => {
    await renderComponent(true);

    const file = new File(['Col1,Col2\nVal1,Val2'], 'test.csv', { type: 'text/csv' });
    await act(async () => {
      hookValue.processUploadedFile(file);
      await Promise.resolve();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers).toEqual(['Col1', 'Col2']);
    expect(hookValue.table.rows).toEqual([['Val1', 'Val2']]);
  });

  it('processes uploaded Excel file', async () => {
    await renderComponent(true);

    const ws = XLSX.utils.aoa_to_sheet([
      ['Code', 'Qty'],
      ['X1', 10],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Feuille1');
    const u8 = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    const file = new File([u8], 'inventory.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    await act(async () => {
      hookValue.processUploadedFile(file);
      await Promise.resolve();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers).toEqual(['Code', 'Qty']);
    expect(hookValue.table.rows).toEqual([['X1', '10']]);
  });

  it('manages drag and drop state', async () => {
    await renderComponent(true);

    const preventDefault = vi.fn();
    const stopPropagation = vi.fn();

    act(() => {
      hookValue.handleDragOver({
        preventDefault,
        stopPropagation,
      } as unknown as React.DragEvent);
    });

    expect(hookValue.isDragging).toBe(true);

    act(() => {
      hookValue.handleDragLeave();
    });

    expect(hookValue.isDragging).toBe(false);

    const mockDropFile = new File(['A,B\n1,2'], 'drop.csv', { type: 'text/csv' });
    await act(async () => {
      hookValue.handleDrop({
        preventDefault,
        stopPropagation,
        dataTransfer: {
          files: [mockDropFile],
        },
      } as unknown as React.DragEvent);
      await Promise.resolve();
    });

    expect(hookValue.isDragging).toBe(false);
    expect(hookValue.table.isReady).toBe(true);
  });

  it('exports CSV with SSOT downloadBlob', async () => {
    await renderComponent(true);

    act(() => {
      hookValue.table.handleLoadSample();
    });

    act(() => {
      hookValue.handleExportCsv(';');
    });

    expect(mockDownloadBlob).toHaveBeenCalledTimes(1);
    expect(mockDownloadBlob.mock.calls[0][1]).toBe('donnees_exemple.csv');
    expect(hookValue.showExportMenu).toBe(false);
  });

  it('exports Excel with SSOT downloadBlob', async () => {
    await renderComponent(true);

    act(() => {
      hookValue.table.handleLoadSample();
    });

    act(() => {
      hookValue.handleExportExcel();
    });

    expect(mockDownloadBlob).toHaveBeenCalledTimes(1);
    expect(mockDownloadBlob.mock.calls[0][1]).toBe('donnees_exemple.xlsx');
    expect(hookValue.showExportMenu).toBe(false);
  });

  it('consumes handoff file on mount', async () => {
    const mockFile = new File(['Nom,Age\nAlice,30'], 'data.csv', { type: 'text/csv' });
    mockHandoffFile = mockFile;

    await renderComponent(true);

    await act(async () => {
      await Promise.resolve();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers).toEqual(['Nom', 'Age']);
    expect(hookValue.table.rows).toEqual([['Alice', '30']]);
  });

  it('consumes handoff text on mount when available', async () => {
    mockHandoffText = 'Produit,Prix\nLivre,15';

    await renderComponent(true);

    await act(async () => {
      await Promise.resolve();
    });

    expect(hookValue.table.isReady).toBe(true);
    expect(hookValue.table.headers).toEqual(['Produit', 'Prix']);
    expect(hookValue.table.rows).toEqual([['Livre', '15']]);
  });

  it('resets state when handleReset is called', async () => {
    await renderComponent(true);

    act(() => {
      hookValue.table.handleLoadSample();
    });
    expect(hookValue.table.isReady).toBe(true);

    act(() => {
      hookValue.handleReset();
    });

    expect(hookValue.table.isReady).toBe(false);
    expect(hookValue.table.headers).toEqual([]);
    expect(hookValue.table.rows).toEqual([]);
  });
});
