import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import PdfOcr from '@/pages/pdf-ocr';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/pdf-ocr', vi.fn()],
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
        'pdf-ocr': {
          title: 'PDF OCR — Scanned Document to Text',
          description: 'Extract text from scanned PDF documents.',
        },
      },
      pdfOcr: {
        convertBtn: 'Extract Text (OCR)',
        converting: 'Optical text recognition in progress...',
        convertAnother: 'Scan another PDF',
        downloadTxt: 'Download .txt file',
        error: 'OCR failed',
        language: 'Document language',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('PdfOcr Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(PdfOcr));
    });

    const dropzone = container.querySelector('[data-testid="dropzone"]') || container.querySelector('input[type="file"]');
    expect(dropzone).toBeTruthy();
    expect(container.textContent).toContain('PDF OCR — Scanned Document to Text');
  });
});
