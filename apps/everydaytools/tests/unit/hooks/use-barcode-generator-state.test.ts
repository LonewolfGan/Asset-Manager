import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useBarcodeGeneratorState } from '@/hooks/use-barcode-generator-state';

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

vi.mock('jsbarcode', () => ({
  default: vi.fn(),
}));

describe('useBarcodeGeneratorState', () => {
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

  it('initializes with default EAN-13, valid barcode and non-pure-black ink', async () => {
    let hook!: ReturnType<typeof useBarcodeGeneratorState>;
    function Harness() {
      hook = useBarcodeGeneratorState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.symbologyId).toBe('EAN13');
    expect(hook.value).toBe('4006381333931');
    expect(hook.validation.isValid).toBe(true);
    expect(hook.history.length).toBe(0);
    // Absolute Zero prohibition: Zero Pure Black #000000
    expect(hook.inkColor).not.toBe('#000000');
  });

  it('throttles rapid keystrokes in history', async () => {
    let hook!: ReturnType<typeof useBarcodeGeneratorState>;
    function Harness() {
      hook = useBarcodeGeneratorState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    act(() => {
      hook.handleValueChange('400638133393');
    });
    act(() => {
      hook.handleValueChange('40063813339');
    });
    act(() => {
      hook.handleValueChange('4006381333');
    });

    expect(hook.history.length).toBe(1);
    expect(hook.value).toBe('4006381333');
  });

  it('supports undo and redo transitions', async () => {
    let hook!: ReturnType<typeof useBarcodeGeneratorState>;
    function Harness() {
      hook = useBarcodeGeneratorState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    act(() => {
      hook.handleValueChange('12345');
    });

    expect(hook.canRedo).toBe(false);

    act(() => {
      hook.handleUndo();
    });

    expect(hook.value).toBe('4006381333931');
    expect(hook.canRedo).toBe(true);

    act(() => {
      hook.handleRedo();
    });

    expect(hook.value).toBe('12345');
  });

  it('applies auto-fix to checksum properly', async () => {
    let hook!: ReturnType<typeof useBarcodeGeneratorState>;
    function Harness() {
      hook = useBarcodeGeneratorState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    act(() => {
      hook.handleApplyAutoFix('4006381333931');
    });

    expect(hook.value).toBe('4006381333931');
    expect(hook.history.length).toBe(1);
  });
});
