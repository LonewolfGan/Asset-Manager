import React, { act } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { FlipRotateActionDock } from '@/components/flip-rotate/FlipRotateActionDock';

describe('FlipRotateActionDock Component (TDD)', () => {
  const defaultProps = {
    flipH: false,
    flipV: false,
    outputFormat: 'image/png' as const,
    isProcessing: false,
    onRotateLeft: vi.fn(),
    onRotateRight: vi.fn(),
    onRotate180: vi.fn(),
    onToggleFlipH: vi.fn(),
    onToggleFlipV: vi.fn(),
    onDownload: vi.fn(),
    onSelectFormat: vi.fn(),
    isFr: true,
  };

  const renderComponent = async (props: Partial<Parameters<typeof FlipRotateActionDock>[0]> = {}) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FlipRotateActionDock, { ...defaultProps, ...props })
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

  it('triggers onRotateLeft, onRotateRight, and onRotate180 when buttons are clicked', async () => {
    const onRotateLeft = vi.fn();
    const onRotateRight = vi.fn();
    const onRotate180 = vi.fn();
    const { container, cleanup } = await renderComponent({ onRotateLeft, onRotateRight, onRotate180 });

    const btnLeft = container.querySelector('button[data-testid="flip-rotate-left-btn"]') as HTMLButtonElement;
    const btnRight = container.querySelector('button[data-testid="flip-rotate-right-btn"]') as HTMLButtonElement;
    const btn180 = container.querySelector('button[data-testid="flip-rotate-180-btn"]') as HTMLButtonElement;

    expect(btnLeft).toBeTruthy();
    expect(btnRight).toBeTruthy();
    expect(btn180).toBeTruthy();

    act(() => btnLeft.click());
    expect(onRotateLeft).toHaveBeenCalledTimes(1);

    act(() => btnRight.click());
    expect(onRotateRight).toHaveBeenCalledTimes(1);

    act(() => btn180.click());
    expect(onRotate180).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('triggers onToggleFlipH and onToggleFlipV when flip buttons are clicked', async () => {
    const onToggleFlipH = vi.fn();
    const onToggleFlipV = vi.fn();
    const { container, cleanup } = await renderComponent({ onToggleFlipH, onToggleFlipV, flipH: true });

    const btnFlipH = container.querySelector('button[data-testid="flip-toggle-h-btn"]') as HTMLButtonElement;
    const btnFlipV = container.querySelector('button[data-testid="flip-toggle-v-btn"]') as HTMLButtonElement;

    expect(btnFlipH).toBeTruthy();
    expect(btnFlipV).toBeTruthy();
    expect(btnFlipH.getAttribute('aria-pressed')).toBe('true');
    expect(btnFlipV.getAttribute('aria-pressed')).toBe('false');

    act(() => btnFlipH.click());
    expect(onToggleFlipH).toHaveBeenCalledTimes(1);

    act(() => btnFlipV.click());
    expect(onToggleFlipV).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('triggers onDownload when primary download button is clicked', async () => {
    const onDownload = vi.fn();
    const { container, cleanup } = await renderComponent({ onDownload });

    const dlBtn = container.querySelector('button[data-testid="flip-rotate-download-btn"]') as HTMLButtonElement;
    expect(dlBtn).toBeTruthy();

    act(() => dlBtn.click());
    expect(onDownload).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('renders format dropdown trigger button', async () => {
    const { container, cleanup } = await renderComponent();

    const dropdownTrigger = container.querySelector('button[data-testid="flip-rotate-format-dropdown-btn"]') as HTMLButtonElement;
    expect(dropdownTrigger).toBeTruthy();

    cleanup();
  });
});
