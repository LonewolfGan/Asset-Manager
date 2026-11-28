import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import ReorderPdf from '@/pages/reorder-pdf';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/reorder-pdf', vi.fn()],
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
        'reorder-pdf': {
          title: 'Reorder PDF Pages',
          description: 'Rearrange, sort or remove pages from your PDF.',
        },
      },
      reorderPdf: {
        reverseOrder: 'Reverse order',
        resetOrder: 'Original order',
        saving: 'Saving...',
        savePdf: 'Save PDF',
        loadingThumbs: 'Loading thumbnails...',
        loadFailed: 'Failed to load PDF',
        saveFailed: 'Failed to save PDF',
        saveReorderedPdf: 'Download reordered PDF',
        loadDifferent: 'Reorder another document',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('ReorderPdf Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(ReorderPdf));
    });

    const dropzone = container.querySelector('[data-testid="dropzone"]') || container.querySelector('input[type="file"]');
    expect(dropzone).toBeTruthy();
    expect(container.textContent).toContain('Reorder PDF Pages');
  });
});
