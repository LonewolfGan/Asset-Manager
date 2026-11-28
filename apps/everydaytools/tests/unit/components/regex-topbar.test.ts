import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { RegexTopBar } from '@/components/regex-tester/RegexTopBar';
import { getFlagOptions, getPresets } from '@/lib/regex-tester-logic';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('RegexTopBar unified dock and centralized copy options (TDD)', () => {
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

  const defaultProps = {
    pattern: '[a-z]+',
    onPatternChange: vi.fn(),
    flags: 'g',
    onToggleFlag: vi.fn(),
    activeFlagsCount: 1,
    flagOptions: getFlagOptions(true),
    presets: getPresets(true),
    onApplyPreset: vi.fn(),
    showPresetsMenu: false,
    onShowPresetsMenuChange: vi.fn(),
    patternInputRef: { current: null },
    matches: [{ value: 'test', index: 0, length: 4, groups: [] }],
    replacedText: 'replaced',
    testString: 'test string',
    isValid: true,
    errorMsg: '',
    isFr: true,
  };

  it('contains zero arbitrary hex #FF6B35 and uses var(--accent)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexTopBar, defaultProps)
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    expect(html).toContain('focus-within:border-[var(--accent)]');
  });

  it('renders a unified dock grouping copy menu, options, and presets without pill padding', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexTopBar, defaultProps)
        )
      )
    );

    expect(html).toContain('data-testid="regex-topbar-dock"');
    expect(html).toContain('Copier');
    expect(html).toContain('Options');
    expect(html).toContain('Modèles');

    // Asserts no 'pill inside box' inner padding or rounded-md on dock buttons
    expect(html).not.toMatch(/data-testid="regex-topbar-dock"[^>]*\bp-0\.5\b/);
    expect(html).toContain('overflow-hidden');
  });

  it('copy dropdown does not contain source test text option (strictly regex targets only)', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(RegexTopBar, defaultProps)
          )
        )
      );
    });

    const copyBtn = container.querySelector('[data-testid="regex-topbar-dock"] button') as HTMLButtonElement;
    expect(copyBtn).not.toBeNull();

    await act(async () => {
      copyBtn.click();
    });

    // Check DOM for copy options
    const bodyText = document.body.textContent || '';
    expect(bodyText).toContain('Motif regex');
    expect(bodyText).not.toContain('Texte de test source');
    expect(bodyText).not.toContain('Source test text');
  });
});
