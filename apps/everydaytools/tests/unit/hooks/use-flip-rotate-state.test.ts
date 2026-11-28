import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useFlipRotateState } from '@/hooks/use-flip-rotate-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function renderFlipRotateStateHook(initialFile: File | null = null) {
  let hookValue!: ReturnType<typeof useFlipRotateState>;
  let currentFile = initialFile;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  function TestComponent({ file }: { file: File | null }) {
    hookValue = useFlipRotateState(file);
    return null;
  }

  act(() => {
    root.render(React.createElement(TestComponent, { file: currentFile }));
  });

  return {
    get current() {
      return hookValue;
    },
    setFile: (file: File | null) => {
      currentFile = file;
      act(() => {
        root.render(React.createElement(TestComponent, { file: currentFile }));
      });
    },
    unmount: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('useFlipRotateState', () => {
  let originalCreateObjectURL: typeof URL.createObjectURL;
  let originalRevokeObjectURL: typeof URL.revokeObjectURL;

  beforeEach(() => {
    vi.clearAllMocks();
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('s initialise avec les valeurs par defaut quand aucun fichier n est fourni', () => {
    const hook = renderFlipRotateStateHook(null);

    expect(hook.current.rotation).toBe(0);
    expect(hook.current.flipH).toBe(false);
    expect(hook.current.flipV).toBe(false);
    expect(hook.current.outputFormat).toBe('image/png');
    expect(hook.current.previewUrl).toBeNull();
    expect(hook.current.originalDims).toBeNull();
    expect(hook.current.currentDims).toBeNull();
    expect(hook.current.hasTransform).toBe(false);

    hook.unmount();
  });

  it('genere une URL d apercu et initialise le format quand un fichier est fourni', () => {
    const file = new File(['dummy'], 'photo.jpg', { type: 'image/jpeg' });
    const hook = renderFlipRotateStateHook(file);

    expect(hook.current.previewUrl).toBe('blob:mock-url');
    expect(hook.current.outputFormat).toBe('image/jpeg');

    hook.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('effectue des rotations incrementales continues et lisses', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderFlipRotateStateHook(file);

    act(() => {
      hook.current.rotateRight(); // 0 -> 90
    });
    expect(hook.current.rotation).toBe(90);
    expect(hook.current.hasTransform).toBe(true);

    act(() => {
      hook.current.rotateRight(); // 90 -> 180
    });
    expect(hook.current.rotation).toBe(180);

    act(() => {
      hook.current.rotateRight(); // 180 -> 270
    });
    expect(hook.current.rotation).toBe(270);

    act(() => {
      hook.current.rotateLeft(); // 270 -> 180
    });
    expect(hook.current.rotation).toBe(180);

    act(() => {
      hook.current.rotate180(); // 180 -> 360
    });
    expect(hook.current.rotation).toBe(360);

    hook.unmount();
  });

  it('bascule les flags de miroir horizontal et vertical', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderFlipRotateStateHook(file);

    act(() => {
      hook.current.toggleFlipH();
    });
    expect(hook.current.flipH).toBe(true);
    expect(hook.current.hasTransform).toBe(true);

    act(() => {
      hook.current.toggleFlipV();
    });
    expect(hook.current.flipV).toBe(true);

    act(() => {
      hook.current.toggleFlipH();
    });
    expect(hook.current.flipH).toBe(false);
    expect(hook.current.flipV).toBe(true);

    hook.unmount();
  });

  it('reinitialise les transformations sans detruire les dimensions avec handleResetTransform', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderFlipRotateStateHook(file);

    act(() => {
      hook.current.rotateRight();
      hook.current.toggleFlipH();
    });
    expect(hook.current.hasTransform).toBe(true);

    act(() => {
      hook.current.handleResetTransform();
    });
    expect(hook.current.rotation).toBe(0);
    expect(hook.current.flipH).toBe(false);
    expect(hook.current.flipV).toBe(false);
    expect(hook.current.hasTransform).toBe(false);

    hook.unmount();
  });

  it('repond aux raccourcis clavier quand un fichier est actif', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderFlipRotateStateHook(file);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });
    expect(hook.current.rotation).toBe(90);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    });
    expect(hook.current.rotation).toBe(0);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h' }));
    });
    expect(hook.current.flipH).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'v' }));
    });
    expect(hook.current.flipV).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
    });
    expect(hook.current.rotation).toBe(0);
    expect(hook.current.flipH).toBe(false);
    expect(hook.current.flipV).toBe(false);

    // Verifie que les touches systeme avec modificateurs (Ctrl, Meta, Alt) ne sont pas interceptees
    act(() => {
      hook.current.rotateRight();
    });
    expect(hook.current.rotation).toBe(90);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true }));
    });
    expect(hook.current.rotation).toBe(90); // non reinitialise

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', metaKey: true }));
    });
    expect(hook.current.flipV).toBe(false); // non bascule

    hook.unmount();
  });
});
