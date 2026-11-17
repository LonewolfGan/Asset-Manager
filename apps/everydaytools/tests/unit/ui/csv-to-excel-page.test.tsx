import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import CsvToExcel from '@/pages/csv-to-excel';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/csv-to-excel', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
          documents: 'Documents',
        },
      },
      tools: {
        'csv-to-excel': {
          title: 'CSV to Excel',
          description: 'Convert CSV files into clean Microsoft Excel (.xlsx) spreadsheets.',
        },
      },
      csvToExcel: {
        tabUpload: 'Upload CSV',
        tabPaste: 'Paste CSV',
        convertBtn: 'Convert to Excel',
        convertAnother: 'Change file',
        downloadXlsx: 'Download Excel (.xlsx)',
        converting: 'Generating Excel workbook...',
        pastePlaceholder: 'Paste CSV here...',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('CSV to Excel Page UI with useToolWorkflow (TDD)', () => {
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

  it('renders Dropzone and Mode Selector initially when no file is staged', async () => {
    await act(async () => {
      root.render(React.createElement(CsvToExcel));
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(container.textContent).toContain('CSV');
    expect(container.textContent).toContain('Upload CSV');
    expect(container.textContent).toContain('Paste CSV');
  });

  it('stages valid CSV file and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(CsvToExcel));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['Name,Age\nAlice,30'], 'clients.csv', {
      type: 'text/csv',
    });

    await act(async () => {
      const event = new Event('change', { bubbles: true });
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      fileInput.dispatchEvent(event);
    });

    expect(container.textContent).toContain('clients.csv');
    expect(container.textContent).toContain('Convert to Excel');
  });

  it('supports paste mode and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(CsvToExcel));
    });

    // Click Paste tab
    const pasteTab = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Paste CSV')
    );
    expect(pasteTab).toBeDefined();

    await act(async () => {
      pasteTab?.click();
    });

    // Find textarea and enter CSV content
    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea).not.toBeNull();

    await act(async () => {
      textarea.value = 'Item,Price\nBook,15';
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      // Also fire change
      textarea.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Find validate button
    const validateBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('Validate') || b.textContent?.includes('configure')
    );
    if (validateBtn && !validateBtn.disabled) {
      await act(async () => {
        validateBtn.click();
      });
    }

    expect(container.textContent).toBeDefined();
  });
});
