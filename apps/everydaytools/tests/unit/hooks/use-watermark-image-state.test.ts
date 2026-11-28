import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useWatermarkImageState } from '@/hooks/use-watermark-image-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function renderWatermarkStateHook(initialFile: File | null = null) {
  let hookValue!: ReturnType<typeof useWatermarkImageState>;
  let currentFile = initialFile;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  function TestComponent({ file }: { file: File | null }) {
    hookValue = useWatermarkImageState(file);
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

describe('useWatermarkImageState', () => {
  let originalCreateObjectURL: typeof URL.createObjectURL;
  let originalRevokeObjectURL: typeof URL.revokeObjectURL;

  beforeEach(() => {
    vi.clearAllMocks();
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue('blob:mock-watermark');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('s initialise avec les valeurs par défaut quand aucun fichier n est fourni', () => {
    const hook = renderWatermarkStateHook(null);

    expect(hook.current.previewUrl).toBeNull();
    expect(hook.current.originalDims).toBeNull();
    expect(hook.current.isHoldingOriginal).toBe(false);
    expect(hook.current.isExportMenuOpen).toBe(false);
    expect(hook.current.outputFormat).toBe('png');
    expect(hook.current.config.text).toBe('© EverydayTools');
    expect(hook.current.hasModifications).toBe(false);

    hook.unmount();
  });

  it('génère une URL d aperçu quand un fichier est fourni', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderWatermarkStateHook(file);

    expect(hook.current.previewUrl).toBe('blob:mock-watermark');
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);

    hook.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-watermark');
  });

  it('permet de basculer les positions de la grille 9 points en garantissant au moins 1 active', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderWatermarkStateHook(file);

    // Initialement: ['bottom-right']
    expect(hook.current.config.positions).toEqual(['bottom-right']);

    // Ajouter 'top-left'
    act(() => {
      hook.current.handleTogglePosition('top-left');
    });
    expect(hook.current.config.positions).toContain('top-left');
    expect(hook.current.config.positions).toContain('bottom-right');

    // Retirer 'bottom-right'
    act(() => {
      hook.current.handleTogglePosition('bottom-right');
    });
    expect(hook.current.config.positions).toEqual(['top-left']);

    // Tenter de retirer 'top-left' (la dernière) -> doit rester active
    act(() => {
      hook.current.handleTogglePosition('top-left');
    });
    expect(hook.current.config.positions).toEqual(['top-left']);

    hook.unmount();
  });

  it('gère l aperçu de l original via maintien de la touche Espace sans intercepter les modificateurs', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderWatermarkStateHook(file);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    });
    expect(hook.current.isHoldingOriginal).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
    });
    expect(hook.current.isHoldingOriginal).toBe(false);

    // Modifier keys (Ctrl+R, Cmd+V, etc.) ne doivent pas être interceptées
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true }));
    });
    expect(hook.current.hasModifications).toBe(false);

    hook.unmount();
  });

  it('réinitialise la configuration avec handleResetConfig', () => {
    const file = new File(['dummy'], 'photo.png', { type: 'image/png' });
    const hook = renderWatermarkStateHook(file);

    act(() => {
      hook.current.setConfig((prev) => ({ ...prev, text: 'MODIFIED', opacity: 20 }));
    });
    expect(hook.current.hasModifications).toBe(true);

    act(() => {
      hook.current.handleResetConfig();
    });
    expect(hook.current.config.text).toBe('© EverydayTools');

    hook.unmount();
  });
});
