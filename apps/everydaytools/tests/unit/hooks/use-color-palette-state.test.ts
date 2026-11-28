import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useColorPaletteState } from '@/hooks/use-color-palette-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
}));

let mockHandoffText: string | null = null;
vi.mock('@/lib/file-handoff', () => ({
  consumeHandoffText: () => {
    const val = mockHandoffText;
    mockHandoffText = null;
    return val;
  },
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('useColorPaletteState Hook (TDD)', () => {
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

  it('initializes with default trending palette of 5 colors via engine', async () => {
    let hook!: ReturnType<typeof useColorPaletteState>;
    function Harness() {
      hook = useColorPaletteState({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.mode).toBe('trending');
    expect(hook.count).toBe(5);
    expect(hook.palette).toHaveLength(5);
    expect(hook.format).toBe('hex');
    expect(hook.lockedCount).toBe(0);
  });

  it('toggles lock state on a palette swatch', async () => {
    let hook!: ReturnType<typeof useColorPaletteState>;
    function Harness() {
      hook = useColorPaletteState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.palette[0].isLocked).toBe(false);

    act(() => {
      hook.toggleLock(0);
    });

    expect(hook.palette[0].isLocked).toBe(true);
    expect(hook.lockedCount).toBe(1);

    act(() => {
      hook.toggleLock(0);
    });

    expect(hook.palette[0].isLocked).toBe(false);
    expect(hook.lockedCount).toBe(0);
  });

  it('regenerates unlocked colors while preserving locked colors', async () => {
    let hook!: ReturnType<typeof useColorPaletteState>;
    function Harness() {
      hook = useColorPaletteState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    act(() => {
      hook.toggleLock(0);
    });

    const lockedHex = hook.palette[0].hex;

    act(() => {
      hook.handleRegenerate();
    });

    expect(hook.palette[0].hex).toBe(lockedHex);
    expect(hook.palette[0].isLocked).toBe(true);
  });

  it('handles harmony mode changes', async () => {
    let hook!: ReturnType<typeof useColorPaletteState>;
    function Harness() {
      hook = useColorPaletteState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    act(() => {
      hook.handleModeChange('monochromatic');
    });

    expect(hook.mode).toBe('monochromatic');
    expect(hook.palette).toHaveLength(5);
  });
});
