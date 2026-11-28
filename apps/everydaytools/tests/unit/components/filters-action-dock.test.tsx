import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FiltersActionDock } from '@/components/image-filters/FiltersActionDock';
import type { FormatOption } from '@/lib/image-filters-export';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const FORMAT_OPTIONS: FormatOption[] = [
  { value: 'image/png', label: 'PNG', ext: 'png', description: 'Sans perte avec transparence' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg', description: 'Compression photo universelle' },
  { value: 'image/webp', label: 'WebP', ext: 'webp', description: 'Format moderne ultra-léger' },
];

describe('FiltersActionDock Component (Unified Studio Action Dock)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FiltersActionDock>[0]> = {}) => {
    const defaultProps = {
      isExporting: false,
      onExportWithFormat: vi.fn(),
      onFastExport: vi.fn(),
      formatOptions: FORMAT_OPTIONS,
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(React.createElement(FiltersActionDock, defaultProps));
    });

    return defaultProps;
  };

  it('renders fast export trigger and responsive classes', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="filters-action-dock"]');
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

  it('triggers onFastExport when primary button is clicked', async () => {
    const onFastExport = vi.fn();
    await renderComponent({ onFastExport });

    const btn = container.querySelector('button[data-testid="filters-fast-export"]') as HTMLButtonElement | null;
    expect(btn).not.toBeNull();
    btn?.click();

    expect(onFastExport).toHaveBeenCalledTimes(1);
  });

  it('renders format dropdown trigger with menu aria-haspopup', async () => {
    await renderComponent();

    const dropdownTrigger = container.querySelector('[data-testid="filters-dock-dropdown-trigger"]') as HTMLButtonElement | null;
    expect(dropdownTrigger).not.toBeNull();
    expect(dropdownTrigger?.getAttribute('aria-haspopup')).toBe('menu');
  });
});
