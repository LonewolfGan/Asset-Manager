import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  useJsFormatterState,
  escapeHtml,
} from '@/hooks/use-js-formatter-state';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('useJsFormatterState Hook & Security (TDD)', () => {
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

  it('escapeHtml prevents DOM XSS injection by encoding sensitive entities', () => {
    const malicious = '<script>alert("XSS & \'pwned\'")</script>';
    const sanitized = escapeHtml(malicious);
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('</script>');
    expect(sanitized).toContain('&lt;script&gt;');
    expect(sanitized).toContain('&quot;XSS &amp; &#039;pwned&#039;&quot;');
  });

  it('provides workflow actions to load samples, format, and detect issues', async () => {
    let hook!: ReturnType<typeof useJsFormatterState>;

    function Harness() {
      hook = useJsFormatterState({ isFr: true });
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

    expect(hook.mode).toBe('format');
    expect(hook.hasContent).toBe(false);
    expect(hook.issues).toEqual([]);

    await act(async () => {
      hook.handleLoadSample('asyncFetch');
    });

    expect(hook.hasContent).toBe(true);
    expect(hook.input).toContain('fetchUserProfile');
    expect(hook.output).toContain('fetchUserProfile');
    expect(hook.issues).toEqual([]);

    await act(async () => {
      hook.handleInputChange('function broken() { if (true) { console.log(1); }');
    });

    expect(hook.issues.length).toBeGreaterThan(0);
  });
});
