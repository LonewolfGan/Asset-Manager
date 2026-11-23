import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useBackgroundRemoverState } from '@/hooks/use-background-remover-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('useBackgroundRemoverState hook TDD', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    globalThis.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  function renderHookHelper(cb: (state: ReturnType<typeof useBackgroundRemoverState>) => void) {
    function TestComponent() {
      const state = useBackgroundRemoverState(true);
      cb(state);
      return React.createElement('div', null, 'rendered');
    }
    act(() => {
      root.render(React.createElement(TestComponent));
    });
  }

  it('initializes with default empty state', () => {
    let capturedState: ReturnType<typeof useBackgroundRemoverState> | null = null;
    renderHookHelper((state) => {
      capturedState = state;
    });

    expect(capturedState).not.toBeNull();
    expect(capturedState!.queueState.queue.length).toBe(0);
    expect(capturedState!.backdrop.backdropType).toBe('transparent');
    expect(capturedState!.backdrop.viewMode).toBe('split');
    expect(capturedState!.isSingle).toBe(false);
    expect(capturedState!.isInspecting).toBe(false);
    expect(capturedState!.isCompositing).toBe(false);
  });

  it('resets all state on handleFullReset', () => {
    let capturedState: ReturnType<typeof useBackgroundRemoverState> | null = null;
    renderHookHelper((state) => {
      capturedState = state;
    });

    act(() => {
      capturedState!.setInspectedIndex(2);
      capturedState!.backdrop.setBackdropType('white');
      capturedState!.handleFullReset();
    });

    expect(capturedState!.inspectedIndex).toBeNull();
    expect(capturedState!.backdrop.backdropType).toBe('transparent');
    expect(capturedState!.queueState.queue.length).toBe(0);
  });
});
