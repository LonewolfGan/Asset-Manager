import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import CsvToJson from '@/pages/csv-to-json';

vi.mock('wouter', () => ({
  useLocation: () => ['/csv-to-json', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

describe('CsvToJson Modernized Page (TDD Verification)', () => {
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
            React.createElement(CsvToJson, { toolSlug: 'csv-to-json' })
          )
        )
      );
    });

    // Check mode selector buttons
    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    expect(modeButtons.length).toBe(2);
    expect(modeButtons[0].getAttribute('aria-pressed')).toBe('true'); // Upload selected
    expect(modeButtons[1].getAttribute('aria-pressed')).toBe('false');

    // Check Dropzone presence via file input and title
    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(container.textContent).toContain('CSV');
  });

  it('switches to direct input paste mode when clicked', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(CsvToJson, { toolSlug: 'csv-to-json' })
          )
        )
      );
    });

    const modeButtons = container.querySelectorAll('button[aria-pressed]');
    const pasteBtn = modeButtons[1];

    await act(async () => {
      (pasteBtn as HTMLButtonElement).click();
    });

    // Check textarea presence in paste workspace
    const textarea = container.querySelector('textarea');
    expect(textarea).not.toBeNull();
  });
});
