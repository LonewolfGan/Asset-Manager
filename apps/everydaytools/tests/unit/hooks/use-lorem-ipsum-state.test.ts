import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useLoremIpsumState } from '@/hooks/use-lorem-ipsum-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
}));

describe('useLoremIpsumState', () => {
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

  it('initializes with default settings (paragraphs, count 3, classic flavor, plain format, startWithClassic true)', async () => {
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.unit).toBe('paragraphs');
    expect(hook.count).toBe(3);
    expect(hook.flavor).toBe('classic');
    expect(hook.format).toBe('plain');
    expect(hook.startWithClassic).toBe(true);
    expect(hook.blocks).toHaveLength(3);
    expect(hook.fullText).toContain('Lorem ipsum dolor sit amet');
  });

  it('updates unit and clamps count accordingly', async () => {
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleUnitSelect('words');
    });
    expect(hook.unit).toBe('words');
    expect(hook.count).toBeGreaterThanOrEqual(15);

    await act(async () => {
      hook.handleUnitSelect('paragraphs');
    });
    expect(hook.unit).toBe('paragraphs');
    expect(hook.count).toBeLessThanOrEqual(20);
  });

  it('increments and decrements count via handleCountChange', async () => {
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleCountChange(2);
    });
    expect(hook.count).toBe(5);

    await act(async () => {
      hook.handleCountChange(-3);
    });
    expect(hook.count).toBe(2);
  });

  it('supports format switching to html, markdown, and json', async () => {
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.setFormat('html');
    });
    expect(hook.format).toBe('html');

    await act(async () => {
      hook.setFormat('json');
    });
    expect(hook.format).toBe('json');

    await act(async () => {
      hook.setFormat('markdown');
    });
    expect(hook.format).toBe('markdown');
  });

  it('supports toggling startWithClassic', async () => {
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.setStartWithClassic(false);
    });
    expect(hook.startWithClassic).toBe(false);
  });

  it('regenerates text and triggers refreshing animation state', async () => {
    vi.useFakeTimers();
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleRegenerate();
    });
    expect(hook.isRefreshing).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(hook.isRefreshing).toBe(false);
    vi.useRealTimers();
  });

  it('handles rapid consecutive regenerations safely', async () => {
    vi.useFakeTimers();
    let hook!: ReturnType<typeof useLoremIpsumState>;
    function Harness() {
      hook = useLoremIpsumState();
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleRegenerate();
      hook.handleRegenerate();
    });
    expect(hook.isRefreshing).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(hook.isRefreshing).toBe(false);
    vi.useRealTimers();
  });
});
