import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import WordToPdf from '@/pages/word-to-pdf';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/word-to-pdf', vi.fn()],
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
        'word-to-pdf': {
          title: 'Word to PDF',
          description: 'Convert Word (.docx, .doc) files to high-fidelity PDF documents.',
        },
      },
      wordToPdf: {
        convertBtn: 'Convert to PDF',
        convertAnother: 'Change file',
        downloadPdf: 'Download PDF file',
        converting: 'Converting to PDF...',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Word to PDF Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(WordToPdf));
    });

    const dropzone = container.querySelector('[data-testid="dropzone"]') || container.querySelector('input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain('Word');
  });
});
