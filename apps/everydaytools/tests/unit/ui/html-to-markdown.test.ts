import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import HtmlToMarkdown from '@/pages/html-to-markdown';

vi.mock('wouter', () => ({
  useLocation: () => ['/html-to-markdown', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlToMarkdown Modernized Page (TDD Verification)', () => {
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
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(HtmlToMarkdown)
          )
        )
      );
    });

    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    expect(modeButtons.length).toBe(2);
    expect(modeButtons[0].getAttribute('aria-pressed')).toBe('true'); // Upload selected
    expect(modeButtons[1].getAttribute('aria-pressed')).toBe('false');

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(container.textContent).toContain('HTML');
  });

  it('switches to direct paste mode when paste button is clicked', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(HtmlToMarkdown)
          )
        )
      );
    });

    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    const pasteBtn = modeButtons[1];

    await act(async () => {
      (pasteBtn as HTMLButtonElement).click();
    });

    const textarea = container.querySelector('textarea');
    expect(textarea).not.toBeNull();
  });
});
