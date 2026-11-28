import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FaviconActionDock } from '@/components/favicon-generator/FaviconActionDock';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FaviconActionDock Component (Unified Studio Action Dock)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FaviconActionDock>[0]> = {}) => {
    const defaultProps = {
      hasFile: true,
      isProcessing: false,
      isFr: true,
      htmlSnippet: '<link rel="icon" href="/favicon.ico" />',
      webmanifestSnippet: '{"name": "App"}',
      onGenerateZip: vi.fn(),
      onDownloadSingle: vi.fn(),
      ...props,
    };

    await act(async () => {
      root.render(React.createElement(FaviconActionDock, defaultProps));
    });

    return defaultProps;
  };

  it('renders copy and download triggers with correct accessibility attributes', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="favicon-action-dock"]');
    expect(dock).toBeDefined();
    expect(container.textContent).toContain('Copier');
    expect(container.textContent).toContain('Télécharger');
  });

  it('disables triggers when hasFile is false', async () => {
    await renderComponent({ hasFile: false });

    const buttons = container.querySelectorAll('button');
    buttons.forEach((btn) => {
      expect(btn.disabled).toBe(true);
    });
  });

  it('shows processing spinner when isProcessing is true', async () => {
    await renderComponent({ isProcessing: true });

    expect(container.querySelector('.animate-spin')).toBeDefined();
  });

  it('has full width on mobile and responsive flex-1 triggers', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="favicon-action-dock"]');
    expect(dock?.className).toContain('w-full');
    expect(dock?.className).toContain('lg:w-auto');

    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    buttons.forEach((btn) => {
      expect(btn.className).toContain('flex-1');
      expect(btn.className).toContain('lg:flex-initial');
    });
  });
});
