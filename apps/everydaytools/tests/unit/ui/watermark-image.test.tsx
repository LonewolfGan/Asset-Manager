import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import WatermarkImage from '@/pages/watermark-image';
import { WatermarkWorkbench } from '@/components/watermark-image/WatermarkWorkbench';
import { DEFAULT_WATERMARK_CONFIG, FONT_OPTIONS, COLOR_SWATCHES } from '@/lib/watermark-logic';

vi.mock('wouter', () => ({
  useLocation: () => ['/watermark-image', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/lib/download', () => ({
  downloadBlob: vi.fn(),
  triggerDownload: vi.fn(),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WatermarkImage Modernized Page (TDD UI Verification)', () => {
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

  it('affiche la dropzone canonique au chargement initial avec les formats image acceptes', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <WatermarkImage />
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

    expect(container.textContent).toMatch(/Filigrane|Watermark/i);
  });

  it('affiche le titre et la description canoniques', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <WatermarkImage />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toMatch(/Ajouter un Filigrane|Add Watermark/i);
    expect(container.textContent).toMatch(/watermark|filigrane/i);
  });
});

describe('WatermarkWorkbench Studio Controls (TDD Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const mockFile = new File(['mock-image-bytes'], 'artwork-watermark.png', {
    type: 'image/png',
  });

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

  it('affiche les controles StudioCommandBar, le bouton Espace et les options d exportation', async () => {
    const onFullReset = vi.fn();
    const onResetConfig = vi.fn();
    const onExportWithFormat = vi.fn();
    const setIsHoldingOriginal = vi.fn();
    const setIsExportMenuOpen = vi.fn();

    await act(async () => {
      root.render(
        <TooltipProvider>
          <WatermarkWorkbench
            file={mockFile}
            originalDims={{ w: 1920, h: 1080 }}
            config={{ ...DEFAULT_WATERMARK_CONFIG }}
            setConfig={vi.fn()}
            onTogglePosition={vi.fn()}
            selectedFont={FONT_OPTIONS[0]}
            colorSwatches={COLOR_SWATCHES}
            hasModifications={false}
            isHoldingOriginal={false}
            setIsHoldingOriginal={setIsHoldingOriginal}
            isExportMenuOpen={true}
            setIsExportMenuOpen={setIsExportMenuOpen}
            isExporting={false}
            error={null}
            canvasRef={{ current: null }}
            viewportContainerRef={{ current: null }}
            isFr={true}
            onFullReset={onFullReset}
            onResetConfig={onResetConfig}
            onExportWithFormat={onExportWithFormat}
          />
        </TooltipProvider>
      );
    });

    expect(container.textContent).toContain('artwork-watermark.png');
    expect(container.textContent).toContain('1920×1080');
    expect(container.textContent).toMatch(/Espace|Space/i);
    expect(container.textContent).toMatch(/Exporter|Export/i);

    // Formats d'export visibles dans le portail Popover sur document.body
    expect(document.body.textContent).toContain('Image PNG');
    expect(document.body.textContent).toContain('Image JPEG');
    expect(document.body.textContent).toContain('Image WebP');

    // Clic sur l'option export PNG
    const pngExportBtn = Array.from(document.body.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Image PNG')
    );
    expect(pngExportBtn).toBeDefined();
    await act(async () => {
      pngExportBtn?.click();
    });
    expect(onExportWithFormat).toHaveBeenCalledWith('png');
  });
});
