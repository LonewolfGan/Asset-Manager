import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('StudioWorkbenchSplit', () => {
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

  it('renders a unified rounded-2xl shell with divide-x and 40px headers', async () => {
    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          sourceTitle: 'Texte Source',
          sourceMetrics: '(150 mots · 1.2 Ko)',
          outputTitle: 'Texte Épuré',
          outputMetrics: '(142 mots)',
          sourceContent: React.createElement('div', { 'data-testid': 'source-body' }, 'source text'),
          outputContent: React.createElement('div', { 'data-testid': 'output-body' }, 'output text'),
        })
      );
    });

    const rootElement = container.firstElementChild as HTMLElement;
    expect(rootElement).toBeTruthy();
    expect(rootElement.className).toContain('rounded-2xl');

    const gridElement = rootElement.querySelector('.grid') as HTMLElement;
    expect(gridElement).toBeTruthy();
    expect(gridElement.className).toContain('divide-x');

    expect(container.textContent).toContain('Texte Source');
    expect(container.textContent).toContain('(150 mots · 1.2 Ko)');
    expect(container.textContent).toContain('Texte Épuré');
    expect(container.textContent).toContain('(142 mots)');

    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    const outputHeader = container.querySelector('[data-testid="studio-output-header"]');
    expect(sourceHeader?.className).toContain('h-10');
    expect(outputHeader?.className).toContain('h-10');
  });

  it('renders sourceUpload trigger and sourceActiveFile badge seamlessly', async () => {
    const handleFileSelect = vi.fn();
    const handleRemoveFile = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          sourceTitle: 'Entrée',
          sourceUpload: {
            onFileSelect: handleFileSelect,
            label: 'Importer',
            accept: '.txt,.md',
          },
          sourceActiveFile: {
            name: 'mon-document.txt',
            size: 2048,
            onRemove: handleRemoveFile,
          },
          sourceContent: React.createElement('div', null, 'content'),
          outputContent: React.createElement('div', null, 'result'),
        })
      );
    });

    expect(container.textContent).toContain('Importer');
    expect(container.textContent).toContain('mon-document.txt');
    expect(container.textContent).toContain('2 Ko');

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    expect(fileInput.accept).toBe('.txt,.md');
  });

  it('renders monochrome drag overlay on dragOver without rogue orange accents', async () => {
    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          isDragOver: true,
          dragMessage: 'Déposez votre document ici',
          sourceContent: React.createElement('div', null, 'source'),
          outputContent: React.createElement('div', null, 'output'),
        })
      );
    });

    const overlay = container.querySelector('[data-testid="studio-drag-overlay"]');
    expect(overlay).toBeTruthy();
    expect(overlay?.textContent).toContain('Déposez votre document ici');

    // Strict Anti-Slop: zero orange accent classes in overlay
    expect(overlay?.innerHTML).not.toContain('FF6B35');
    expect(overlay?.innerHTML).not.toContain('text-[var(--accent');
  });

  it('calls onDragLeave on drop to clear drag overlay state', async () => {
    const handleDragLeave = vi.fn();
    const handleDropFile = vi.fn();
    const mockFile = new File(['dummy'], 'sample.txt', { type: 'text/plain' });

    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          isDragOver: true,
          onDragLeave: handleDragLeave,
          onDropFile: handleDropFile,
          sourceContent: React.createElement('div', null, 'source'),
          outputContent: React.createElement('div', null, 'output'),
        })
      );
    });

    const rootElement = container.firstElementChild as HTMLDivElement;
    expect(rootElement).toBeTruthy();

    await act(async () => {
      const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as any;
      dropEvent.dataTransfer = { files: [mockFile] };
      rootElement.dispatchEvent(dropEvent);
    });

    expect(handleDragLeave).toHaveBeenCalledTimes(1);
    expect(handleDropFile).toHaveBeenCalledWith(mockFile);
  });

  it('applies standard 540px height to grid container in StudioWorkbenchSplit', async () => {
    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          sourceContent: React.createElement('div', null, 'source'),
          outputContent: React.createElement('div', null, 'output'),
        })
      );
    });

    const gridElement = container.querySelector('.grid') as HTMLElement;
    expect(gridElement).toBeTruthy();
    expect(gridElement.style.height).toBe('540px');

    const resizeHandle = container.querySelector('[data-testid="studio-resize-handle"]');
    expect(resizeHandle).toBeNull();
  });

  it('strictly preserves right pane slot order: outputActions -> outputWrap -> outputCopy -> outputDownload', async () => {
    const onWrap = vi.fn();
    const onCopy = vi.fn();
    const onDownload = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          outputTitle: 'Sortie',
          outputActions: React.createElement('button', { 'data-testid': 'custom-toggle' }, 'Toggle Mode'),
          outputWrap: {
            wrapped: false,
            onToggle: onWrap,
          },
          outputCopy: {
            text: 'Result text',
            onCopy,
          },
          outputDownload: {
            onDownload,
            label: 'Download',
          },
          sourceContent: React.createElement('div', null, 'source'),
          outputContent: React.createElement('div', null, 'output'),
        })
      );
    });

    const outputHeader = container.querySelector('[data-testid="studio-output-header"]') as HTMLElement;
    expect(outputHeader).toBeTruthy();

    const customToggle = outputHeader.querySelector('[data-testid="custom-toggle"]');
    const outputWrap = outputHeader.querySelector('[data-testid="studio-output-wrap"]');
    const outputCopy = outputHeader.querySelector('[data-testid="studio-output-copy"]');
    const outputDownload = outputHeader.querySelector('[data-testid="studio-output-download"]');

    expect(customToggle).toBeTruthy();
    expect(outputWrap).toBeTruthy();
    expect(outputCopy).toBeTruthy();
    expect(outputDownload).toBeTruthy();

    // Verify DOM order
    expect(customToggle!.compareDocumentPosition(outputWrap!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(outputWrap!.compareDocumentPosition(outputCopy!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(outputCopy!.compareDocumentPosition(outputDownload!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hides verbose metrics on mobile (< sm:) to prevent header overlap collision', async () => {
    await act(async () => {
      root.render(
        React.createElement(StudioWorkbenchSplit, {
          sourceTitle: 'Entrée JSON',
          sourceMetrics: '5 lignes · 58 octets',
          outputTitle: 'Sortie JSON',
          outputMetrics: '5 lignes · 58 octets',
          sourceContent: React.createElement('div', null, 'source'),
          outputContent: React.createElement('div', null, 'output'),
        })
      );
    });

    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]') as HTMLElement;
    const outputHeader = container.querySelector('[data-testid="studio-output-header"]') as HTMLElement;

    const sourceMetricSpan = sourceHeader.querySelector('span.text-\\[11px\\]');
    const outputMetricSpan = outputHeader.querySelector('span.text-\\[11px\\]');

    expect(sourceMetricSpan?.className).toContain('hidden');
    expect(sourceMetricSpan?.className).toContain('sm:inline');
    expect(outputMetricSpan?.className).toContain('hidden');
    expect(outputMetricSpan?.className).toContain('sm:inline');
  });
});
