import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import WordToEpub from '@/pages/word-to-epub';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/word-to-epub', vi.fn()],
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
        'word-to-epub': {
          title: 'Word to EPUB',
          description: 'Convert Word (.docx, .doc) manuscripts into universal EPUB digital books.',
        },
      },
      wordToEpub: {
        convertBtn: 'Convert to EPUB',
        convertAnother: 'Change file',
        downloadEpub: 'Download EPUB e-book',
        converting: 'Compiling EPUB e-book...',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Word to EPUB Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(WordToEpub));
    });

    const dropzone =
      container.querySelector('[data-testid="dropzone"]') ||
      container.querySelector('input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain('Word');
    expect(container.textContent).toContain('Drag and drop your Word document');
  });

  it('stages valid word file and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(WordToEpub));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['mock content'], 'manuscript.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    await act(async () => {
      const event = new Event('change', { bubbles: true });
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: false,
      });
      fileInput.dispatchEvent(event);
    });

    expect(container.textContent).toContain('manuscript.docx');
    expect(container.textContent).toContain('Convert to EPUB');
  });
});
