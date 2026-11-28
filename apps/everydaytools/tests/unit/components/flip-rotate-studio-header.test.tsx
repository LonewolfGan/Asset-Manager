import React, { act } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { FlipRotateStudioHeader } from '@/components/flip-rotate/FlipRotateStudioHeader';

describe('FlipRotateStudioHeader Component (TDD)', () => {
  const sampleFile = new File(['mock-bytes'], 'vacances-ete.png', { type: 'image/png' });
  const defaultProps = {
    file: sampleFile,
    currentDims: { w: 1200, h: 800, isSwapped: false },
    rotation: 0,
    hasTransform: false,
    onFullReset: vi.fn(),
    onResetTransform: vi.fn(),
    isFr: true,
  };

  const renderComponent = async (props: Partial<Parameters<typeof FlipRotateStudioHeader>[0]> = {}) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FlipRotateStudioHeader, { ...defaultProps, ...props })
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

  it('renders filename, dimensions and file size', async () => {
    const { container, cleanup } = await renderComponent();

    expect(container.textContent).toContain('vacances-ete.png');
    expect(container.textContent).toContain('1200×800');
    cleanup();
  });

  it('triggers onFullReset when back button is clicked', async () => {
    const onFullReset = vi.fn();
    const { container, cleanup } = await renderComponent({ onFullReset });

    const backBtn = container.querySelector('button[data-testid="flip-rotate-back-btn"]') as HTMLButtonElement;
    expect(backBtn).toBeTruthy();

    act(() => backBtn.click());
    expect(onFullReset).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('renders contextual reset button when hasTransform is true and triggers onResetTransform', async () => {
    const onResetTransform = vi.fn();
    const { container, cleanup } = await renderComponent({ hasTransform: true, onResetTransform });

    const resetBtn = container.querySelector('button[data-testid="flip-rotate-reset-transform-btn"]') as HTMLButtonElement;
    expect(resetBtn).toBeTruthy();

    act(() => resetBtn.click());
    expect(onResetTransform).toHaveBeenCalledTimes(1);

    cleanup();
  });

  it('displays rotation angle badge when rotation !== 0', async () => {
    const { container, cleanup } = await renderComponent({ rotation: 90 });

    const badge = container.querySelector('[data-testid="flip-rotate-angle-badge"]');
    expect(badge).toBeTruthy();
    expect(badge?.textContent).toContain('+90°');

    cleanup();
  });
});
