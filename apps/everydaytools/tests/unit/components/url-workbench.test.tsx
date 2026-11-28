import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { UrlWorkbench } from '@/components/url-encoder/UrlWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('UrlWorkbench CodeMirror 6 Modernization (TDD RED Phase)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({
          item: () => null,
          length: 0,
          [Symbol.iterator]: function* () {},
        } as any);
    }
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

  const dummyWorkflow: any = {
    input: 'https://example.com/search?q=everyday tools',
    output: 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Deveryday%20tools',
    error: null,
    mode: 'encode',
    setMode: vi.fn(),
    encodeMode: 'component',
    setEncodeMode: vi.fn(),
    wordWrap: true,
    setWordWrap: vi.fn(),
    history: [],
    isDragging: false,
    setIsDragging: vi.fn(),
    urlInspection: { isValid: true, params: [{ key: 'q', value: 'everyday tools' }] },
    hasInput: true,
    hasOutput: true,
    hasParams: true,
    inputStats: { chars: 43, bytes: 43 },
    outputStats: { chars: 59, bytes: 59 },
    handleUpdateInput: vi.fn(),
    handleUndo: vi.fn(),
    handleSwap: vi.fn(),
    handleClear: vi.fn(),
    handleLoadSample: vi.fn(),
    handleRemoveParam: vi.fn(),
    handleFileUpload: vi.fn(),
    handleDownload: vi.fn(),
    samples: [],
  };

  it('contains zero wrap buttons on either pane and zero arbitrary hex', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(UrlWorkbench, {
            isFr: true,
            workflow: dummyWorkflow,
            copiedLabel: 'Copié !',
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    expect(html).toContain('data-testid="studio-workbench-split"');
    // Zero wrap buttons on both panes
    expect(html).not.toContain('studio-source-wrap');
    expect(html).not.toContain('studio-output-wrap');
    // Zero encodeMode badge in output header
    expect(html).not.toContain('text-[10px] font-mono px-1.5 py-0.5 rounded');
  });

  it('renders StudioCodeEditor in both panes with zero raw textareas (TDD RED Phase)', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(UrlWorkbench, {
              isFr: true,
              workflow: dummyWorkflow,
              copiedLabel: 'Copié !',
            })
          )
        )
      );
    });

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(2);
  });
});
