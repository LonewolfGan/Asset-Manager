import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useSpeedTestState } from '@/hooks/use-speed-test-state';
import { LocaleProvider } from '@/contexts/locale-context';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
  trackToolError: vi.fn(),
}));

describe('useSpeedTestState', () => {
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

  it('initializes in idle phase with null speeds and empty waveform', async () => {
    let hook!: ReturnType<typeof useSpeedTestState>;
    function Harness() {
      hook = useSpeedTestState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(LocaleProvider, null, React.createElement(Harness)));
    });

    expect(hook.phase).toBe('idle');
    expect(hook.currentSpeed).toBe(0);
    expect(hook.downloadSpeed).toBeNull();
    expect(hook.uploadSpeed).toBeNull();
    expect(hook.ping).toBeNull();
    expect(hook.jitter).toBeNull();
    expect(hook.assessment).toBeNull();
    expect(hook.waveform).toEqual([]);
    expect(hook.errorMessage).toBeNull();
  });

  it('generates diagnostic summary text in French and English', async () => {
    let hookFr!: ReturnType<typeof useSpeedTestState>;
    function HarnessFr() {
      hookFr = useSpeedTestState(true);
      return null;
    }

    let hookEn!: ReturnType<typeof useSpeedTestState>;
    function HarnessEn() {
      hookEn = useSpeedTestState(false);
      return null;
    }

    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(HarnessFr),
          React.createElement(HarnessEn)
        )
      );
    });

    const summaryFr = hookFr.getSummaryText();
    expect(summaryFr).toContain('Test de Débit Internet');
    expect(summaryFr).toContain('Téléchargement');

    const summaryEn = hookEn.getSummaryText();
    expect(summaryEn).toContain('Internet Speed Test');
    expect(summaryEn).toContain('Download');
  });

  it('cancels ongoing test cleanly via cancelTest', async () => {
    let hook!: ReturnType<typeof useSpeedTestState>;
    function Harness() {
      hook = useSpeedTestState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(LocaleProvider, null, React.createElement(Harness)));
    });

    await act(async () => {
      hook.cancelTest();
    });

    expect(hook.phase).toBe('idle');
    expect(hook.currentSpeed).toBe(0);
  });

  it('cleans up on unmount without throwing errors', async () => {
    let hook!: ReturnType<typeof useSpeedTestState>;
    function Harness() {
      hook = useSpeedTestState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(LocaleProvider, null, React.createElement(Harness)));
    });

    expect(() => {
      act(() => {
        root.unmount();
      });
    }).not.toThrow();
  });
});
