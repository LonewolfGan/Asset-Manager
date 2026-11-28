import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { WordCounterCommandBar } from '@/components/word-counter/WordCounterCommandBar';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WordCounterCommandBar with CaseTransformButtonGroup (TDD RED Phase)', () => {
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

  it('renders CaseTransformButtonGroup and calls onTransformCase when clicked', async () => {
    const handleTransformCase = vi.fn();
    const fileInputRef = { current: null };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(WordCounterCommandBar, {
            loadedFile: null,
            text: 'Hello World Antigravity',
            undoStackLength: 1,
            redoStackLength: 0,
            fileInputRef,
            isFr: true,
            onFileUpload: vi.fn(),
            onDetachFile: vi.fn(),
            onTransformCase: handleTransformCase,
            onUndo: vi.fn(),
            onRedo: vi.fn(),
            onClear: vi.fn(),
            onCopyText: vi.fn(),
            onDownloadTxt: vi.fn(),
            onCopyReport: vi.fn(),
            onExportJson: vi.fn(),
          })
        )
      );
    });

    // Find and click the Case popover trigger
    const caseTrigger = container.querySelector('[data-testid="case-transform-trigger"]') as HTMLButtonElement;
    expect(caseTrigger).not.toBeNull();

    await act(async () => {
      caseTrigger.click();
    });

    // Delimiter / Case button with data-case="upper" should exist in body
    const upperBtn = document.body.querySelector('button[data-case="upper"]') as HTMLButtonElement;
    expect(upperBtn).not.toBeNull();

    await act(async () => {
      upperBtn.click();
    });

    expect(handleTransformCase).toHaveBeenCalledWith('upper');

    // Anti-slop verification
    expect(container.innerHTML).not.toContain('#FF6B35');
    expect(container.innerHTML).not.toContain('#e85a26');
    expect(container.innerHTML).not.toContain('transition-all');

    // Strict accident-prevention anti-slop: zero destructive clear button in command bar
    expect(container.textContent).not.toContain('Vider');
    expect(container.textContent).not.toContain('Clear');
  });

  it('renders pure Télécharger button without useless copy-input buttons and has ZERO undo/redo buttons', async () => {
    const handleDownloadTxt = vi.fn();
    const fileInputRef = { current: null };

    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(WordCounterCommandBar, {
            loadedFile: null,
            text: 'Hello world sample text',
            fileInputRef,
            isFr: true,
            onFileUpload: vi.fn(),
            onDetachFile: vi.fn(),
            onTransformCase: vi.fn(),
            onClear: vi.fn(),
            onDownloadTxt: handleDownloadTxt,
            onCopyReport: vi.fn(),
            onExportJson: vi.fn(),
          } as any)
        )
      );
    });

    // Zero Undo / Redo in command bar
    expect(container.textContent).not.toContain('Annuler');
    expect(container.textContent).not.toContain('Undo');
    expect(container.textContent).not.toContain('Rétablir');
    expect(container.textContent).not.toContain('Redo');

    // Zero useless "Copier tout" or "Copier" in command bar (no redundant input text copy)
    expect(container.textContent).not.toContain('Copier tout');
    expect(container.textContent).not.toContain('Copy all');

    // Download button
    const downloadTrigger = container.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
    expect(downloadTrigger).toBeTruthy();
    expect(downloadTrigger.textContent).toContain('Télécharger');
    expect(downloadTrigger.textContent).not.toContain('Exporter');
    expect(downloadTrigger.textContent).not.toContain('.txt');
    expect(downloadTrigger.textContent).not.toContain('.json');
    expect(downloadTrigger.className).toContain('bg-[var(--accent)]');
    expect(downloadTrigger.className).toContain('text-white');
  });
});
