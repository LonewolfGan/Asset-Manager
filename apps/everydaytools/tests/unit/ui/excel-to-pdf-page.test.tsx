import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import ExcelToPdf from '@/pages/excel-to-pdf';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/excel-to-pdf', vi.fn()],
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
        'excel-to-pdf': {
          title: 'Excel to PDF',
          description: 'Convert Excel spreadsheets (.xlsx, .xls) to vector PDF documents.',
        },
      },
      excelToPdf: {
        convertBtn: 'Convert to PDF',
        convertAnother: 'Change file',
        downloadPdf: 'Download PDF file',
        converting: 'Converting spreadsheet...',
        sheetLabel: 'Sheet to convert',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Excel to PDF Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(ExcelToPdf));
    });

    const dropzone =
      container.querySelector('[data-testid="dropzone"]') ||
      container.querySelector('input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain('Excel');
    expect(container.textContent).toContain('Drag & drop your Excel spreadsheet');
  });

  it('stages valid excel file and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(ExcelToPdf));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['mock content'], 'financials.xlsx', {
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

    expect(container.textContent).toContain('financials.xlsx');
    expect(container.textContent).toContain('Convert to PDF');
  });
});
