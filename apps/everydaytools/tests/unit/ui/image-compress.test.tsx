import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import ImageCompress from '@/pages/image-compress';

vi.mock('wouter', () => ({
  useLocation: () => ['/image-compress', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageCompress Modernized Page (TDD Verification)', () => {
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

  it('renders upload dropzone by default with Image format and accept attributes', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageCompress />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/png');

    expect(container.textContent).toContain('Image');
    expect(container.textContent).toContain('Compress');
  });

  it('renders with canonical title and description', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageCompress />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toMatch(/Compress|Compresser/);
  });
});
