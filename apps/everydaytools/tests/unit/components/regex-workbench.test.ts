import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { RegexWorkbench } from '@/components/regex-tester/RegexWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('RegexWorkbench with StudioWorkbenchSplit (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({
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

  const createMockWorkflow = (overrides = {}) => ({
    testString: 'test@example.com contact@domain.org',
    pattern: '\\S+@\\S+',
    flags: 'g',
    replaceWith: '[MASKED]',
    resultTab: 'matches' as const,
    setResultTab: vi.fn(),
    matchDisplayMode: 'highlight' as const,
    setMatchDisplayMode: vi.fn(),
    sourceWordWrap: true,
    setSourceWordWrap: vi.fn(),
    outputWordWrap: false,
    setOutputWordWrap: vi.fn(),
    wordWrap: true,
    setWordWrap: vi.fn(),
    editorHeight: 540,
    setEditorHeight: vi.fn(),
    selectedMatchIndex: null,
    setSelectedMatchIndex: vi.fn(),
    showPresetsMenu: false,
    setShowPresetsMenu: vi.fn(),
    isDragOver: false,
    setIsDragOver: vi.fn(),
    history: [''],
    patternInputRef: { current: null },
    matches: [
      { value: 'test@example.com', index: 0, length: 16, groups: [] },
      { value: 'contact@domain.org', index: 17, length: 18, groups: [] },
    ],
    isValid: true,
    errorMsg: '',
    replacedText: '[MASKED] [MASKED]',
    highlightedChunks: [],
    hasTestContent: true,
    activeFlagsCount: 1,
    handleInputChange: vi.fn(),
    handleUndo: vi.fn(),
    handleDownloadReplacedText: vi.fn(),
    handleClearTestString: vi.fn(),
    handleFileUpload: vi.fn(),
    handleApplyPreset: vi.fn(),
    handleInsertToken: vi.fn(),
    presets: [],
    flagOptions: [],
    cheatSheet: [],
    ...overrides,
  });

  it('renders StudioWorkbenchSplit with standardized split container', async () => {
    const workflow = createMockWorkflow();
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexWorkbench, { workflow: workflow as any, isFr: true })
        )
      );
    });

    const splitRoot = container.querySelector('[data-testid="studio-workbench-split"]');
    expect(splitRoot).not.toBeNull();
  });

  it('configures mobile tabs with Texte and Résultats and match badge', async () => {
    const workflow = createMockWorkflow();
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexWorkbench, { workflow: workflow as any, isFr: true })
        )
      );
    });

    const mobileTabs = container.querySelector('[role="tablist"]');
    expect(mobileTabs).not.toBeNull();
    expect(mobileTabs?.textContent).toContain('Texte');
    expect(mobileTabs?.textContent).toContain('Résultats');
  });

  it('positions wrap in matches tab instead of header and avoids match count duplication (TDD)', async () => {
    const workflow = createMockWorkflow({
      sourceWordWrap: true,
      outputWordWrap: false,
      resultTab: 'matches',
    });

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexWorkbench, { workflow: workflow as any, isFr: true })
        )
      );
    });

    // 1. studio-output-wrap should NOT be in the pane header (prevents mobile overlap on cheatsheet)
    const headerOutputWrap = container.querySelector('[data-testid="studio-output-wrap"]');
    expect(headerOutputWrap).toBeNull();

    // 2. regex-matches-wrap should be in the matches tab and toggle output wrap
    const matchesWrap = container.querySelector('[data-testid="regex-matches-wrap"] button') as HTMLButtonElement;
    expect(matchesWrap).not.toBeNull();
    expect(matchesWrap.getAttribute('aria-pressed')).toBe('false');

    matchesWrap.click();
    expect(workflow.setOutputWordWrap).toHaveBeenCalledWith(true);

    // 3. Sub-tab in output title should not repeat match count (e.g., no "(2)")
    const subTabButtons = Array.from(container.querySelectorAll('[data-testid="studio-workbench-split"] button'));
    const matchesSubTab = subTabButtons.find((b) => b.textContent?.includes('Correspondances'));
    expect(matchesSubTab?.textContent).not.toContain('(2)');
  });

  it('does not render download button in replace tab', async () => {
    const workflow = createMockWorkflow({
      resultTab: 'replace',
      replaceWith: 'bar',
      replacedText: 'foo bar',
    });

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexWorkbench, { workflow: workflow as any, isFr: true })
        )
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const buttonTexts = buttons.map((b) => b.textContent?.trim().toLowerCase());
    expect(buttonTexts).not.toContain('télécharger');
    expect(buttonTexts).not.toContain('download');
  });

  it('does not render copy or clear buttons in source panel header', async () => {
    const workflow = createMockWorkflow({ hasTestContent: true });
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexWorkbench, { workflow: workflow as any, isFr: true })
        )
      );
    });

    const splitRoot = container.querySelector('[data-testid="studio-workbench-split"]');
    const buttons = Array.from(splitRoot?.querySelectorAll('button') || []);
    const buttonTexts = buttons.map((b) => b.textContent?.trim().toLowerCase());
    expect(buttonTexts).not.toContain('copier');
    expect(buttonTexts).not.toContain('vider');
    expect(buttonTexts).not.toContain('copy');
    expect(buttonTexts).not.toContain('clear');
  });
});
