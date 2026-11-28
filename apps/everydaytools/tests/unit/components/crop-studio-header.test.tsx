import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CropStudioHeader } from '@/components/image-crop/CropStudioHeader';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('CropStudioHeader Component (TDD)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof CropStudioHeader>[0]> = {}) => {
    const file = new File(['mock'], 'artwork.png', { type: 'image/png' });
    const defaultProps = {
      file,
      origW: 1920,
      origH: 1080,
      imageFormat: {
        name: 'Image',
        extension: 'png',
        icon: '/icons/image.svg',
        color: '#FF6B35',
        subLabel: 'PNG, JPEG',
      },
      onFullReset: vi.fn(),
      onCenterCrop: vi.fn(),
      onMaximizeCrop: vi.fn(),
      isProcessing: false,
      disabled: false,
      onCropWithFormat: vi.fn(),
      onFastCrop: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(CropStudioHeader, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders file metadata and change image back button', async () => {
    const onFullReset = vi.fn();
    await renderComponent({ onFullReset });

    expect(container.textContent).toContain('artwork.png');
    expect(container.textContent).toContain('1920×1080');

    // Click back button
    const backBtn = container.querySelector('[data-testid="crop-back-btn"]') as HTMLButtonElement | null;
    expect(backBtn).not.toBeNull();
    backBtn?.click();
    expect(onFullReset).toHaveBeenCalledTimes(1);
  });

  it('renders quick action buttons: Centrer and Plein cadre', async () => {
    const onCenterCrop = vi.fn();
    const onMaximizeCrop = vi.fn();
    await renderComponent({ onCenterCrop, onMaximizeCrop });

    const centerBtn = container.querySelector('[data-testid="crop-center-btn"]') as HTMLButtonElement | null;
    expect(centerBtn).not.toBeNull();
    centerBtn?.click();
    expect(onCenterCrop).toHaveBeenCalledTimes(1);

    const maxBtn = container.querySelector('[data-testid="crop-maximize-btn"]') as HTMLButtonElement | null;
    expect(maxBtn).not.toBeNull();
    maxBtn?.click();
    expect(onMaximizeCrop).toHaveBeenCalledTimes(1);
  });

  it('renders unified action dock and does not contain any legacy reset/undo buttons', async () => {
    await renderComponent();

    const actionDock = container.querySelector('[data-testid="crop-action-dock"]');
    expect(actionDock).not.toBeNull();

    // Verify ZERO undo or reset buttons cluttering the header
    expect(container.textContent).not.toContain('Réinitialiser');
    expect(container.textContent).not.toContain('Reset');
  });
});
