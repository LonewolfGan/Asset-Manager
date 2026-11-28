import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CropActionDock } from '@/components/image-crop/CropActionDock';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CropActionDock Component (Unified Studio Action Dock)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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

  const renderComponent = async (props: Partial<Parameters<typeof CropActionDock>[0]> = {}) => {
    const defaultProps = {
      isProcessing: false,
      disabled: false,
      onCropWithFormat: vi.fn(),
      onFastCrop: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(React.createElement(CropActionDock, defaultProps));
    });

    return defaultProps;
  };

  it('renders fast crop trigger and responsive classes', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="crop-action-dock"]');
    expect(dock).not.toBeNull();
    expect(dock?.className).toContain('w-full');
    expect(dock?.className).toContain('lg:w-auto');
    expect(container.textContent).toContain('Télécharger le recadrage');
  });

  it('shows processing spinner when isProcessing is true', async () => {
    await renderComponent({ isProcessing: true });

    expect(container.querySelector('.animate-spin')).not.toBeNull();
    expect(container.textContent).toContain('Recadrage...');
  });

  it('triggers onFastCrop when primary button is clicked', async () => {
    const onFastCrop = vi.fn();
    await renderComponent({ onFastCrop });

    const btn = container.querySelector('button[data-testid="crop-fast-export"]') as HTMLButtonElement | null;
    expect(btn).not.toBeNull();
    btn?.click();

    expect(onFastCrop).toHaveBeenCalledTimes(1);
  });

  it('renders format dropdown trigger with menu aria-haspopup', async () => {
    await renderComponent();

    const dropdownTrigger = container.querySelector('[data-testid="crop-dock-dropdown-trigger"]') as HTMLButtonElement | null;
    expect(dropdownTrigger).not.toBeNull();
    expect(dropdownTrigger?.getAttribute('aria-haspopup')).toBe('menu');
  });
});
