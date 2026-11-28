import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useWordCounterState } from '@/hooks/use-word-counter-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 50));

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
}));

let mockHandoffText: string | null = null;
vi.mock('@/lib/file-handoff', () => ({
  consumeHandoffFile: () => null,
  consumeHandoffText: () => {
    const val = mockHandoffText;
    mockHandoffText = null;
    return val;
  },
}));

describe('useWordCounterState', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mockHandoffText = null;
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

  it('initializes with empty text and computes zero stats', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.text).toBe('');
    expect(hook.stats.words).toBe(0);
    expect(hook.stats.characters).toBe(0);
    expect(hook.undoStack.length).toBe(0);
  });

  it('updates text via handleTextChange and computes real-time stats', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleTextChange('Bonjour le monde. Ceci est un test de comptage.');
      await flushPromises();
    });

    expect(hook.text).toBe('Bonjour le monde. Ceci est un test de comptage.');
    expect(hook.stats.words).toBe(9);
    expect(hook.stats.sentences).toBe(2);
  });

  it('throttles rapid keystrokes in undoStack', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleTextChange('H');
      hook.handleTextChange('He');
      hook.handleTextChange('Hel');
      hook.handleTextChange('Hello');
      await flushPromises();
    });

    expect(hook.undoStack.length).toBeLessThanOrEqual(2);
  });

  it('supports undo and redo accurately', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleTextChange('Initial text');
      await flushPromises();
    });

    // Artificially wait to bypass throttle
    await new Promise((resolve) => setTimeout(resolve, 1050));

    await act(async () => {
      hook.handleTextChange('Second modification');
      await flushPromises();
    });

    expect(hook.text).toBe('Second modification');

    await act(async () => {
      hook.handleUndo();
      await flushPromises();
    });

    expect(hook.text).toBe('Initial text');

    await act(async () => {
      hook.handleRedo();
      await flushPromises();
    });

    expect(hook.text).toBe('Second modification');
  });

  it('clears text and resets stats on handleClear', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleTextChange('Text to clear');
      await flushPromises();
    });

    expect(hook.text).toBe('Text to clear');

    await act(async () => {
      hook.handleClear();
      await flushPromises();
    });

    expect(hook.text).toBe('');
    expect(hook.stats.words).toBe(0);
  });

  it('transforms case accurately and updates stats', async () => {
    let hook!: ReturnType<typeof useWordCounterState>;
    function Harness() {
      hook = useWordCounterState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleTextChange('hello world');
      await flushPromises();
    });

    await act(async () => {
      hook.handleTransformCase('upper');
      await flushPromises();
    });

    expect(hook.text).toBe('HELLO WORLD');
  });
});
