import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { WrapButton } from '@/components/ui/wrap-button';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WrapButton Tooltip & Behavior Suite (TDD)', () => {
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
    document.querySelectorAll('[data-radix-popper-content-wrapper]').forEach((el) => el.remove());
    vi.restoreAllMocks();
  });

  it('renders with concise default title and aria-label', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} />
        </TooltipProvider>
      );
    });

    const button = container.querySelector('button');
    expect(button).not.toBeNull();
    // Verify concise title: should not contain verbose 45-character sentence
    const label = button?.getAttribute('aria-label');
    expect(label).toBeTruthy();
    expect(label?.length).toBeLessThan(30);
    expect(label).not.toContain('automatique');
  });

  it('toggles wrap state and dismisses tooltip on click', async () => {
    const handleToggle = vi.fn();

    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} onToggle={handleToggle} />
        </TooltipProvider>
      );
    });

    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button).not.toBeNull();

    const blurSpy = vi.spyOn(button, 'blur');

    await act(async () => {
      button.click();
    });

    expect(handleToggle).toHaveBeenCalledWith(true);
    // Button should be blurred so tooltip does not linger on focus
    expect(blurSpy).toHaveBeenCalled();
  });

  it('enforces anti-slop tactile contract: zero ring on hover/focus and active:scale-[0.98]', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} />
        </TooltipProvider>
      );
    });

    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button).not.toBeNull();

    const className = button.className;
    // Strict Anti-Slop: Zero ring on hover or focus
    expect(className).not.toContain('focus-visible:ring');
    expect(className).not.toContain('ring-1');
    expect(className).not.toContain('ring-offset');

    // Strict tactile spring feedback
    expect(className).toContain('active:scale-[0.98]');
    expect(className).toContain('transition-transform');
  });

  it('renders dynamic icon swap: MoveRight when unwrapped and CornerDownLeft when wrapped', async () => {
    // Unwrapped state: should display continuous line icon (MoveRight)
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} />
        </TooltipProvider>
      );
    });

    let svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.classList.contains('lucide-move-right')).toBe(true);
    expect(svg?.classList.contains('lucide-corner-down-left')).toBe(false);

    // Wrapped state: should display broken carriage return icon (CornerDownLeft)
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={true} />
        </TooltipProvider>
      );
    });

    svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.classList.contains('lucide-corner-down-left')).toBe(true);
    expect(svg?.classList.contains('lucide-move-right')).toBe(false);
  });

  it('applies simple lightweight styling matching PaneUploadTrigger without heavy background', async () => {
    // Unwrapped state: transparent neutral
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} />
        </TooltipProvider>
      );
    });

    let button = container.querySelector('button') as HTMLButtonElement;
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('text-zinc-600');
    // Ensure no heavy opaque background
    expect(button.className).not.toContain('bg-zinc-950');

    // Wrapped state: subtle active tint, bold text, no heavy opaque button background
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={true} />
        </TooltipProvider>
      );
    });

    button = container.querySelector('button') as HTMLButtonElement;
    expect(button.className).toContain('text-zinc-950');
    expect(button.className).toContain('font-semibold');
    expect(button.className).not.toContain('bg-zinc-950');

    // Strict Anti-Slop: Zero colored indicator dots or colored rings
    expect(container.querySelector('.rounded-full.bg-emerald-500')).toBeNull();
    expect(container.querySelector('.rounded-full.bg-green-500')).toBeNull();
  });

  it('renders dynamic text indicating active vs inactive state', async () => {
    // When size is not icon, it displays dynamic label
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} size="sm" label="Wrap" />
        </TooltipProvider>
      );
    });

    let button = container.querySelector('button');
    expect(button?.textContent).toMatch(/inactif|off/i);

    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={true} size="sm" label="Wrap" />
        </TooltipProvider>
      );
    });

    button = container.querySelector('button');
    expect(button?.textContent).toMatch(/actif|on/i);
  });

  it('updates aria-label dynamically for active and inactive states', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={false} />
        </TooltipProvider>
      );
    });

    let button = container.querySelector('button');
    expect(button?.getAttribute('aria-label')).toMatch(/Désactivé|Off/i);

    await act(async () => {
      root.render(
        <TooltipProvider>
          <WrapButton wrapped={true} />
        </TooltipProvider>
      );
    });

    button = container.querySelector('button');
    expect(button?.getAttribute('aria-label')).toMatch(/Activé|On/i);
  });
});
