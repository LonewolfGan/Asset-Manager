import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import WordToText from '@/pages/word-to-text';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('wouter', () => ({
  useLocation: () => ['/word-to-text', vi.fn()],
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
        'word-to-text': {
          title: 'Word to Text',
          description: 'Extract plain text from Microsoft Word (.docx, .doc) documents securely.',
        },
      },
      wordToText: {
        convertBtn: 'Extract text',
        convertAnother: 'Change file',
        downloadTxt: 'Download text file',
        converting: 'Extracting plain text...',
        copyText: 'Copy text',
        copiedText: 'Copied!',
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

describe('Word to Text Page UI with useToolWorkflow (TDD)', () => {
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
      root.render(React.createElement(WordToText));
    });

    const dropzone =
      container.querySelector('[data-testid="dropzone"]') ||
      container.querySelector('input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain('Word');
    expect(container.textContent).toContain('Drag & drop your Word document');
  });

  it('stages valid word file and transitions to Staging scene', async () => {
    await act(async () => {
      root.render(React.createElement(WordToText));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['mock content'], 'test.docx', {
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

    expect(container.textContent).toContain('test.docx');
    expect(container.textContent).toContain('Extract text');
  });
});
