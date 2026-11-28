import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import PdfRepair from '@/pages/pdf-repair';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/pdf-repair', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
          pdf: 'PDF',
        },
      },
      tools: {
        'pdf-repair': {
          title: 'Repair PDF',
          description: 'Analyze and restore damaged, corrupt, or unreadable PDF files.',
        },
      },
      pdfRepair: {
        repairBtn: 'Repair PDF document',
        repairing: 'Repairing document...',
        convertAnother: 'Repair another PDF',
        downloadRepaired: 'Download repaired PDF',
        error: 'Repair failed',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('PdfRepair Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(PdfRepair));
    });

    const dropzone = container.querySelector('[data-testid="dropzone"]') || container.querySelector('input[type="file"]');
    expect(dropzone).toBeTruthy();
    expect(container.textContent).toContain('Repair PDF');
  });
});
