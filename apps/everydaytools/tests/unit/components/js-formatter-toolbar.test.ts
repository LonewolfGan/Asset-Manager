import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { JsFormatterToolbar } from '@/components/js-formatter/JsFormatterToolbar';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JsFormatterToolbar Component (TDD)', () => {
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
  });

  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  const renderToolbar = async (props: Partial<Parameters<typeof JsFormatterToolbar>[0]> = {}) => {
    const defaultProps = {
      mode: 'format' as const,
      setMode: vi.fn(),
      language: 'javascript' as const,
      setLanguage: vi.fn(),
      indent: 2 as const,
      setIndent: vi.fn(),
      semicolons: true,
      setSemicolons: vi.fn(),
      quotes: 'preserve' as const,
      setQuotes: vi.fn(),
      stripComments: false,
      setStripComments: vi.fn(),
      hasContent: true,
      output: 'const x = 1;',
      isFr: true,
      onDownload: vi.fn(),
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsFormatterToolbar, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('contains zero arbitrary hex colors #FF6B35 or #e85a26 and uses transition-colors', async () => {
    await renderToolbar();

    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).not.toContain('#e85a26');
    expect(container.innerHTML).toContain('var(--accent)');

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn?.className).not.toContain('transition-all');
    expect(downloadBtn?.className).toContain('transition-colors');
  });

  it('renders language switcher JS / TS in a compact capsule', async () => {
    const props = await renderToolbar({ language: 'javascript' });

    const buttons = Array.from(container.querySelectorAll('button'));
    const jsBtn = buttons.find((b) => b.textContent?.trim() === 'JS');
    const tsBtn = buttons.find((b) => b.textContent?.trim() === 'TS');

    expect(jsBtn).toBeDefined();
    expect(tsBtn).toBeDefined();

    await act(async () => {
      tsBtn?.click();
    });
    expect(props.setLanguage).toHaveBeenCalledWith('typescript');
  });

  it('renders unified Formater capsule with inline 2 4 Tab indent buttons and no separate Indentation label', async () => {
    await renderToolbar({ mode: 'format', indent: 2 });

    expect(container.textContent).not.toContain('Indentation :');
    expect(container.textContent).not.toContain('Indent:');

    const buttons = Array.from(container.querySelectorAll('button'));
    const tabBtn = buttons.find((b) => b.textContent?.trim() === 'Tab');
    expect(tabBtn).toBeDefined();
  });

  it('renders quotes capsule without separate Guillemets label', async () => {
    const props = await renderToolbar({ mode: 'format', quotes: 'preserve' });

    expect(container.textContent).not.toContain('Guillemets :');
    expect(container.textContent).not.toContain('Quotes:');

    const buttons = Array.from(container.querySelectorAll('button'));
    const singleQuotesBtn = buttons.find((b) => b.textContent?.trim() === "' '");
    expect(singleQuotesBtn).toBeDefined();

    await act(async () => {
      singleQuotesBtn?.click();
    });
    expect(props.setQuotes).toHaveBeenCalledWith('single');
  });

  it('renders mode and state toggles for format, minify, semicolons, and strip comments', async () => {
    const props = await renderToolbar({ mode: 'format', semicolons: true, stripComments: false });

    const buttons = Array.from(container.querySelectorAll('button'));
    const minifyBtn = buttons.find((b) => b.textContent?.includes('Minifier'));
    const semiBtn = buttons.find((b) => b.textContent?.includes('Points-virgules'));
    const stripBtn = buttons.find((b) => b.textContent?.includes('Nettoyer commentaires'));

    expect(minifyBtn).toBeDefined();
    expect(semiBtn).toBeDefined();
    expect(stripBtn).toBeDefined();

    await act(async () => {
      minifyBtn?.click();
    });
    expect(props.setMode).toHaveBeenCalledWith('minify');

    await act(async () => {
      semiBtn?.click();
    });
    expect(props.setSemicolons).toHaveBeenCalledWith(false);

    await act(async () => {
      stripBtn?.click();
    });
    expect(props.setStripComments).toHaveBeenCalledWith(true);
  });

  it('renders unified action dock with strictly Download label without file extension', async () => {
    const props = await renderToolbar();

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.textContent?.trim()).toBe('Télécharger');
    expect(downloadBtn?.textContent).not.toContain('.js');
    expect(downloadBtn?.textContent).not.toContain('.ts');

    await act(async () => {
      downloadBtn?.click();
    });
    expect(props.onDownload).toHaveBeenCalledTimes(1);
  });

  it('does not contain undo button in action dock (anti-slop clutter reduction)', async () => {
    await renderToolbar();

    expect(container.textContent).not.toContain('Annuler');
    expect(container.textContent).not.toContain('Undo');
  });

  it('does not contain preview / aperçu button (anti-slop: pure code beautifier)', async () => {
    await renderToolbar();

    expect(container.textContent).not.toContain('Aperçu');
    expect(container.textContent).not.toContain('Preview');
  });

  it('does not contain WrapButton in toolbar (harmonized into pane headers Option A)', async () => {
    await renderToolbar();
    expect(container.textContent).not.toContain('Retour à la ligne');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', async () => {
    await renderToolbar();
    expect(container.textContent).not.toContain('Vider');
  });
});
