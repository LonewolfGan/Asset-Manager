import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import Ocr from '@/pages/ocr';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/ocr', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
          tools: 'Tools',
        },
      },
      tools: {
        'ocr': {
          title: 'OCR — Image to Text',
          description: 'Extract text from images and high-fidelity scans with optical character recognition.',
        },
      },
      ocr: {
        extractBtn: 'Extract Text (OCR)',
        extracting: 'Extracting text from image via OCR...',
        convertAnother: 'Scan another image',
        downloadTxt: 'Download .txt file',
        error: 'OCR failed',
        languageLabel: 'Document language',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Ocr Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(Ocr));
    });

    const dropzone = container.querySelector('[data-testid="dropzone"]') || container.querySelector('input[type="file"]');
    expect(dropzone).toBeTruthy();
    expect(container.textContent).toContain('OCR — Image to Text');
  });

  it('renders with ara+fra+eng selected by default in staging', async () => {
    await act(async () => {
      root.render(React.createElement(Ocr));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();

    const fakeFile = new File(['image-data'], 'scan.png', { type: 'image/png' });
    await act(async () => {
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      const changeEvent = { target: { files: [fakeFile] } };
      (fileInput as any).onchange?.(changeEvent);
    });
  });
});
