import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ImageCropInspector } from '@/components/image-crop/ImageCropInspector';

describe('ImageCropInspector Component (TDD)', () => {
  const defaultProps = {
    aspectRatio: null,
    onSelectAspectPreset: vi.fn(),
    onSwapOrientation: vi.fn(),
    crop: { x: 100, y: 100, w: 960, h: 640 },
    origW: 1920,
    origH: 1080,
  };

  const renderComponent = async (props: Partial<Parameters<typeof ImageCropInspector>[0]> = {}) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(ImageCropInspector, { ...defaultProps, ...props })
        )
      );
    });

    return {
      container,
      cleanup: () => {
        act(() => root.unmount());
        container.remove();
      },
    };
  };

  it('renders crop-inspector without lg:border-l separation line', async () => {
    const { container, cleanup } = await renderComponent();
    const inspector = container.querySelector('[data-testid="crop-inspector"]');
    expect(inspector).toBeTruthy();
    expect(inspector?.className).not.toContain('lg:border-l');
    cleanup();
  });

  it('strictly does not render target telemetry section', async () => {
    const { container, cleanup } = await renderComponent();
    expect(container.querySelector('[data-testid="crop-telemetry-card"]')).toBeNull();
    expect(container.textContent).not.toContain('Télémétrie Cible');
    expect(container.textContent).not.toContain('Target Telemetry');
    cleanup();
  });

  it('renders dimension inputs and ratio matrix', async () => {
    const { container, cleanup } = await renderComponent();
    expect(container.querySelector('[data-testid="crop-input-width"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="crop-input-height"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="crop-ratio-matrix"]')).toBeTruthy();
    cleanup();
  });
});
