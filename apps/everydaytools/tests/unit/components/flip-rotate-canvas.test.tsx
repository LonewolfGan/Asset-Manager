import React, { act } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { FlipRotateCanvas } from '@/components/flip-rotate/FlipRotateCanvas';

describe('FlipRotateCanvas Component (TDD)', () => {
  const defaultProps = {
    previewUrl: 'blob:sample-preview',
    imgRef: { current: null },
    rotation: 0,
    flipH: false,
    flipV: false,
    isDraggingRotation: false,
    currentDims: { w: 1200, h: 800, isSwapped: false },
    isFr: true,
    onRotatePointerDown: vi.fn(),
    onRotatePointerMove: vi.fn(),
    onRotatePointerUp: vi.fn(),
  };

  const renderComponent = async (props: Partial<Parameters<typeof FlipRotateCanvas>[0]> = {}) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FlipRotateCanvas, { ...defaultProps, ...props })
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

  it('renders image with transformed style', async () => {
    const { container, cleanup } = await renderComponent({ rotation: 90, flipH: true });

    const img = container.querySelector('img[data-testid="flip-rotate-preview-img"]');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('blob:sample-preview');

    const wrapper = container.querySelector('[data-testid="flip-rotate-transform-wrapper"]') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.style.transform).toContain('rotate(90deg)');
    expect(wrapper.style.transform).toContain('scale(-1, 1)');

    cleanup();
  });

  it('renders interactive rotation handle (poignée) with slider role and pointer events', async () => {
    const onRotatePointerDown = vi.fn();
    const { container, cleanup } = await renderComponent({ onRotatePointerDown });

    const handle = container.querySelector('[data-testid="flip-rotate-handle"]') as HTMLElement;
    expect(handle).toBeTruthy();
    expect(handle.getAttribute('role')).toBe('slider');

    act(() => {
      handle.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });
    expect(onRotatePointerDown).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('renders active angle pill during rotation drag', async () => {
    const { container, cleanup } = await renderComponent({ isDraggingRotation: true, rotation: 45 });

    const pill = container.querySelector('[data-testid="flip-rotate-drag-pill"]');
    expect(pill).toBeTruthy();
    expect(pill?.textContent).toContain('+45°');

    cleanup();
  });
});
