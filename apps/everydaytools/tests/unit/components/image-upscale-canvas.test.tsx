import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageUpscaleCanvas } from '@/components/image-upscale/ImageUpscaleCanvas';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageUpscaleCanvas (TDD)', () => {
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

  const stageImageRef = { current: null };

  const renderCanvas = async (props: Partial<Parameters<typeof ImageUpscaleCanvas>[0]> = {}) => {
    const defaultProps = {
      previewUrl: 'data:image/png;base64,sample',
      stageImageRef,
      isLoupeActive: false,
      loupePos: null,
      isProcessing: false,
      scale: 2 as const,
      targetDims: { origW: 800, origH: 600, targetW: 1600, targetH: 1200, scale: 2 as const },
      onPointerMove: vi.fn(),
      onPointerLeave: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(React.createElement(ImageUpscaleCanvas, defaultProps));
    });

    return defaultProps;
  };

  it('renders image preview on dot-grid canvas without any "Améliorer les contours" checkbox', async () => {
    await renderCanvas();

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('data:image/png;base64,sample');

    // Confirms total removal of manual sharpen checkbox
    expect(container.textContent).not.toContain('Améliorer les contours');
    expect(container.textContent).not.toContain('Enhance edges');
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
  });

  it('renders optical loupe element when isLoupeActive is true and loupePos is provided', async () => {
    await renderCanvas({
      isLoupeActive: true,
      loupePos: { x: 150, y: 150, relX: 0.5, relY: 0.5 },
    });

    const loupe = container.querySelector('[data-testid="upscale-loupe"]');
    expect(loupe).not.toBeNull();
  });

  it('renders processing overlay during upscale', async () => {
    await renderCanvas({ isProcessing: true });

    const overlay = container.querySelector('[data-testid="upscale-processing-overlay"]');
    expect(overlay).not.toBeNull();
    expect(overlay?.textContent).toContain('1600 × 1200 px');
  });
});
