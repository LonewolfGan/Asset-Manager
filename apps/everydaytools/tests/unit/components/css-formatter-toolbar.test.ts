import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { CssFormatterToolbar } from '@/components/css-formatter/CssFormatterToolbar';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CssFormatterToolbar Component (TDD)', () => {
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

  const renderToolbar = async (props: Partial<Parameters<typeof CssFormatterToolbar>[0]> = {}) => {
    const defaultProps = {
      mode: 'format' as const,
      indent: 2 as const,
      sortProperties: false,
      stripComments: false,
      hasContent: true,
      output: '.btn { color: red; }',
      isFr: true,
      onSetMode: vi.fn(),
      onSetIndent: vi.fn(),
      onToggleSortProperties: vi.fn(),
      onToggleStripComments: vi.fn(),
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
            React.createElement(CssFormatterToolbar, defaultProps)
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

  it('renders unified Formater capsule with inline 2 4 Tab indent buttons and no separate Indentation label', async () => {
    await renderToolbar({ mode: 'format', indent: 2 });

    expect(container.textContent).not.toContain('Indentation :');
    expect(container.textContent).not.toContain('Indent:');

    // Verify 2, 4, Tab are present inside the unified capsule
    const buttons = Array.from(container.querySelectorAll('button'));
    const tabBtn = buttons.find((b) => b.textContent?.trim() === 'Tab');
    expect(tabBtn).toBeDefined();
  });

  it('renders mode and state toggles for format, minify, sort, and strip comments', async () => {
    const props = await renderToolbar({ mode: 'format' });

    const buttons = Array.from(container.querySelectorAll('button'));
    const minifyBtn = buttons.find((b) => b.textContent?.includes('Minifier'));
    const sortBtn = buttons.find((b) => b.textContent?.includes('Trier A-Z'));
    const stripBtn = buttons.find((b) => b.textContent?.includes('Nettoyer commentaires'));

    expect(minifyBtn).toBeDefined();
    expect(sortBtn).toBeDefined();
    expect(stripBtn).toBeDefined();

    await act(async () => {
      minifyBtn?.click();
    });
    expect(props.onSetMode).toHaveBeenCalledWith('minify');

    await act(async () => {
      sortBtn?.click();
    });
    expect(props.onToggleSortProperties).toHaveBeenCalledWith(true);

    await act(async () => {
      stripBtn?.click();
    });
    expect(props.onToggleStripComments).toHaveBeenCalledWith(true);
  });

  it('does not contain preview button in toolbar (anti-slop: css cannot be faithfully previewed without context html)', async () => {
    await renderToolbar();

    expect(container.textContent).not.toContain('Aperçu');
    expect(container.textContent).not.toContain('Preview');
    expect(container.querySelector('[data-testid="css-preview-trigger"]')).toBeNull();
  });

  it('renders unified action dock with strictly Download label without file extension', async () => {
    const props = await renderToolbar();

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.textContent?.trim()).toBe('Télécharger');
    expect(downloadBtn?.textContent).not.toContain('.css');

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

  it('does not contain WrapButton in toolbar (harmonized into pane headers Option A)', async () => {
    await renderToolbar();
    expect(container.textContent).not.toContain('Retour à la ligne');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', async () => {
    await renderToolbar();
    expect(container.textContent).not.toContain('Vider');
  });
});
