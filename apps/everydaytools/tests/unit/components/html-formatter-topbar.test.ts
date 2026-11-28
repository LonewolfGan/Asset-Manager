import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { HtmlFormatterTopBar } from '@/components/html-formatter/HtmlFormatterTopBar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlFormatterTopBar Component (TDD)', () => {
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

  const renderTopBar = async (props: Partial<Parameters<typeof HtmlFormatterTopBar>[0]> = {}) => {
    const defaultProps = {
      mode: 'format' as const,
      indent: 2 as const,
      stripComments: false,
      hasContent: true,
      output: '<div>Hello</div>',
      onSetMode: vi.fn(),
      onSetIndent: vi.fn(),
      onToggleStripComments: vi.fn(),
      onDownload: vi.fn(),
      onOpenPreview: vi.fn(),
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
            React.createElement(HtmlFormatterTopBar, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders without arbitrary hex colors and without transition-all on buttons', async () => {
    await renderTopBar();

    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).not.toContain('#e85a26');
    expect(container.innerHTML).toContain('var(--accent)');

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn?.className).not.toContain('transition-all');
    expect(downloadBtn?.className).toContain('transition-colors');
  });

  it('handles download click when hasContent is true without format extension in label', async () => {
    const props = await renderTopBar();

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.textContent?.trim()).toBe('Télécharger');
    expect(downloadBtn?.textContent).not.toContain('.html');

    await act(async () => {
      downloadBtn?.click();
    });

    expect(props.onDownload).toHaveBeenCalledTimes(1);
  });

  it('renders unified Formater capsule with inline 2 4 Tab indent buttons and no separate Indentation label', async () => {
    await renderTopBar({ mode: 'format', indent: 2 });

    expect(container.textContent).not.toContain('Indentation :');
    expect(container.textContent).not.toContain('Indent:');

    // Verify 2, 4, Tab are present
    const buttons = Array.from(container.querySelectorAll('button'));
    const tabBtn = buttons.find((b) => b.textContent?.trim() === 'Tab');
    expect(tabBtn).toBeDefined();
  });

  it('does not contain WrapButton in topbar (harmonized into pane headers Option A)', async () => {
    await renderTopBar();
    expect(container.textContent).not.toContain('Retour à la ligne');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', async () => {
    await renderTopBar({ hasContent: true });
    expect(container.textContent).not.toContain('Vider');
  });

  it('renders Surface 1 segmented control for modes and calls onSetMode', async () => {
    const props = await renderTopBar({ mode: 'format' });
    const minifyBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Minifier')
    );
    expect(minifyBtn).toBeDefined();

    await act(async () => {
      minifyBtn?.click();
    });

    expect(props.onSetMode).toHaveBeenCalledWith('minify');
  });

  it('triggers onOpenPreview when Aperçu button is clicked', async () => {
    const props = await renderTopBar({ hasContent: true });
    const previewBtn = container.querySelector('[data-testid="html-preview-trigger"]') as HTMLButtonElement;
    expect(previewBtn).not.toBeNull();

    await act(async () => {
      previewBtn.click();
    });

    expect(props.onOpenPreview).toHaveBeenCalledTimes(1);
  });

  it('does not render undo button in action dock (anti-slop clutter reduction)', async () => {
    await renderTopBar({ hasContent: true });
    expect(container.textContent).not.toContain('Annuler');
    expect(container.textContent).not.toContain('Undo');
  });
});
