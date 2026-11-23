import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import ImageToPdf from '@/pages/image-to-pdf';

vi.mock('wouter', () => ({
  useLocation: () => ['/image-to-pdf', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageToPdf Modernized Page (TDD Verification)', () => {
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

  it('renders upload dropzone by default with Images source format and PDF target', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/*');
    expect(accept).toContain('.jpg');
    expect(accept).toContain('.png');

    expect(container.textContent).toContain('Images');
    expect(container.textContent).toContain('PDF');
  });

  it('renders with reciprocal title and description', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageToPdf />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toContain('Image to PDF');
    expect(container.textContent).toContain('Combines one or more images into a PDF');
  });
});
