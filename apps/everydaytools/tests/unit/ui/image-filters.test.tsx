import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import ImageFilters from '@/pages/image-filters';
import { FiltersTopBar } from '@/components/image-filters/FiltersTopBar';
import { getFilterFormatOptions } from '@/lib/image-filters-export';

vi.mock('wouter', () => ({
  useLocation: () => ['/image-filters', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/lib/download', () => ({
  downloadBlob: vi.fn(),
  triggerDownload: vi.fn(),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageFilters Modernized Page (TDD UI Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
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

  it('affiche la dropzone canonique au chargement initial avec les formats acceptes', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageFilters />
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

    expect(container.textContent).toMatch(/Filtres|Filters/i);
    expect(container.textContent).toMatch(/presets|studio/i);
  });

  it('affiche le titre et la description canoniques', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <ImageFilters />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toMatch(/Image Filters & Effects|Filtres & Effets/i);
  });
});

describe('FiltersTopBar Studio Controls (TDD Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const mockFile = new File(['mock-bytes'], 'mona-lisa.png', { type: 'image/png' });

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

  it('affiche les informations du fichier et le bouton d export avec formats', async () => {
    const onExportWithFormat = vi.fn();
    const onViewModeChange = vi.fn();
    const onResetAll = vi.fn();
    const onFullReset = vi.fn();
    const setIsExportMenuOpen = vi.fn();

    await act(async () => {
      root.render(
        <TooltipProvider>
          <FiltersTopBar
            file={mockFile}
            originalDims={{ w: 1920, h: 1080 }}
            imageFormat={{
              name: 'Image',
              extension: 'png',
              icon: '/icons/image.svg',
              color: '#FF6B35',
              subLabel: 'PNG, JPEG, WebP',
            }}
            viewMode="split"
            onViewModeChange={onViewModeChange}
            hasModifications={false}
            onResetAll={onResetAll}
            onFullReset={onFullReset}
            isExportMenuOpen={true}
            setIsExportMenuOpen={setIsExportMenuOpen}
            isExporting={false}
            onExportWithFormat={onExportWithFormat}
            formatOptions={getFilterFormatOptions(true)}
            isFr={true}
          />
        </TooltipProvider>
      );
    });

    expect(container.textContent).toContain('mona-lisa.png');
    expect(container.textContent).toContain('1920×1080');
    expect(container.textContent).toMatch(/Exporter|Export/i);

    // Formats dans le portail Popover sur document.body
    expect(document.body.textContent).toContain('Image PNG');
    expect(document.body.textContent).toContain('Image JPEG');
    expect(document.body.textContent).toContain('Image WebP');

    // Clic sur l'option d'export
    const webpBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Image WebP')
    );
    expect(webpBtn).toBeDefined();
    await act(async () => {
      webpBtn?.click();
    });
    expect(onExportWithFormat).toHaveBeenCalledWith('image/webp');
  });
});
