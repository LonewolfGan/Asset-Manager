import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import ImageUpscalePage from '@/pages/image-upscale';

vi.mock('wouter', () => ({
  useLocation: () => ['/image-upscale', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
        },
      },
      tools: {
        'image-upscale': {
          title: 'Upscale Image',
          description: 'Increase the resolution of your images by 2x or 4x while preserving sharpness.',
        },
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageUpscale Modernized Page (TDD UI Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const origImage = globalThis.Image;

  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-image-url');
    globalThis.URL.revokeObjectURL = vi.fn();

    class MockImage {
      width = 800;
      height = 600;
      naturalWidth = 800;
      naturalHeight = 600;
      onload: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    globalThis.Image = origImage;
  });

  it('affiche la dropzone canonique au chargement initial avec les formats acceptés', async () => {
    await act(async () => {
      root.render(React.createElement(TooltipProvider, null, React.createElement(ImageUpscalePage)));
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/png');
    expect(accept).toContain('image/webp');

    expect(container.textContent).toMatch(/Upscale/i);
    expect(container.textContent).toMatch(/2x|4x/i);
  });

  it('affiche le titre et la description canoniques', async () => {
    await act(async () => {
      root.render(React.createElement(TooltipProvider, null, React.createElement(ImageUpscalePage)));
    });

    expect(container.textContent).toMatch(/Upscale Image/i);
    expect(container.textContent).toMatch(/2x|4x/i);
  });

  it('sélectionne un fichier valide et affiche l atelier workbench', async () => {
    await act(async () => {
      root.render(React.createElement(TooltipProvider, null, React.createElement(ImageUpscalePage)));
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const sampleFile = new File(['mock-img-content'], 'test-photo.png', {
      type: 'image/png',
    });

    await act(async () => {
      const event = new Event('change', { bubbles: true });
      Object.defineProperty(fileInput, 'files', {
        value: [sampleFile],
        writable: false,
      });
      fileInput.dispatchEvent(event);
      await new Promise((r) => setTimeout(r, 400));
    });

    expect(container.textContent).toContain('test-photo.png');
    const primaryBtn = container.querySelector(
      'button[data-testid="upscale-primary-cta"]'
    );
    expect(primaryBtn).not.toBeNull();
    expect(primaryBtn?.textContent).toMatch(/Upscale/i);
  });
});
