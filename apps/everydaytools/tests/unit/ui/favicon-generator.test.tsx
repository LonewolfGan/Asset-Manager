import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import FaviconGeneratorPage from '@/pages/favicon-generator';

vi.mock('wouter', () => ({
  useLocation: () => ['/favicon-generator', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Home',
          image: 'Images',
        },
      },
      tools: {
        'favicon-generator': {
          title: 'Favicon Generator',
          description: 'Web icon studio. Generate complete multi-resolution favicon packs.',
        },
      },
    },
    isFr: false,
    locale: 'en',
  }),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FaviconGenerator Modernized Page (TDD UI Verification)', () => {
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
      width = 512;
      height = 512;
      naturalWidth = 512;
      naturalHeight = 512;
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

  function renderPage() {
    return React.createElement(
      TooltipProvider,
      null,
      React.createElement(FaviconGeneratorPage)
    );
  }

  it('affiche la dropzone canonique au chargement initial avec les formats acceptés', async () => {
    await act(async () => {
      root.render(renderPage());
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/png');
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/webp');
    expect(accept).toContain('image/svg+xml');

    expect(container.textContent).toMatch(/Favicon Generator/i);
  });

  it('affiche le titre et la description canoniques', async () => {
    await act(async () => {
      root.render(renderPage());
    });

    expect(container.textContent).toMatch(/Favicon Generator/i);
    expect(container.textContent).toMatch(/Web icon studio/i);
  });

  it('sélectionne un fichier valide et affiche l’atelier studio favicon', async () => {
    await act(async () => {
      root.render(renderPage());
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const sampleFile = new File(['mock-img-content'], 'test-brand.png', {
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

    expect(container.textContent).toContain('test-brand.png');
  });
});
