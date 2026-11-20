import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import PdfToRtf from '@/pages/pdf-to-rtf';

vi.mock('wouter', () => ({
  useLocation: () => ['/pdf-to-rtf', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToRtf Modernized Page (TDD Verification)', () => {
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

  it('renders upload dropzone by default with PDF source format', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <PdfToRtf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    expect(fileInput?.getAttribute('accept')).toContain('.pdf');
    expect(container.textContent).toContain('PDF');
    expect(container.textContent).toContain('RTF');
  }, 20000);

  it('renders with correct title, breadcrumb and accepts .pdf extensions', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <PdfToRtf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('.pdf');
    expect(container.textContent).toContain('PDF to RTF');
    expect(container.textContent).toContain('Documents');
  }, 20000);
});
