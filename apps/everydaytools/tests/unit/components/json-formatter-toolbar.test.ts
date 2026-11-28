import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { JsonFormatterToolbar } from '@/components/json-formatter/JsonFormatterToolbar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JsonFormatterToolbar Component (TDD)', () => {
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

  const renderToolbar = async (props: Partial<Parameters<typeof JsonFormatterToolbar>[0]> = {}) => {
    const defaultProps = {
      viewTab: 'code' as const,
      onViewTabChange: vi.fn(),
      yamlMode: false,
      onToggleYamlMode: vi.fn(),
      isParseOk: true,
      hasData: true,
      isArrayRoot: false,
      arrayLength: 0,
      isMinified: false,
      isSorted: false,
      indentSize: 2 as const,
      onFormat: vi.fn(),
      onMinify: vi.fn(),
      onSortKeys: vi.fn(),
      canClear: true,
      onClear: vi.fn(),
      outputCode: '{\n  "name": "EverydayTools"\n}',
      onDownload: vi.fn(),
      isFr: true,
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
            React.createElement(JsonFormatterToolbar, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders toolbar buttons and handles download click', async () => {
    const props = await renderToolbar();

    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);

    const downloadBtn = Array.from(buttons).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.disabled).toBe(false);

    await act(async () => {
      downloadBtn?.click();
    });

    expect(props.onDownload).toHaveBeenCalledTimes(1);
  });

  it('disables download button when outputCode is empty', async () => {
    await renderToolbar({ outputCode: '' });

    const buttons = container.querySelectorAll('button');
    const downloadBtn = Array.from(buttons).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.disabled).toBe(true);
  });

  it('renders pure download label without appending format extension', async () => {
    await renderToolbar({ yamlMode: true });

    const buttons = container.querySelectorAll('button');
    const downloadBtn = Array.from(buttons).find((b) =>
      b.textContent?.includes('Télécharger')
    );
    expect(downloadBtn).toBeDefined();
    expect(downloadBtn?.textContent).not.toContain('.yaml');
    expect(downloadBtn?.textContent).not.toContain('.json');
    expect(downloadBtn?.textContent?.trim()).toBe('Télécharger');
  });

  it('uses design system token var(--accent) instead of arbitrary hex #FF6B35', async () => {
    await renderToolbar({ yamlMode: true, indentSize: 2 });
    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).toContain('var(--accent)');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', async () => {
    await renderToolbar({ canClear: true });
    expect(container.textContent).not.toContain('Effacer');
    expect(container.textContent).not.toContain('Vider');
    expect(container.textContent).not.toContain('Clear');
  });

  it('does not contain Undo or Escape buttons (clean toolbar anti-slop)', async () => {
    await renderToolbar();
    const buttons = Array.from(container.querySelectorAll('button'));
    const undoBtn = buttons.find(
      (b) => b.textContent?.includes('Annuler') || b.textContent?.includes('Undo')
    );
    const escapeBtn = buttons.find(
      (b) => b.textContent?.includes('Échapper') || b.textContent?.includes('Escape')
    );
    expect(undoBtn).toBeUndefined();
    expect(escapeBtn).toBeUndefined();
  });

  it('toggles sort button active state with clear visual indicator and aria-pressed', async () => {
    await renderToolbar({ isSorted: false });
    let sortBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Trier A-Z')
    );
    expect(sortBtn).toBeDefined();
    expect(sortBtn?.getAttribute('aria-pressed')).toBe('false');
    expect(sortBtn?.className).not.toContain('bg-zinc-900');

    await renderToolbar({ isSorted: true });
    sortBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Trier A-Z')
    );
    expect(sortBtn).toBeDefined();
    expect(sortBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(sortBtn?.className).toContain('bg-zinc-900');
  });

  it('renders a unified output action dock containing Copy and Download buttons', async () => {
    await renderToolbar();
    const dock = container.querySelector('[data-testid="json-output-action-dock"]');
    expect(dock).toBeDefined();
    expect(dock).not.toBeNull();
    const buttons = dock?.querySelectorAll('button');
    expect(buttons?.length).toBe(2);
  });

  it('renders output action dock with full-width responsive classes to avoid isolated right alignment on mobile', async () => {
    await renderToolbar();
    const dock = container.querySelector('[data-testid="json-output-action-dock"]');
    expect(dock).toBeTruthy();
    expect(dock?.className).toContain('w-full');
    expect(dock?.className).toContain('sm:w-auto');
  });
});
