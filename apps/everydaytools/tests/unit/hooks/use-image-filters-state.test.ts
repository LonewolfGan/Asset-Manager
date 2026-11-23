import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useImageFiltersState } from '@/hooks/use-image-filters-state';
import {
  DEFAULT_FILTER_SETTINGS,
  AESTHETIC_PRESETS,
} from '@/lib/image-filters-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

function renderFiltersHook(inputFile: File | null = null, isFr = true) {
  let hookValue!: ReturnType<typeof useImageFiltersState>;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  function TestComponent({ file }: { file: File | null }) {
    hookValue = useImageFiltersState(file, isFr);
    return null;
  }

  act(() => {
    root.render(React.createElement(TestComponent, { file: inputFile }));
  });

  return {
    get current() {
      return hookValue;
    },
    rerender: (newFile: File | null) => {
      act(() => {
        root.render(React.createElement(TestComponent, { file: newFile }));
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

describe('useImageFiltersState (TDD Hook Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('s initialise avec les valeurs par défaut sans modifications', () => {
    const hook = renderFiltersHook(null);

    expect(hook.current.settings).toEqual(DEFAULT_FILTER_SETTINGS);
    expect(hook.current.activePresetId).toBe('original');
    expect(hook.current.presetIntensity).toBe(100);
    expect(hook.current.consoleTab).toBe('presets');
    expect(hook.current.viewMode).toBe('split');
    expect(hook.current.isHoldingOriginal).toBe(false);
    expect(hook.current.hasModifications).toBe(false);
    expect(hook.current.cssFilterString).toBe('none');

    hook.unmount();
  });

  it('applique un preset esthétique et met à jour hasModifications', () => {
    const hook = renderFiltersHook(null);
    const portra = AESTHETIC_PRESETS.find((p) => p.id === 'portra-400')!;

    act(() => {
      hook.current.handleSelectPreset(portra);
    });

    expect(hook.current.activePresetId).toBe('portra-400');
    expect(hook.current.settings.contrast).toBe(108);
    expect(hook.current.settings.brightness).toBe(104);
    expect(hook.current.hasModifications).toBe(true);
    expect(hook.current.cssFilterString).not.toBe('none');

    hook.unmount();
  });

  it('interpole les paramètres lors du changement d intensité du preset', () => {
    const hook = renderFiltersHook(null);
    const portra = AESTHETIC_PRESETS.find((p) => p.id === 'portra-400')!;

    act(() => {
      hook.current.handleSelectPreset(portra);
    });

    act(() => {
      hook.current.handleIntensityChange(50);
    });

    expect(hook.current.presetIntensity).toBe(50);
    expect(hook.current.settings.contrast).toBe(104); // 100 + (108 - 100) * 0.5

    hook.unmount();
  });

  it('permet l ajustement manuel d un canal et passe en mode custom', () => {
    const hook = renderFiltersHook(null);

    act(() => {
      hook.current.handleAdjustChannel('sepia', 40);
    });

    expect(hook.current.settings.sepia).toBe(40);
    expect(hook.current.activePresetId).toBe('custom');
    expect(hook.current.hasModifications).toBe(true);

    act(() => {
      hook.current.handleResetChannel('sepia');
    });
    expect(hook.current.settings.sepia).toBe(0);

    hook.unmount();
  });

  it('réinitialise tous les réglages via handleResetAll', () => {
    const hook = renderFiltersHook(null);
    const velvia = AESTHETIC_PRESETS.find((p) => p.id === 'fuji-velvia')!;

    act(() => {
      hook.current.handleSelectPreset(velvia);
    });
    expect(hook.current.hasModifications).toBe(true);

    act(() => {
      hook.current.handleResetAll();
    });

    expect(hook.current.settings).toEqual(DEFAULT_FILTER_SETTINGS);
    expect(hook.current.activePresetId).toBe('original');
    expect(hook.current.presetIntensity).toBe(100);
    expect(hook.current.hasModifications).toBe(false);

    hook.unmount();
  });
});
