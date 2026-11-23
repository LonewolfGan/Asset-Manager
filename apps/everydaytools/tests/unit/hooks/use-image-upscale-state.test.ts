import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useImageUpscaleState } from '@/hooks/use-image-upscale-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('useImageUpscaleState (TDD Unit Tests)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const origImage = globalThis.Image;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-upscale-url');
    globalThis.URL.revokeObjectURL = vi.fn();

    class MockImage {
      width = 1200;
      height = 800;
      naturalWidth = 1200;
      naturalHeight = 800;
      onload: (() => void) | null = null;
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

  function renderHook(inputFile: File | null = null, onResetLoupe?: () => void) {
    let hookValue: ReturnType<typeof useImageUpscaleState>;
    function TestComponent({ file }: { file: File | null }) {
      hookValue = useImageUpscaleState({ inputFile: file, onResetLoupe });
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

  it('initialise avec les valeurs par défaut pour un fichier nul', () => {
    const hook = renderHook(null);
    expect(hook.current.previewUrl).toBeNull();
    expect(hook.current.resultUrl).toBeNull();
    expect(hook.current.resultBlob).toBeNull();
    expect(hook.current.origDims).toBeNull();
    expect(hook.current.scale).toBe(2);
    expect(hook.current.sharpen).toBe(true);
    expect(hook.current.isNextActionOpen).toBe(false);
  });

  it('génère la preview et extrait les dimensions quand un fichier est fourni', async () => {
    const file = new File(['mock-img'], 'artwork.png', { type: 'image/png' });
    const hook = renderHook(file);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(hook.current.previewUrl).toBe('blob:mock-upscale-url');
    expect(hook.current.origDims).toEqual({ w: 1200, h: 800 });
    expect(hook.current.targetDims.targetW).toBe(2400);
    expect(hook.current.targetDims.targetH).toBe(1600);
    expect(hook.current.outputFilename).toBe('artwork_2x.png');
  });

  it('met à jour l échelle et recalcule les dimensions cibles', async () => {
    const file = new File(['mock-img'], 'artwork.png', { type: 'image/png' });
    const hook = renderHook(file);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    act(() => {
      hook.current.setScale(4);
    });

    expect(hook.current.scale).toBe(4);
    expect(hook.current.targetDims.targetW).toBe(4800);
    expect(hook.current.targetDims.targetH).toBe(3200);
    expect(hook.current.outputFilename).toBe('artwork_4x.png');
  });

  it('reçoit un blob de résultat via handleResultReceived', () => {
    const hook = renderHook(null);
    const resultBlob = new Blob(['result-bytes'], { type: 'image/png' });

    act(() => {
      hook.current.handleResultReceived(resultBlob);
    });

    expect(hook.current.resultBlob).toBe(resultBlob);
    expect(hook.current.resultUrl).toBe('blob:mock-upscale-url');
  });

  it('réinitialise la vue de résultat sur handleBackToEditor', () => {
    const hook = renderHook(null);
    const resultBlob = new Blob(['result-bytes'], { type: 'image/png' });

    act(() => {
      hook.current.handleResultReceived(resultBlob);
    });
    expect(hook.current.resultBlob).toBe(resultBlob);

    act(() => {
      hook.current.handleBackToEditor();
    });

    expect(hook.current.resultBlob).toBeNull();
    expect(hook.current.resultUrl).toBeNull();
    expect(hook.current.isNextActionOpen).toBe(false);
  });

  it('réinitialise l état global sur handleResetState', () => {
    const onResetLoupe = vi.fn();
    const file = new File(['mock-img'], 'artwork.png', { type: 'image/png' });
    const hook = renderHook(file, onResetLoupe);

    act(() => {
      hook.current.setScale(4);
      hook.current.setSharpen(false);
      hook.current.handleResetState();
    });

    expect(hook.current.previewUrl).toBeNull();
    expect(hook.current.origDims).toBeNull();
    expect(hook.current.scale).toBe(2);
    expect(hook.current.sharpen).toBe(true);
    expect(onResetLoupe).toHaveBeenCalled();
  });
});
