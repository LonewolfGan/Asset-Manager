import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageUpscaleActionDock } from '@/components/image-upscale/ImageUpscaleActionDock';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageUpscaleActionDock (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const renderDock = async (props: Partial<Parameters<typeof ImageUpscaleActionDock>[0]> = {}) => {
    const defaultProps = {
      isResult: false,
      scale: 2 as const,
      onScaleChange: vi.fn(),
      origDims: { w: 800, h: 600 },
      isLoupeActive: false,
      onToggleLoupe: vi.fn(),
      isProcessing: false,
      onUpscale: vi.fn(),
      viewMode: 'split' as const,
      onViewModeChange: vi.fn(),
      onDownload: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(ImageUpscaleActionDock, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders scale switcher (2x and 4x) with dimensions in staging mode', async () => {
    const onScaleChange = vi.fn();
    await renderDock({ isResult: false, scale: 2, onScaleChange });

    const btn2x = container.querySelector('[data-testid="scale-2x-btn"]') as HTMLButtonElement;
    const btn4x = container.querySelector('[data-testid="scale-4x-btn"]') as HTMLButtonElement;
    expect(btn2x).not.toBeNull();
    expect(btn4x).not.toBeNull();

    expect(btn2x.textContent).toContain('2x');
    expect(btn2x.textContent).toContain('1600×1200');
    expect(btn4x.textContent).toContain('4x');
    expect(btn4x.textContent).toContain('3200×2400');

    act(() => {
      btn4x.click();
    });

    expect(onScaleChange).toHaveBeenCalledWith(4);
  });

  it('triggers loupe toggle when loupe button is clicked', async () => {
    const onToggleLoupe = vi.fn();
    await renderDock({ isResult: false, isLoupeActive: false, onToggleLoupe });

    const loupeBtn = container.querySelector('[data-testid="upscale-loupe-btn"]') as HTMLButtonElement;
    expect(loupeBtn).not.toBeNull();

    act(() => {
      loupeBtn.click();
    });

    expect(onToggleLoupe).toHaveBeenCalledTimes(1);
  });

  it('triggers onUpscale when primary CTA is clicked', async () => {
    const onUpscale = vi.fn();
    await renderDock({ isResult: false, scale: 2, onUpscale });

    const ctaBtn = container.querySelector('[data-testid="upscale-primary-cta"]') as HTMLButtonElement;
    expect(ctaBtn).not.toBeNull();
    expect(ctaBtn.textContent).toContain('Agrandir en 2x');

    act(() => {
      ctaBtn.click();
    });

    expect(onUpscale).toHaveBeenCalledTimes(1);
  });

  it('renders view mode switcher and download button in result mode', async () => {
    const onViewModeChange = vi.fn();
    const onDownload = vi.fn();

    await renderDock({
      isResult: true,
      viewMode: 'split',
      onViewModeChange,
      onDownload,
    });

    const splitBtn = container.querySelector('[data-testid="view-split-btn"]') as HTMLButtonElement;
    const sideBySideBtn = container.querySelector('[data-testid="view-side-by-side-btn"]') as HTMLButtonElement;
    const singleBtn = container.querySelector('[data-testid="view-single-btn"]') as HTMLButtonElement;
    const downloadBtn = container.querySelector('[data-testid="upscale-download-btn"]') as HTMLButtonElement;

    expect(splitBtn).not.toBeNull();
    expect(sideBySideBtn).not.toBeNull();
    expect(singleBtn).not.toBeNull();
    expect(downloadBtn).not.toBeNull();

    act(() => {
      sideBySideBtn.click();
    });
    expect(onViewModeChange).toHaveBeenCalledWith('side-by-side');

    act(() => {
      downloadBtn.click();
    });
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});
