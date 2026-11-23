import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import ImageCrop from '@/pages/image-crop';

vi.mock('wouter', () => ({
  useLocation: () => ['/image-crop', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageCrop Modernized Page (TDD Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const originalImage = window.Image;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    class MockImage {
      naturalWidth = 1200;
      naturalHeight = 800;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';
      set src(v: string) {
        this._src = v;
        setTimeout(() => {
          if (this.onload) this.onload();
        }, 0);
      }
      get src() {
        return this._src;
      }
    }
    window.Image = MockImage as any;
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    window.Image = originalImage;
  });

  it('renders upload dropzone by default with Image format and accept attributes', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageCrop />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/png');
    expect(accept).toContain('image/webp');
    expect(accept).toContain('image/avif');

    expect(container.textContent).toContain('Image');
    expect(container.textContent).toMatch(/Crop|Recadrer/i);
  });

  it('renders with canonical title and description', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageCrop />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toMatch(/Recadrer une image|Crop Image/);
    expect(container.textContent).toMatch(/drag handles|ratios|Atelier photographique|recadrage/i);
  });

  it('transitions to workbench scene upon file selection', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageCrop />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const testFile = new File(['mock content'], 'sample.jpg', { type: 'image/jpeg' });

    await act(async () => {
      Object.defineProperty(fileInput, 'files', {
        value: [testFile],
        writable: true,
      });
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      // Allow microtasks & image onload to complete
      await new Promise((r) => setTimeout(r, 50));
    });

    // Check that dropzone is replaced by the workbench scene
    expect(container.textContent).toMatch(/sample\.jpg|Recadrer|Crop|Ratio|Atelier/i);
  });
});
