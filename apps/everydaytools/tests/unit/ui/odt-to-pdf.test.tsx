import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import OdtToPdf from '@/pages/odt-to-pdf';

vi.mock('wouter', () => ({
  useLocation: () => ['/odt-to-pdf', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('OdtToPdf Modernized Page (TDD Verification)', () => {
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

  it('renders upload dropzone by default with ODT source format', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <OdtToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(fileInput?.getAttribute('accept')).toContain('.odt');
    expect(container.textContent).toContain('ODT');
    expect(container.textContent).toContain('PDF');
  }, 20000);

  it('renders with correct title, breadcrumb and accepts .odt and .fodt extensions', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <OdtToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('.odt');
    expect(accept).toContain('.fodt');
    expect(container.textContent).toContain('ODT to PDF');
    expect(container.textContent).toContain('Documents');
  }, 20000);
});
