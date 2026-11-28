import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FiltersStudioHeader } from '@/components/image-filters/FiltersStudioHeader';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { FormatOption } from '@/lib/image-filters-export';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const FORMAT_OPTIONS: FormatOption[] = [
  { value: 'image/png', label: 'PNG', ext: 'png', description: 'Sans perte' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg', description: 'Compression standard' },
  { value: 'image/webp', label: 'WebP', ext: 'webp', description: 'Ultra léger' },
];

describe('FiltersStudioHeader Component (TDD)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FiltersStudioHeader>[0]> = {}) => {
    const file = new File(['mock'], 'portrait.jpg', { type: 'image/jpeg' });
    const defaultProps = {
      file,
      originalDims: { w: 1920, h: 1080 },
      imageFormat: {
        name: 'Image',
        extension: 'png',
        icon: '/icons/image.svg',
        color: '#FF6B35',
        subLabel: 'PNG, JPEG',
      },
      viewMode: 'split' as const,
      onViewModeChange: vi.fn(),
      onFullReset: vi.fn(),
      isExporting: false,
      onExportWithFormat: vi.fn(),
      formatOptions: FORMAT_OPTIONS,
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FiltersStudioHeader, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders file metadata and change image back button', async () => {
    const onFullReset = vi.fn();
    await renderComponent({ onFullReset });

    expect(container.textContent).toContain('portrait.jpg');
    expect(container.textContent).toContain('1920×1080');

    // Click back button
    const backBtn = container.querySelector('[data-testid="filters-back-btn"]') as HTMLButtonElement | null;
    expect(backBtn).not.toBeNull();
    backBtn?.click();
    expect(onFullReset).toHaveBeenCalledTimes(1);
  });

  it('renders segmented view mode control and allows switching between split and direct mode', async () => {
    const onViewModeChange = vi.fn();
    await renderComponent({ viewMode: 'split', onViewModeChange });

    const directBtn = container.querySelector('[data-testid="viewmode-direct-btn"]') as HTMLButtonElement | null;
    expect(directBtn).not.toBeNull();
    directBtn?.click();

    expect(onViewModeChange).toHaveBeenCalledWith('direct');
  });

  it('renders unified action dock and does not contain any legacy reset/undo buttons', async () => {
    await renderComponent();

    const actionDock = container.querySelector('[data-testid="filters-action-dock"]');
    expect(actionDock).not.toBeNull();

    // Verify ZERO undo or reset buttons cluttering the header
    expect(container.textContent).not.toContain('Réinitialiser');
    expect(container.textContent).not.toContain('Reset');
  });
});
