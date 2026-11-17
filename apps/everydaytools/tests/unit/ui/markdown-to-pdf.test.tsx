import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import MarkdownToPdf from '@/pages/markdown-to-pdf';

vi.mock('wouter', () => ({
  useLocation: () => ['/markdown-to-pdf', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('MarkdownToPdf Modernized Page (TDD Verification)', () => {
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

  it('renders mode selector and upload dropzone by default', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <MarkdownToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    expect(modeButtons.length).toBe(2);
    expect(modeButtons[0].getAttribute('aria-pressed')).toBe('true'); // Upload selected
    expect(modeButtons[1].getAttribute('aria-pressed')).toBe('false');

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(container.textContent).toContain('Markdown');
  }, 20000);

  it('switches to direct paste mode when paste button is clicked', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <MarkdownToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    const pasteBtn = modeButtons[1];

    await act(async () => {
      (pasteBtn as HTMLButtonElement).click();
    });

    const textarea = container.querySelector('textarea');
    expect(textarea).not.toBeNull();
  }, 20000);
});
