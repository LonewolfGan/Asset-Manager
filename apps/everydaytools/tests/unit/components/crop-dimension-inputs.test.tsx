import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CropDimensionInputs } from '@/components/image-crop/CropDimensionInputs';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CropDimensionInputs Component (TDD)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof CropDimensionInputs>[0]> = {}) => {
    const defaultProps = {
      crop: { x: 50, y: 50, w: 960, h: 540 },
      origW: 1920,
      origH: 1080,
      aspectRatio: 16 / 9,
      isRatioLocked: true,
      onDimensionChange: vi.fn(),
      onToggleRatioLock: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(CropDimensionInputs, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders width and height inputs with current values', async () => {
    await renderComponent();

    const wInput = container.querySelector('input[data-testid="crop-input-width"]') as HTMLInputElement;
    const hInput = container.querySelector('input[data-testid="crop-input-height"]') as HTMLInputElement;
    const lockBtn = container.querySelector('button[data-testid="crop-ratio-lock-btn"]') as HTMLButtonElement;

    expect(wInput).not.toBeNull();
    expect(hInput).not.toBeNull();
    expect(lockBtn).not.toBeNull();
    expect(wInput.value).toBe('960');
    expect(hInput.value).toBe('540');
  });

  it('triggers onDimensionChange when width input changes with locked aspect ratio', async () => {
    const onDimensionChange = vi.fn();
    await renderComponent({ onDimensionChange, isRatioLocked: true, aspectRatio: 16 / 9 });

    const wInput = container.querySelector('input[data-testid="crop-input-width"]') as HTMLInputElement;

    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
    act(() => {
      nativeInputValueSetter?.call(wInput, '1280');
      wInput.dispatchEvent(new Event('input', { bubbles: true }));
      wInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(onDimensionChange).toHaveBeenCalledWith(1280, 720);
  });

  it('triggers onToggleRatioLock when lock button is clicked', async () => {
    const onToggleRatioLock = vi.fn();
    await renderComponent({ onToggleRatioLock, isRatioLocked: true });

    const lockBtn = container.querySelector('button[data-testid="crop-ratio-lock-btn"]') as HTMLButtonElement;

    act(() => {
      lockBtn.click();
    });

    expect(onToggleRatioLock).toHaveBeenCalledWith(false);
  });
});
