import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { WatermarkActionDock } from '@/components/watermark-image/WatermarkActionDock';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WatermarkActionDock Component (Unified Studio Action Dock)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof WatermarkActionDock>[0]> = {}) => {
    const defaultProps = {
      isExporting: false,
      isExportMenuOpen: false,
      onExportMenuOpenChange: vi.fn(),
      onExportWithFormat: vi.fn(),
      onFastExport: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(React.createElement(WatermarkActionDock, defaultProps));
    });

    return defaultProps;
  };

  it('renders export triggers and responsive classes for mobile and desktop', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="watermark-action-dock"]');
    expect(dock).toBeDefined();
    expect(dock?.className).toContain('w-full');
    expect(dock?.className).toContain('lg:w-auto');
    expect(container.textContent).toContain('Exporter');
  });

  it('shows processing spinner when isExporting is true', async () => {
    await renderComponent({ isExporting: true });

    expect(container.querySelector('.animate-spin')).toBeDefined();
    expect(container.textContent).toContain('Exportation...');
  });

  it('calls onFastExport when primary button is clicked', async () => {
    const onFastExport = vi.fn();
    await renderComponent({ onFastExport });

    const btn = container.querySelector('button[data-testid="watermark-fast-export"]') as HTMLButtonElement | null;
    expect(btn).toBeDefined();
    btn?.click();

    expect(onFastExport).toHaveBeenCalledTimes(1);
  });

  it('renders format dropdown trigger and enables format menu', async () => {
    await renderComponent();

    const dropdownTrigger = container.querySelector('[data-testid="watermark-dock-dropdown-trigger"]') as HTMLButtonElement | null;
    expect(dropdownTrigger).not.toBeNull();
    expect(dropdownTrigger?.getAttribute('aria-haspopup')).toBe('menu');
  });
});
