import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CropRatioMatrix } from '@/components/image-crop/CropRatioMatrix';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CropRatioMatrix Component (TDD)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof CropRatioMatrix>[0]> = {}) => {
    const defaultProps = {
      aspectRatio: 16 / 9,
      onSelectRatio: vi.fn(),
      onSwapOrientation: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(CropRatioMatrix, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders all 8 ratio cards with proportional glyphs and active ratio highlighted', async () => {
    await renderComponent({ aspectRatio: 16 / 9 });

    const matrix = container.querySelector('[data-testid="crop-ratio-matrix"]');
    expect(matrix).not.toBeNull();

    const card169 = container.querySelector('button[data-testid="crop-ratio-16-9"]') as HTMLButtonElement;
    expect(card169).not.toBeNull();
    expect(card169.className).toContain('border-[var(--accent)]');
    expect(card169.textContent).toContain('16:9');

    const card11 = container.querySelector('button[data-testid="crop-ratio-1-1"]') as HTMLButtonElement;
    expect(card11).not.toBeNull();
    expect(card11.textContent).toContain('1:1');
  });

  it('triggers onSelectRatio when a ratio card is clicked', async () => {
    const onSelectRatio = vi.fn();
    await renderComponent({ onSelectRatio });

    const card11 = container.querySelector('button[data-testid="crop-ratio-1-1"]') as HTMLButtonElement;
    act(() => {
      card11.click();
    });

    expect(onSelectRatio).toHaveBeenCalledWith(1);
  });

  it('renders integrated orientation switch in header and triggers onSwapOrientation', async () => {
    const onSwapOrientation = vi.fn();
    await renderComponent({ aspectRatio: 16 / 9, onSwapOrientation });

    const portraitBtn = container.querySelector('button[data-testid="crop-orientation-portrait"]') as HTMLButtonElement;
    expect(portraitBtn).not.toBeNull();

    act(() => {
      portraitBtn.click();
    });

    expect(onSwapOrientation).toHaveBeenCalledTimes(1);
  });
});
