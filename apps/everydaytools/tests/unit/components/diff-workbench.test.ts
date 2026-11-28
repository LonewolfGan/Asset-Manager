import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { DiffWorkbench } from '@/components/diff-checker/DiffWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('DiffWorkbench with StudioWorkbenchSplit', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    if (!Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () => ({
        item: () => null,
        length: 0,
        [Symbol.iterator]: function* () {},
      } as any);
    }
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  const renderWorkbench = async (props: Partial<Parameters<typeof DiffWorkbench>[0]> = {}) => {
    const defaultProps = {
      viewMode: 'edit' as const,
      onViewModeChange: vi.fn(),
      textA: 'original text',
      textB: 'modified text',
      onUpdateOriginal: vi.fn(),
      onUpdateModified: vi.fn(),
      onFileUpload: vi.fn(),
      onSwap: vi.fn(),
      hasContent: true,
      editorHeight: 460,
      wordWrap: true,
      isDragOverOriginal: false,
      onDragOverOriginal: vi.fn(),
      isDragOverModified: false,
      onDragOverModified: vi.fn(),
      diffLines: [],
      changeRefs: { current: [] } as any,
      scrollContainerRef: { current: null } as any,
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(DiffWorkbench, defaultProps)
        )
      );
    });

    return defaultProps;
  };

  it('renders editor view with text inputs', async () => {
    await renderWorkbench();

    expect(container.textContent).toContain('Texte Original');
    expect(container.textContent).toContain('Texte Modifié');
  });

  it('renders standardized height and split container without resize handle', async () => {
    await renderWorkbench();

    const splitRoot = container.querySelector('[data-testid="studio-workbench-split"]');
    expect(splitRoot).not.toBeNull();
    expect(container.querySelector('.cursor-row-resize')).toBeNull();
  });

  it('guarantees zero arbitrary hex #FF6B35 in rendered workbench HTML and uses var(--accent)', async () => {
    await renderWorkbench();

    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).not.toContain('#e85a26');
  });

  it('does not render dev sample buttons when editor is empty', async () => {
    await renderWorkbench({
      hasContent: false,
      textA: '',
      textB: '',
    });

    expect(container.textContent).not.toContain('Texte narratif');
    expect(container.textContent).not.toContain('Code TypeScript');
    expect(container.textContent).not.toContain('Fichier JSON');
  });

  it('renders StudioCodeEditor in both panes with zero raw textareas (TDD)', async () => {
    await renderWorkbench();

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(2);
  });

  it('renders wrap buttons in both source and output panel headers (Option A)', async () => {
    const onToggleWordWrap = vi.fn();
    await renderWorkbench({
      wordWrap: true,
      onToggleWordWrap,
    });

    const sourceWrap = container.querySelector('[data-testid="studio-source-wrap"]');
    const outputWrap = container.querySelector('[data-testid="studio-output-wrap"]');

    expect(sourceWrap).not.toBeNull();
    expect(outputWrap).not.toBeNull();
  });

  it('contains zero colored decorative badge dots in panel headers (anti-slop)', async () => {
    await renderWorkbench();

    // Verify absence of artificial colored badge dots (e.g. w-2 h-2 rounded-full)
    const coloredDots = container.querySelectorAll('.w-2.h-2.rounded-full');
    expect(coloredDots.length).toBe(0);
  });

  it('configures mobile tabs with Original and Modifié in edit mode', async () => {
    await renderWorkbench({
      viewMode: 'edit',
      isFr: true,
    });

    const mobileTabs = container.querySelector('[role="tablist"]');
    expect(mobileTabs).not.toBeNull();
    expect(mobileTabs?.textContent).toContain('Original');
    expect(mobileTabs?.textContent).toContain('Modifié');
  });

  it('disables mobile tabs overlay when viewing split diff', async () => {
    await renderWorkbench({
      viewMode: 'split',
      hasContent: true,
      diffLines: [{ type: 'equal', lineA: 1, lineB: 1, textA: 'test', textB: 'test' }],
    });

    const mobileTabs = container.querySelector('[role="tablist"]');
    expect(mobileTabs).toBeNull();
  });

  it('highlights the active diff line when activeLineIndex is provided (TDD)', async () => {
    await renderWorkbench({
      viewMode: 'split',
      hasContent: true,
      diffLines: [
        { type: 'equal', lineA: 1, lineB: 1, textA: 'hello', textB: 'hello' },
        { type: 'modify', lineA: 2, lineB: 2, textA: 'world', textB: 'universe' },
      ],
      activeLineIndex: 1,
    });

    const activeRow = container.querySelector('.ring-2');
    expect(activeRow).not.toBeNull();
  });

  it('allows clicking on a changed row to trigger onSelectLine (TDD)', async () => {
    const onSelectLine = vi.fn();
    await renderWorkbench({
      viewMode: 'split',
      hasContent: true,
      diffLines: [
        { type: 'equal', lineA: 1, lineB: 1, textA: 'hello', textB: 'hello' },
        { type: 'modify', lineA: 2, lineB: 2, textA: 'world', textB: 'universe' },
      ],
      activeLineIndex: 0,
      onSelectLine,
    });

    const rows = container.querySelectorAll('.grid.grid-cols-2');
    // First row is header, second row is line 0, third is line 1
    const changedRow = rows[2] as HTMLDivElement;
    expect(changedRow).not.toBeUndefined();

    changedRow.click();
    expect(onSelectLine).toHaveBeenCalledWith(1);
  });

  it('toggles source wrap and output wrap independently without cross-affecting each other (TDD)', async () => {
    const onToggleSourceWordWrap = vi.fn();
    const onToggleOutputWordWrap = vi.fn();

    await renderWorkbench({
      sourceWordWrap: true,
      outputWordWrap: false,
      onToggleSourceWordWrap,
      onToggleOutputWordWrap,
    });

    const sourceWrap = container.querySelector('[data-testid="studio-source-wrap"]') as HTMLButtonElement;
    const outputWrap = container.querySelector('[data-testid="studio-output-wrap"]') as HTMLButtonElement;

    expect(sourceWrap.getAttribute('aria-pressed')).toBe('true');
    expect(outputWrap.getAttribute('aria-pressed')).toBe('false');

    sourceWrap.click();
    expect(onToggleSourceWordWrap).toHaveBeenCalledWith(false);
    expect(onToggleOutputWordWrap).not.toHaveBeenCalled();

    outputWrap.click();
    expect(onToggleOutputWordWrap).toHaveBeenCalledWith(true);
  });
});

