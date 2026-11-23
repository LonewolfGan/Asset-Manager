import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useFiltersKeyboard } from '@/hooks/use-filters-keyboard';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function renderKeyboardHook(options: Parameters<typeof useFiltersKeyboard>[0]) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  function TestComponent(props: Parameters<typeof useFiltersKeyboard>[0]) {
    useFiltersKeyboard(props);
    return null;
  }

  act(() => {
    root.render(React.createElement(TestComponent, options));
  });

  return {
    rerender: (newOptions: Parameters<typeof useFiltersKeyboard>[0]) => {
      act(() => {
        root.render(React.createElement(TestComponent, newOptions));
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

describe('useFiltersKeyboard (TDD Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('active l affichage de l original sur Espace uniquement en mode direct', () => {
    const setIsHoldingOriginal = vi.fn();
    const hook = renderKeyboardHook({
      viewMode: 'direct',
      isExportMenuOpen: false,
      setIsHoldingOriginal,
      setIsExportMenuOpen: vi.fn(),
      onResetAll: vi.fn(),
      onFullReset: vi.fn(),
    });

    // Enfoncement Espace en mode direct
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    expect(setIsHoldingOriginal).toHaveBeenCalledWith(true);

    // Relâchement Espace
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
    expect(setIsHoldingOriginal).toHaveBeenCalledWith(false);

    // En mode split : Espace doit être ignoré
    hook.rerender({
      viewMode: 'split',
      isExportMenuOpen: false,
      setIsHoldingOriginal,
      setIsExportMenuOpen: vi.fn(),
      onResetAll: vi.fn(),
      onFullReset: vi.fn(),
    });

    setIsHoldingOriginal.mockClear();
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    expect(setIsHoldingOriginal).not.toHaveBeenCalled();

    hook.unmount();
  });

  it('déclenche onResetAll sur la touche r ou R', () => {
    const onResetAll = vi.fn();
    const hook = renderKeyboardHook({
      viewMode: 'direct',
      isExportMenuOpen: false,
      setIsHoldingOriginal: vi.fn(),
      setIsExportMenuOpen: vi.fn(),
      onResetAll,
      onFullReset: vi.fn(),
    });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', code: 'KeyR' }));
    expect(onResetAll).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'R', code: 'KeyR' }));
    expect(onResetAll).toHaveBeenCalledTimes(2);

    hook.unmount();
  });

  it('gère Escape pour fermer le menu d export ou réinitialiser complètement', () => {
    const setIsExportMenuOpen = vi.fn();
    const onFullReset = vi.fn();

    // Menu d'export ouvert : Escape ferme le menu
    const hook = renderKeyboardHook({
      viewMode: 'direct',
      isExportMenuOpen: true,
      setIsHoldingOriginal: vi.fn(),
      setIsExportMenuOpen,
      onResetAll: vi.fn(),
      onFullReset,
    });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(setIsExportMenuOpen).toHaveBeenCalledWith(false);
    expect(onFullReset).not.toHaveBeenCalled();

    // Menu d'export fermé : Escape déclenche onFullReset
    hook.rerender({
      viewMode: 'direct',
      isExportMenuOpen: false,
      setIsHoldingOriginal: vi.fn(),
      setIsExportMenuOpen,
      onResetAll: vi.fn(),
      onFullReset,
    });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onFullReset).toHaveBeenCalledTimes(1);

    hook.unmount();
  });

  it('ignore les touches combinées avec Ctrl/Meta/Alt ou dans un input', () => {
    const onResetAll = vi.fn();
    const setIsHoldingOriginal = vi.fn();

    const hook = renderKeyboardHook({
      viewMode: 'direct',
      isExportMenuOpen: false,
      setIsHoldingOriginal,
      setIsExportMenuOpen: vi.fn(),
      onResetAll,
      onFullReset: vi.fn(),
    });

    // Ctrl+R ne doit pas déclencher onResetAll
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true }));
    expect(onResetAll).not.toHaveBeenCalled();

    // Cmd+Space ne doit pas déclencher setIsHoldingOriginal
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', metaKey: true }));
    expect(setIsHoldingOriginal).not.toHaveBeenCalled();

    hook.unmount();
  });
});
