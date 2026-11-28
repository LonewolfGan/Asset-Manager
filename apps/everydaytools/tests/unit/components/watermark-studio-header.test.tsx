import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { WatermarkStudioHeader } from '@/components/watermark-image/WatermarkStudioHeader';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WatermarkStudioHeader Component', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof WatermarkStudioHeader>[0]> = {}) => {
    const defaultProps = {
      file: new File(['fake'], 'photo.png', { type: 'image/png' }),
      originalDims: { w: 1920, h: 1080 },
      sourceFormatIcon: '/icons/image.svg',
      onFullReset: vi.fn(),
      isHoldingOriginal: false,
      onToggleOriginal: vi.fn(),
      isExporting: false,
      onExportWithFormat: vi.fn(),
      onFastExport: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(WatermarkStudioHeader, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders file information and back button', async () => {
    await renderComponent();

    const header = container.querySelector('[data-testid="watermark-studio-header"]');
    expect(header).toBeDefined();
    expect(container.textContent).toContain('photo.png');
    expect(container.textContent).toContain('1920×1080');
    expect(container.textContent).toContain("Changer d'image");
  });

  it('renders compare toggle and triggers onToggleOriginal on click', async () => {
    const onToggleOriginal = vi.fn();
    await renderComponent({ onToggleOriginal, isHoldingOriginal: false });

    const toggleBtn = container.querySelector('[data-testid="watermark-compare-toggle"]') as HTMLButtonElement | null;
    expect(toggleBtn).toBeDefined();
    expect(container.textContent).toContain('Voir sans filigrane');

    toggleBtn?.click();
    expect(onToggleOriginal).toHaveBeenCalledTimes(1);
  });

  it('renders active state for compare toggle when isHoldingOriginal is true', async () => {
    await renderComponent({ isHoldingOriginal: true });

    expect(container.textContent).toContain('Original affiché');
    const toggleBtn = container.querySelector('[data-testid="watermark-compare-toggle"]');
    expect(toggleBtn?.className).toContain('bg-zinc-200/90');
  });

  it('embeds WatermarkActionDock with full mobile width wrapper', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="watermark-action-dock"]');
    expect(dock).toBeDefined();

    const dockWrapper = dock?.parentElement;
    expect(dockWrapper?.className).toContain('w-full');
    expect(dockWrapper?.className).toContain('lg:w-auto');
  });
});
