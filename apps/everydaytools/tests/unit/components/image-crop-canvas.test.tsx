import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageCropCanvas } from '@/components/image-crop/ImageCropCanvas';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageCropCanvas Component (TDD)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof ImageCropCanvas>[0]> = {}) => {
    const defaultProps = {
      imgObj: null,
      crop: { x: 50, y: 50, w: 640, h: 480 },
      setCrop: vi.fn(),
      origW: 1920,
      origH: 1080,
      aspectRatio: 4 / 3,
      isProcessing: false,
      croppedRatioLabel: '4:3 Standard',
      surfaceRetainedPct: 62,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(ImageCropCanvas, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders canvas element and stage without obstructive floating pills', async () => {
    await renderComponent();

    const canvas = container.querySelector('canvas[data-testid="crop-canvas"]');
    expect(canvas).not.toBeNull();

    // Verify ZERO floating pills or buttons on the canvas
    const floatingPill = container.querySelector('.absolute.top-3.right-3');
    expect(floatingPill).toBeNull();
    expect(container.querySelector('button')).toBeNull();
  });

  it('maintains a distraction-free stage with zero redundant bottom telemetry strips', async () => {
    await renderComponent();

    const telemetry = container.querySelector('[data-testid="crop-canvas-telemetry"]');
    expect(telemetry).toBeNull();
  });
});
