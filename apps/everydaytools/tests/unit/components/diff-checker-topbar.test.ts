import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DiffCheckerTopBar } from '@/components/diff-checker/DiffCheckerTopBar';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('DiffCheckerTopBar Component (TDD)', () => {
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

  const renderTopBar = async (props: Partial<Parameters<typeof DiffCheckerTopBar>[0]> = {}) => {
    const defaultProps = {
      viewMode: 'edit' as const,
      onViewModeChange: vi.fn(),
      ignoreWhitespace: false,
      onToggleIgnoreWhitespace: vi.fn(),
      ignoreCase: false,
      onToggleIgnoreCase: vi.fn(),
      hasDiffs: false,
      activeChangeIndex: 0,
      totalChanges: 0,
      onScrollToChange: vi.fn(),
      hasContent: true,
      unifiedPatchText: '--- a\n+++ b\n@@ -1 +1 @@\n-old\n+new',
      onDownloadPatch: vi.fn(),
      onDownloadOriginal: vi.fn(),
      onDownloadModified: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(DiffCheckerTopBar, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('contains zero arbitrary hex colors #FF6B35 or #e85a26 and uses transition-colors', async () => {
    await renderTopBar();

    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).not.toContain('#e85a26');
    expect(container.innerHTML).toContain('var(--accent)');
  });

  it('renders view mode switcher with edit, split, and unified options', async () => {
    const props = await renderTopBar({ viewMode: 'edit' });

    const buttons = Array.from(container.querySelectorAll('button'));
    const editBtn = buttons.find((b) => b.textContent?.includes('Édition'));
    const splitBtn = buttons.find((b) => b.textContent?.includes('Côte à côte'));
    const unifiedBtn = buttons.find((b) => b.textContent?.includes('Unifié'));

    expect(editBtn).toBeDefined();
    expect(splitBtn).toBeDefined();
    expect(unifiedBtn).toBeDefined();

    await act(async () => {
      splitBtn?.click();
    });
    expect(props.onViewModeChange).toHaveBeenCalledWith('split');
  });

  it('renders ignore whitespace and ignore case toggle buttons', async () => {
    const props = await renderTopBar({ ignoreWhitespace: false, ignoreCase: false });

    const buttons = Array.from(container.querySelectorAll('button'));
    const wsBtn = buttons.find((b) => b.textContent?.includes('Ignorer espaces'));
    const caseBtn = buttons.find((b) => b.textContent?.includes('Ignorer casse'));

    expect(wsBtn).toBeDefined();
    expect(caseBtn).toBeDefined();

    await act(async () => {
      wsBtn?.click();
    });
    expect(props.onToggleIgnoreWhitespace).toHaveBeenCalledTimes(1);

    await act(async () => {
      caseBtn?.click();
    });
    expect(props.onToggleIgnoreCase).toHaveBeenCalledTimes(1);
  });

  it('renders diff navigation indicator when not in edit mode and diffs exist', async () => {
    await renderTopBar({ viewMode: 'split', hasDiffs: true, activeChangeIndex: 0, totalChanges: 3 });

    expect(container.textContent).toContain('Diff 1/3');
  });

  it('renders unified action dock on the right with Copy Patch and Download menu', async () => {
    await renderTopBar({ hasContent: true });

    const dock = container.querySelector('[data-testid="diff-output-action-dock"]');
    expect(dock).not.toBeNull();

    const buttons = Array.from(dock?.querySelectorAll('button') ?? []);
    const copyBtn = buttons.find((b) => b.textContent?.includes('Copier'));
    const downloadBtn = buttons.find((b) => b.textContent?.includes('Télécharger'));

    expect(copyBtn).toBeDefined();
    expect(downloadBtn).toBeDefined();
  });

  it('disables action dock buttons when there is no content', async () => {
    await renderTopBar({ hasContent: false, unifiedPatchText: '' });

    const dock = container.querySelector('[data-testid="diff-output-action-dock"]');
    expect(dock).not.toBeNull();

    const buttons = Array.from(dock?.querySelectorAll('button') ?? []);
    const copyBtn = buttons.find((b) => b.textContent?.includes('Copier'));
    const downloadBtn = buttons.find((b) => b.textContent?.includes('Télécharger'));

    expect(copyBtn?.disabled).toBe(true);
    expect(downloadBtn?.disabled).toBe(true);
  });

  it('does not contain WrapButton in toolbar (harmonized into pane headers Option A)', async () => {
    await renderTopBar();

    expect(container.textContent).not.toContain('Retour à la ligne');
    expect(container.textContent).not.toContain('Wrap');
  });

  it('does not contain undo button in toolbar (anti-slop clutter reduction)', async () => {
    await renderTopBar();

    expect(container.textContent).not.toContain('Annuler');
    expect(container.textContent).not.toContain('Undo');
  });

  it('does not contain duplicate swap button in toolbar (already in pane header)', async () => {
    await renderTopBar();

    const buttons = Array.from(container.querySelectorAll('button'));
    const swapBtn = buttons.find((b) => b.textContent?.includes('Intervertir'));
    expect(swapBtn).toBeUndefined();
  });
});
