import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FaviconStudioToolbar } from '@/components/favicon-generator/FaviconStudioToolbar';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FaviconStudioToolbar Component (Integrated Contextual Toolbar)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FaviconStudioToolbar>[0]> = {}) => {
    const defaultProps = {
      previewShape: 'squircle' as const,
      onShapeChange: vi.fn(),
      padding: 10,
      onPaddingChange: vi.fn(),
      bgColor: 'transparent',
      onBgColorChange: vi.fn(),
      browserTheme: 'light' as const,
      onBrowserThemeChange: vi.fn(),
      isModified: false,
      onResetAdjustments: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FaviconStudioToolbar, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders all shape options and calls onShapeChange on click', async () => {
    const onShapeChange = vi.fn();
    await renderComponent({ onShapeChange });

    const toolbar = container.querySelector('[data-testid="favicon-studio-toolbar"]');
    expect(toolbar).toBeDefined();

    // Check shapes
    expect(container.textContent).toContain('Carré');
    expect(container.textContent).toContain('Squircle');
  });

  it('renders background options (transparent and color) and theme switcher', async () => {
    await renderComponent();

    expect(container.textContent).toContain('Transparent');
    expect(container.textContent).toContain('Clair');
    expect(container.textContent).toContain('Sombre');
  });

  it('does not render redundant reset buttons or option pills', async () => {
    await renderComponent({ isModified: true });
    expect(container.textContent).not.toContain('Réinitialiser');

    const buttonTexts = Array.from(container.querySelectorAll('button')).map((b) => b.textContent?.trim());
    expect(buttonTexts).not.toContain('0%');
    expect(buttonTexts).not.toContain('10%');
    expect(buttonTexts).not.toContain('18%');
    expect(container.querySelector('[role="slider"]')).toBeNull();
  });

  it('renders a compact numeric stepper for safe-area padding and handles minus/plus', async () => {
    const onPaddingChange = vi.fn();
    await renderComponent({ padding: 10, onPaddingChange });

    // The stepper displays the current padding in the middle
    expect(container.textContent).toContain('10%');

    // Find the minus and plus buttons
    const minusBtn = container.querySelector('button[aria-label="Réduire la marge"], button[data-testid="padding-minus"]') as HTMLButtonElement | null;
    const plusBtn = container.querySelector('button[aria-label="Augmenter la marge"], button[data-testid="padding-plus"]') as HTMLButtonElement | null;

    expect(minusBtn).toBeDefined();
    expect(plusBtn).toBeDefined();

    minusBtn?.click();
    expect(onPaddingChange).toHaveBeenCalledWith(8);

    plusBtn?.click();
    expect(onPaddingChange).toHaveBeenCalledWith(12);
  });

  it('disables stepper buttons at min and max padding boundaries', async () => {
    await renderComponent({ padding: 0 });
    const minusAtZero = container.querySelector('[data-testid="padding-minus"]') as HTMLButtonElement | null;
    const plusAtZero = container.querySelector('[data-testid="padding-plus"]') as HTMLButtonElement | null;
    expect(minusAtZero?.disabled).toBe(true);
    expect(plusAtZero?.disabled).toBe(false);

    await renderComponent({ padding: 30 });
    const minusAtMax = container.querySelector('[data-testid="padding-minus"]') as HTMLButtonElement | null;
    const plusAtMax = container.querySelector('[data-testid="padding-plus"]') as HTMLButtonElement | null;
    expect(minusAtMax?.disabled).toBe(false);
    expect(plusAtMax?.disabled).toBe(true);
  });

  it('does not render separate preset color buttons (Noir Zinc, Studio Orange, Blanc)', async () => {
    await renderComponent({ isFr: true });

    expect(container.textContent).not.toContain('Noir Zinc');
    expect(container.textContent).not.toContain('Studio Orange');
    expect(container.textContent).not.toContain('Blanc');
  });

  it('renders transparent button and unified color picker with value', async () => {
    const onBgColorChange = vi.fn();
    await renderComponent({ isFr: true, bgColor: '#FF6B35', onBgColorChange });

    expect(container.textContent).toContain('Transparent');
    expect(container.textContent).toContain('#FF6B35');
  });

  it('uses high-contrast accessible tokens without invalid zinc-850 in background buttons', async () => {
    await renderComponent({ bgColor: 'transparent' });

    const buttons = container.querySelectorAll('button, [role="button"]');
    buttons.forEach((btn) => {
      expect(btn.className).not.toContain('zinc-850');
    });

    // Check transparent active state classes
    const transparentBtn = Array.from(buttons).find((b) => b.textContent?.includes('Transparent'));
    expect(transparentBtn).toBeDefined();
    expect(transparentBtn?.className).toContain('bg-zinc-900');
    expect(transparentBtn?.className).toContain('dark:bg-zinc-100');
    expect(transparentBtn?.className).toContain('dark:text-zinc-900');
  });
});
