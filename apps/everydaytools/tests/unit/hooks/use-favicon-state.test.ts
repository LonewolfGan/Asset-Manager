import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useFaviconState } from '@/hooks/use-favicon-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('useFaviconState (Hook Unit Tests)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const origImage = globalThis.Image;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    globalThis.URL.revokeObjectURL = vi.fn();

    class MockImage {
      naturalWidth = 512;
      naturalHeight = 512;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    globalThis.Image = origImage;
    vi.restoreAllMocks();
  });

  function renderHook(inputFile: File | null = null, isFr: boolean = true) {
    let hookValue: ReturnType<typeof useFaviconState>;
    function TestComponent({ file }: { file: File | null }) {
      hookValue = useFaviconState(file, isFr);
      return null;
    }
    act(() => {
      root.render(React.createElement(TestComponent, { file: inputFile }));
    });
    return {
      get current() {
        return hookValue;
      },
      rerender(newFile: File | null) {
        act(() => {
          root.render(React.createElement(TestComponent, { file: newFile }));
        });
      },
    };
  }

  it('initialise avec les valeurs par défaut et isModified à false', () => {
    const hook = renderHook(null, true);

    expect(hook.current.padding).toBe(10);
    expect(hook.current.bgColor).toBe('transparent');
    expect(hook.current.previewShape).toBe('squircle');
    expect(hook.current.stageView).toBe('browser');
    expect(hook.current.isModified).toBe(false);
    expect(hook.current.dimensions).toBeNull();
  });

  it('détecte les modifications de studio et recalcule isModified', () => {
    const hook = renderHook(null, true);

    act(() => {
      hook.current.setPadding(20);
    });
    expect(hook.current.isModified).toBe(true);

    act(() => {
      hook.current.handleResetAdjustments();
    });
    expect(hook.current.isModified).toBe(false);
    expect(hook.current.padding).toBe(10);
  });

  it('génère les snippets selon l’onglet de code actif', () => {
    const hook = renderHook(null, true);

    expect(hook.current.activeCodeSnippet).toContain('<link rel="icon"');

    act(() => {
      hook.current.setActiveCodeTab('manifest');
    });
    expect(hook.current.activeCodeSnippet).toContain('"display": "standalone"');

    act(() => {
      hook.current.setActiveCodeTab('nextjs');
    });
    expect(hook.current.activeCodeSnippet).toContain('export const metadata');
  });

  it('charge les dimensions de l’image source', async () => {
    const mockFile = new File(['dummy'], 'logo.png', { type: 'image/png' });
    const hook = renderHook(mockFile, true);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });

    expect(hook.current.dimensions).toEqual({ width: 512, height: 512 });
  });

  it('réinitialise complètement l’état avec resetState()', () => {
    const hook = renderHook(null, true);

    act(() => {
      hook.current.setPadding(35);
      hook.current.setBgColor('#18181B');
      hook.current.setPreviewShape('circle');
      hook.current.setStageView('mobile');
    });

    expect(hook.current.isModified).toBe(true);

    act(() => {
      hook.current.resetState();
    });

    expect(hook.current.padding).toBe(10);
    expect(hook.current.bgColor).toBe('transparent');
    expect(hook.current.previewShape).toBe('squircle');
    expect(hook.current.stageView).toBe('browser');
    expect(hook.current.isModified).toBe(false);
  });
});
