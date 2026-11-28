import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TextPreviewDialog } from '@/components/conversion/TextPreviewDialog';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('TextPreviewDialog Fullscreen & Scroll Integrity Suite', () => {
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

  it('renders preview dialog with filename and code workspace', async () => {
    await act(async () => {
      root.render(
        <TooltipProvider>
          <TextPreviewDialog
            open={true}
            onOpenChange={vi.fn()}
            filename="extracted.txt"
            text={"Line 1: Hello World\nLine 2: EverydayTools"}
          />
        </TooltipProvider>
      );
    });

    const title = document.body.querySelector('[role="dialog"]');
    expect(title).not.toBeNull();
    expect(title?.textContent).toContain('extracted.txt');

    const textarea = document.body.querySelector('textarea');
    expect(textarea).not.toBeNull();
    expect(textarea?.value).toContain('Hello World');
  });

  it('maximizes dialog in place so it stays within Radix shard without scroll lock freeze', async () => {
    const handleOpenChange = vi.fn();
    const longText = Array.from({ length: 200 }, (_, i) => `Paragraphe ${i + 1}: Contenu extrait du PDF`).join('\n');

    await act(async () => {
      root.render(
        <TooltipProvider>
          <TextPreviewDialog
            open={true}
            onOpenChange={handleOpenChange}
            filename="extracted-long.txt"
            text={longText}
          />
        </TooltipProvider>
      );
    });

    const dialogContent = document.body.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogContent).not.toBeNull();
    // Initially not maximized
    expect(dialogContent.className).toContain('rounded-2xl');
    expect(dialogContent.className).not.toContain('!w-screen');

    // Click maximize button
    const maximizeBtn = dialogContent.querySelector('button[aria-label*="plein écran"], button[aria-label*="Agrandir"]') as HTMLButtonElement;
    expect(maximizeBtn).not.toBeNull();

    await act(async () => {
      maximizeBtn.click();
    });

    // Verify dialog content is now maximized
    expect(dialogContent.className).toContain('!w-screen');
    expect(dialogContent.className).toContain('!h-[100dvh]');
    expect(dialogContent.className).toContain('!max-w-none');

    // Textarea is inside the dialog content (shard) and has overflow-y-auto
    const textarea = dialogContent.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea).not.toBeNull();
    expect(textarea.className).toContain('overflow-y-auto');

    // Clicking the minimize button restores standard modal size
    const minimizeBtn = dialogContent.querySelector('button[aria-label*="Quitter le plein écran"]') as HTMLButtonElement;
    expect(minimizeBtn).not.toBeNull();

    await act(async () => {
      minimizeBtn.click();
    });

    expect(dialogContent.className).not.toContain('!w-screen');
    expect(dialogContent.className).toContain('rounded-2xl');
  });
});
