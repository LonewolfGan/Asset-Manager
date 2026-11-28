import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FaviconStudioWorkbench } from '@/components/favicon-generator/FaviconStudioWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FaviconStudioWorkbench Component (Surface 1 Sculpted Masterpiece)', () => {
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

  const renderComponent = async (props: Partial<Parameters<typeof FaviconStudioWorkbench>[0]> = {}) => {
    const defaultProps = {
      file: new File(['fake-png'], 'test-icon.png', { type: 'image/png' }),
      dimensions: { width: 512, height: 512 },
      stageView: 'browser' as const,
      onStageViewChange: vi.fn(),
      previewShape: 'squircle' as const,
      onShapeChange: vi.fn(),
      padding: 10,
      onPaddingChange: vi.fn(),
      bgColor: 'transparent',
      onBgColorChange: vi.fn(),
      browserTheme: 'light' as const,
      onBrowserThemeChange: vi.fn(),
      compositedUrl: 'blob:http://localhost/test',
      isProcessing: false,
      error: null,
      result: null,
      isModified: false,
      onResetAdjustments: vi.fn(),
      onFullReset: vi.fn(),
      onGenerateZip: vi.fn(),
      onDownloadSingle: vi.fn(),
      onDownloadCachedZip: vi.fn(),
      activeCodeTab: 'html' as const,
      onTabChange: vi.fn(),
      activeCodeSnippet: '<link rel="icon" href="/favicon.ico" />',
      htmlSnippet: '<link rel="icon" href="/favicon.ico" />',
      webmanifestSnippet: '{}',
      handleDownloadManifestFile: vi.fn(),
      isFr: true,
      sourceFormatIcon: '/icons/image.svg',
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(FaviconStudioWorkbench, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders Surface 1 container with header, toolbar and canvas stage', async () => {
    await renderComponent();

    const workbench = container.querySelector('[data-testid="favicon-studio-workbench"]');
    expect(workbench).toBeDefined();

    expect(container.querySelector('[data-testid="favicon-studio-header"]')).toBeDefined();
    expect(container.querySelector('[data-testid="favicon-studio-toolbar"]')).toBeDefined();
    expect(container.querySelector('[data-testid="favicon-action-dock"]')).toBeDefined();
  });

  it('switches stage view when requested', async () => {
    await renderComponent({ stageView: 'mobile' });
    expect(container.textContent).toContain('Apple Touch Icon');

    await renderComponent({ stageView: 'search' });
    expect(container.textContent).toContain('https://mon-domaine.com');
  });
});
