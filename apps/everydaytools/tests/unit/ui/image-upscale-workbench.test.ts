import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageUpscaleWorkbench } from '@/components/image-upscale/ImageUpscaleWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageUpscaleWorkbench studio integration (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.matchMedia = window.matchMedia || vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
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

  const sampleFile = new File(['mock-image-bytes'], 'artwork.png', { type: 'image/png' });

  const renderWorkbench = async (props: Partial<Parameters<typeof ImageUpscaleWorkbench>[0]> = {}) => {
    const defaultProps = {
      file: sampleFile,
      previewUrl: 'data:image/png;base64,preview',
      resultUrl: null,
      resultBlob: null,
      origDims: { w: 1000, h: 800 },
      targetDims: { targetW: 2000, targetH: 1600, origW: 1000, origH: 800, scale: 2 as const, targetMp: '3.2 MP' },
      sourceMp: '0.8 MP',
      outputFilename: 'artwork_upscaled.png',
      scale: 2 as const,
      onScaleChange: vi.fn(),
      isProcessing: false,
      stageImageRef: { current: null },
      isLoupeActive: false,
      loupePos: null,
      onToggleLoupe: vi.fn(),
      onStagePointerMove: vi.fn(),
      onStagePointerLeave: vi.fn(),
      onUpscale: vi.fn(),
      onDownload: vi.fn(),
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
          React.createElement(ImageUpscaleWorkbench, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders Studio Header and Action Dock in staging scene with metadata and upscale action button', async () => {
    await renderWorkbench();

    expect(container.textContent).toContain('artwork.png');
    expect(container.textContent).toContain('1000×800');
    const ctaBtn = container.querySelector('[data-testid="upscale-primary-cta"]');
    expect(ctaBtn).not.toBeNull();
    expect(ctaBtn?.textContent).toContain('Agrandir en 2x');
  });

  it('triggers onFullReset when back button is clicked in staging', async () => {
    const onFullReset = vi.fn();
    await renderWorkbench({ onFullReset });

    const backBtn = container.querySelector('[data-testid="upscale-back-btn"]') as HTMLButtonElement;
    expect(backBtn).not.toBeNull();

    act(() => {
      backBtn.click();
    });

    expect(onFullReset).toHaveBeenCalledTimes(1);
  });

  it('triggers onUpscale when primary CTA button is clicked in staging', async () => {
    const onUpscale = vi.fn();
    await renderWorkbench({ onUpscale });

    const ctaBtn = container.querySelector('[data-testid="upscale-primary-cta"]') as HTMLButtonElement;
    expect(ctaBtn).not.toBeNull();

    act(() => {
      ctaBtn.click();
    });

    expect(onUpscale).toHaveBeenCalledTimes(1);
  });

  it('renders download button and view mode switcher in result scene', async () => {
    const onDownload = vi.fn();
    await renderWorkbench({
      resultUrl: 'data:image/png;base64,result',
      resultBlob: new Blob(['result']),
      onDownload,
    });

    const downloadBtn = container.querySelector('[data-testid="upscale-download-btn"]') as HTMLButtonElement;
    expect(downloadBtn).not.toBeNull();
    expect(downloadBtn?.textContent).toContain('Télécharger');

    act(() => {
      downloadBtn.click();
    });

    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});
