import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { WatermarkStudioHeader } from '@/components/watermark-image/WatermarkStudioHeader';

describe('WatermarkStudioHeader integration (TDD)', () => {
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

  it('renders WatermarkStudioHeader with file info and unified action dock without any reset/undo clutter', async () => {
    const handleFullReset = vi.fn();
    const handleToggleOriginal = vi.fn();
    const handleExportWithFormat = vi.fn();
    const file = new File(['mock'], 'artwork.png', { type: 'image/png' });

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(WatermarkStudioHeader, {
            file,
            originalDims: { w: 1920, h: 1080 },
            sourceFormatIcon: '/icons/image.svg',
            onFullReset: handleFullReset,
            isHoldingOriginal: false,
            onToggleOriginal: handleToggleOriginal,
            isExporting: false,
            onExportWithFormat: handleExportWithFormat,
            isFr: true,
          })
        )
      );
    });

    // Check header container
    const header = container.querySelector('[data-testid="watermark-studio-header"]');
    expect(header).not.toBeNull();
    expect(container.textContent).toContain('artwork.png');
    expect(container.textContent).toContain('1920×1080');

    // Ensure NO legacy reset or undo buttons exist
    expect(container.querySelector('[data-testid="studio-reset-btn"]')).toBeNull();
    expect(container.textContent).not.toContain('Réinitialiser les modifications');
    expect(container.textContent).not.toContain('Annuler');

    // Compare toggle button exists and works
    const compareBtn = container.querySelector('[data-testid="watermark-compare-toggle"]') as HTMLButtonElement;
    expect(compareBtn).not.toBeNull();
    expect(compareBtn.textContent).toContain('Voir sans filigrane');

    act(() => {
      compareBtn.click();
    });
    expect(handleToggleOriginal).toHaveBeenCalledTimes(1);

    // Change image button works
    const backBtn = container.querySelector('button') as HTMLButtonElement;
    act(() => {
      backBtn.click();
    });
    expect(handleFullReset).toHaveBeenCalledTimes(1);

    // Fast export button works
    const fastExportBtn = container.querySelector('[data-testid="watermark-fast-export"]') as HTMLButtonElement;
    expect(fastExportBtn).not.toBeNull();
    act(() => {
      fastExportBtn.click();
    });
    expect(handleExportWithFormat).toHaveBeenCalledWith('png');
  });
});
