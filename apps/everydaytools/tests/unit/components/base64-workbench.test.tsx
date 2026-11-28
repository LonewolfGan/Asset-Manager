import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Base64Workbench } from '@/components/base64/Base64Workbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('Base64Workbench Modernization (TDD RED Phase)', () => {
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

  const defaultProps = {
    isDragOver: false,
    onDragOver: vi.fn(),
    onDragLeave: vi.fn(),
    onDrop: vi.fn(),
    sourceProps: {
      mode: 'encode' as const,
      input: 'Sample raw input',
      inputBytes: 16,
      wordWrap: true,
      onInputChange: vi.fn(),
      fileInfo: null,
      onRemoveFile: vi.fn(),
      fileInputRef: { current: null },
      onFileUpload: vi.fn(),
      error: '',
      isFr: true,
    },
    resultProps: {
      mode: 'encode' as const,
      output: 'U2FtcGxlIHJhdyBpbnB1dA==',
      outputBytes: 24,
      wordWrap: true,
      onWordWrapToggle: vi.fn(),
      outputTab: 'text' as const,
      onOutputTabChange: vi.fn(),
      detectedBinary: null,
      isFr: true,
    },
    isFr: true,
  };

  it('contains zero arbitrary hex #FF6B35 and zero wrap buttons on either pane', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(Base64Workbench, { ...defaultProps, isDragOver: true })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).toContain('studio-drag-overlay');
    // Zero wrap buttons on both panes
    expect(html).not.toContain('studio-source-wrap');
    expect(html).not.toContain('studio-output-wrap');
  });

  it('renders StudioCodeEditor in both panes with zero raw textareas', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(Base64Workbench, defaultProps)
          )
        )
      );
    });

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(2);
  });

  it('renders image preview when outputTab is preview and binary is detected', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(Base64Workbench, {
              ...defaultProps,
              resultProps: {
                ...defaultProps.resultProps,
                outputTab: 'preview',
                detectedBinary: {
                  mimeType: 'image/png',
                  extension: 'png',
                  isImage: true,
                  dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
                  buffer: new Uint8Array(),
                },
              },
            })
          )
        )
      );
    });

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    // In preview mode, only source pane has CodeMirror editor
    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(1);

    const img = container.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('data:image/png;base64,iVBORw0KGgo=');
  });
});
