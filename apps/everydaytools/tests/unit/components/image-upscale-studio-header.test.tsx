import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageUpscaleStudioHeader } from '@/components/image-upscale/ImageUpscaleStudioHeader';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageUpscaleStudioHeader (TDD)', () => {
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

  const sampleFile = new File(['mock-bytes'], 'landscape.jpg', { type: 'image/jpeg' });

  const renderHeader = async (props: Partial<Parameters<typeof ImageUpscaleStudioHeader>[0]> = {}) => {
    const defaultProps = {
      file: sampleFile,
      origDims: { w: 1200, h: 800 },
      targetDims: { origW: 1200, origH: 800, targetW: 2400, targetH: 1600, scale: 2 as const },
      scale: 2 as const,
      isResult: false,
      onFullReset: vi.fn(),
      onBackToEditor: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(ImageUpscaleStudioHeader, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders file name, source dimensions, and size in staging mode', async () => {
    await renderHeader({ isResult: false });

    expect(container.textContent).toContain('landscape.jpg');
    expect(container.textContent).toContain('1200×800');
    expect(container.querySelector('[data-testid="upscale-back-btn"]')).not.toBeNull();
  });

  it('calls onFullReset when back button is clicked in staging mode', async () => {
    const onFullReset = vi.fn();
    await renderHeader({ isResult: false, onFullReset });

    const backBtn = container.querySelector('[data-testid="upscale-back-btn"]') as HTMLButtonElement;
    expect(backBtn).not.toBeNull();

    act(() => {
      backBtn.click();
    });

    expect(onFullReset).toHaveBeenCalledTimes(1);
  });

  it('renders target dimensions and reconfigure button in result mode', async () => {
    const onBackToEditor = vi.fn();
    await renderHeader({
      isResult: true,
      onBackToEditor,
    });

    expect(container.textContent).toContain('2400×1600');
    const reconfigBtn = container.querySelector('[data-testid="upscale-reconfig-btn"]') as HTMLButtonElement;
    expect(reconfigBtn).not.toBeNull();
    expect(reconfigBtn.textContent).toContain('Réajuster');

    act(() => {
      reconfigBtn.click();
    });

    expect(onBackToEditor).toHaveBeenCalledTimes(1);
  });
});
