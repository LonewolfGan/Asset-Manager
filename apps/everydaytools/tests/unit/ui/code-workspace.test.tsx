import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CodeWorkspace } from '@/components/ui/code-workspace';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CodeWorkspace Fullscreen Scroll Isolation Suite', () => {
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
    vi.restoreAllMocks();
  });

  it('renders inline workspace with line numbers and textarea', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <CodeWorkspace
            mode="preview"
            value={"Line 1\nLine 2\nLine 3"}
            format="txt"
          />
        </TooltipProvider>
      );
    });

    const textarea = container.querySelector('textarea');
    expect(textarea).not.toBeNull();
    expect(textarea?.value).toContain('Line 1');

    // Verify grid layout preventing 66px textarea collapse
    const editorSurface = textarea?.parentElement;
    expect(editorSurface).not.toBeNull();
    expect(editorSurface?.className).toContain('grid');
    expect(editorSurface?.className).toContain('grid-cols-[3rem_1fr]');
    expect(textarea?.className).toContain('w-full');
    expect(textarea?.className).toContain('h-full');
    expect(textarea?.className).toContain('min-h-0');
  });

  it('renders a unified segmented toolbar dock for preview actions with vertical dividers', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <CodeWorkspace
            mode="preview"
            value="Unified segmented dock test"
            format="txt"
          />
        </TooltipProvider>
      );
    });

    // The unified dock is an inline-flex container holding the segmented actions
    const segmentedDock = container.querySelector('[data-testid="workspace-preview-dock"]');
    expect(segmentedDock).not.toBeNull();
    expect(segmentedDock?.className).toContain('divide-x');
    expect(segmentedDock?.className).toContain('overflow-hidden');
    expect(segmentedDock?.className).toContain('rounded-lg');

    // Verify all 4 action buttons are inside the dock and have rounded-none to be clipped by parent
    const buttons = segmentedDock?.querySelectorAll('button');
    expect(buttons?.length).toBe(4);
    buttons?.forEach((b) => {
      expect(b.className).toContain('rounded-none');
    });
  });

  it('stops wheel and touch event propagation in fullscreen modal to prevent Radix scroll lock cancellation', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <CodeWorkspace
            mode="preview"
            value={"Line 1\n".repeat(100)}
            format="txt"
          />
        </TooltipProvider>
      );
    });

    // Find the fullscreen toggle button and click it
    const fullscreenBtn = container.querySelector('button[aria-label*="plein écran"], button[aria-label*="Agrandir"]') as HTMLButtonElement;
    expect(fullscreenBtn).not.toBeNull();

    await act(async () => {
      fullscreenBtn.click();
    });

    // A portal is created in document.body
    const portalOverlay = document.body.querySelector('.fixed.inset-0.z-\\[100\\]') as HTMLElement;
    expect(portalOverlay).not.toBeNull();

    const portalTextarea = portalOverlay?.querySelector('textarea');
    expect(portalTextarea).not.toBeNull();

    // Verify wheel event propagation is stopped
    const docWheelSpy = vi.fn();
    document.addEventListener('wheel', docWheelSpy);

    const wheelEvent = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
    portalTextarea?.dispatchEvent(wheelEvent);

    // It should not have bubbled to document (stopping Radix's RemoveScroll from locking it)
    expect(docWheelSpy).not.toHaveBeenCalled();

    document.removeEventListener('wheel', docWheelSpy);
  });

  it('does not render dev sample buttons in input mode', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <CodeWorkspace
            mode="input"
            value=""
            onChange={vi.fn()}
            format="txt"
          />
        </TooltipProvider>
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const sampleBtn = buttons.find((b) =>
      b.textContent?.includes('Exemple') || b.getAttribute('aria-label')?.includes('Exemple')
    );
    expect(sampleBtn).toBeUndefined();
    expect(container.textContent).not.toContain('Exemple');
  });
});
