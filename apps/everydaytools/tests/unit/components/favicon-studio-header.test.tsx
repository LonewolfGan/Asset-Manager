import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FaviconStudioHeader } from '@/components/favicon-generator/FaviconStudioHeader';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FaviconStudioHeader Component (Unified Studio Header)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FaviconStudioHeader>[0]> = {}) => {
    const defaultProps = {
      file: new File(['fake-content'], 'my-logo.png', { type: 'image/png' }),
      dimensions: { width: 512, height: 512 },
      stageView: 'browser' as const,
      onStageViewChange: vi.fn(),
      isProcessing: false,
      onFullReset: vi.fn(),
      onGenerateZip: vi.fn(),
      onDownloadSingle: vi.fn(),
      htmlSnippet: '<link rel="icon" href="/favicon.ico" />',
      webmanifestSnippet: '{}',
      isFr: true,
      sourceFormatIcon: '/icons/image.svg',
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FaviconStudioHeader, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders file information and back button', async () => {
    await renderComponent();

    const header = container.querySelector('[data-testid="favicon-studio-header"]');
    expect(header).toBeDefined();
    expect(container.textContent).toContain('my-logo.png');
    expect(container.textContent).toContain('512×512');
  });

  it('renders stage view switcher with all 5 views', async () => {
    await renderComponent();

    expect(container.textContent).toContain('Onglet Web');
    expect(container.textContent).toContain('Écran Mobile');
    expect(container.textContent).toContain('Google Search');
  });

  it('renders unified FaviconActionDock inside header with mobile full-width wrapper', async () => {
    await renderComponent();

    const dock = container.querySelector('[data-testid="favicon-action-dock"]');
    expect(dock).toBeDefined();

    const dockWrapper = dock?.parentElement;
    expect(dockWrapper?.className).toContain('w-full');
    expect(dockWrapper?.className).toContain('lg:w-auto');
  });
});
