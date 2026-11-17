import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import ExcelToCsv from '@/pages/excel-to-csv';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/excel-to-csv', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
          excelSpreadsheets: 'Spreadsheets',
        },
      },
      tools: {
        'excel-to-csv': {
          title: 'Excel to CSV',
          description: 'Convert Excel spreadsheets (.xlsx, .xls) to delimited CSV data.',
        },
      },
      excelToCsv: {
        convertBtn: 'Convert to CSV',
        convertAnother: 'Change workbook',
        downloadCsv: 'Download .csv file',
        converting: 'Extracting data...',
        sheetLabel: 'Sheet to export',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Excel to CSV Page UI with useToolWorkflow (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.clearAllMocks();
  });

  it('renders Dropzone initially when no file is staged', async () => {
    await act(async () => {
      root.render(React.createElement(ExcelToCsv));
    });

    const dropzone =
      container.querySelector('[data-testid="dropzone"]') ||
      container.querySelector('input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain('Excel');
    expect(container.textContent).toContain('Drag & drop your Excel workbook');
  });

  it('stages valid excel file and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(ExcelToCsv));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['mock content'], 'catalog.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    await act(async () => {
      const event = new Event('change', { bubbles: true });
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      fileInput.dispatchEvent(event);
    });

    expect(container.textContent).toContain('catalog.xlsx');
    expect(container.textContent).toContain('Convert to CSV');
  });
});
