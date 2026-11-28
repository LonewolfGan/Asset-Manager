import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useMarkdownPreviewState } from '@/hooks/use-markdown-preview-state';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
  trackToolError: vi.fn(),
}));

const mockDownloadBlob = vi.fn();
vi.mock('@/lib/download', () => ({
  downloadBlob: (blob: Blob, filename: string) => mockDownloadBlob(blob, filename),
}));

let mockHandoffFile: File | null = null;
vi.mock('@/lib/file-handoff', () => ({
  consumeHandoffFile: () => {
    const f = mockHandoffFile;
    mockHandoffFile = null;
    return f;
  },
}));

describe('useMarkdownPreviewState', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mockHandoffFile = null;
    mockDownloadBlob.mockClear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('initializes with empty markdown and default metrics', async () => {
    let hook!: ReturnType<typeof useMarkdownPreviewState>;

    function Harness() {
      hook = useMarkdownPreviewState(true);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(Harness)
        )
      );
    });

    expect(hook.hasContent).toBe(false);
    expect(hook.markdown).toBe('');
    expect(hook.metrics.words).toBe(0);
    expect(hook.viewLayout).toBe('split');
    expect(hook.rightPaneView).toBe('preview');
  });

  it('loads sample templates and renders safe HTML', async () => {
    let hook!: ReturnType<typeof useMarkdownPreviewState>;

    function Harness() {
      hook = useMarkdownPreviewState(true);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(Harness)
        )
      );
    });

    await act(async () => {
      hook.handleLoadSample('welcomeDoc');
    });

    expect(hook.hasContent).toBe(true);
    expect(hook.markdown).toContain('# ');
    expect(hook.metrics.words).toBeGreaterThan(10);
    expect(hook.safeHtml).toContain('<h1');
  });

  it('handles undo, redo, and clear', async () => {
    let hook!: ReturnType<typeof useMarkdownPreviewState>;

    function Harness() {
      hook = useMarkdownPreviewState(true);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(Harness)
        )
      );
    });

    await act(async () => {
      hook.handleLoadSample('welcomeDoc');
    });

    expect(hook.hasContent).toBe(true);

    await act(async () => {
      hook.handleClear();
    });

    expect(hook.markdown).toBe('');
    expect(hook.history.length).toBeGreaterThan(0);

    await act(async () => {
      hook.handleUndo();
    });

    expect(hook.hasContent).toBe(true);

    await act(async () => {
      hook.handleRedo();
    });

    expect(hook.markdown).toBe('');
  });

  it('downloads markdown and standalone HTML via SSOT downloadBlob', async () => {
    let hook!: ReturnType<typeof useMarkdownPreviewState>;

    function Harness() {
      hook = useMarkdownPreviewState(true);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(Harness)
        )
      );
    });

    await act(async () => {
      hook.handleMarkdownChange('# My Title\nSome content.');
    });

    await act(async () => {
      hook.handleDownloadMd();
    });

    expect(mockDownloadBlob).toHaveBeenCalledTimes(1);
    expect(mockDownloadBlob.mock.calls[0][1]).toBe('document.md');

    await act(async () => {
      hook.handleDownloadHtml();
    });

    expect(mockDownloadBlob).toHaveBeenCalledTimes(2);
    expect(mockDownloadBlob.mock.calls[1][1]).toBe('document.html');
  });

  it('consumes handoff file on mount when available', async () => {
    const mockFile = new File(['# Handoff Doc\nPassed from handoff.'], 'guide.md', {
      type: 'text/markdown',
    });
    mockHandoffFile = mockFile;

    let hook!: ReturnType<typeof useMarkdownPreviewState>;

    function Harness() {
      hook = useMarkdownPreviewState(true);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(Harness)
        )
      );
      await Promise.resolve();
    });

    expect(hook.hasContent).toBe(true);
    expect(hook.markdown).toContain('Handoff Doc');
  });
});
