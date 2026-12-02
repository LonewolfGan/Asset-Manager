import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  useJsFormatterState,
  escapeHtml,
} from '@/hooks/use-js-formatter-state';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { runJsInSandbox } from '@/lib/js-formatter-sandbox';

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

  it('runJsInSandbox mounts an isolated iframe with sandbox="allow-scripts" and no allow-same-origin', async () => {
    const promise = runJsInSandbox('console.log("isolated")', false);
    const iframe = document.body.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('sandbox')).toBe('allow-scripts');

    const srcdoc = iframe?.getAttribute('srcdoc') ?? '';
    const match = srcdoc.match(/var runId = "([^"]+)"/);
    expect(match).not.toBeNull();

    window.dispatchEvent(
      new MessageEvent('message', {
        source: iframe!.contentWindow,
        data: {
          type: 'SANDBOX_DONE',
          runId: match![1],
          logs: [{ type: 'log', text: 'isolated', time: '12:00:00' }],
          duration: 1.5,
        },
      })
    );

    const result = await promise;
    expect(result.logs).toHaveLength(1);
    expect(result.logs[0]?.text).toBe('isolated');
    expect(document.body.querySelector('iframe')).toBeNull();
  });
});
