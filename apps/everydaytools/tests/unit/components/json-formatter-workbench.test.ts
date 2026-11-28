import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { JsonFormatterWorkbench } from '@/components/json-formatter/JsonFormatterWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JsonFormatterWorkbench with StudioWorkbenchSplit', () => {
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

  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  const renderWorkbench = async (props: Partial<Parameters<typeof JsonFormatterWorkbench>[0]> = {}) => {
    const defaultProps = {
      rawInput: '{"key": "value"}',
      onRawInputChange: vi.fn(),
      wordWrap: true,
      onToggleWordWrap: vi.fn(),
      rawBytes: 16,
      outBytes: 18,
      compressionRatio: 0,
      parseResult: {
        ok: true,
        data: { key: 'value' },
        empty: false,
        error: null,
      },
      viewTab: 'code' as const,
      yamlMode: false,
      isMinified: false,
      outputCode: '{\n  "key": "value"\n}',
      treeSearch: '',
      onTreeSearchChange: vi.fn(),
      treeExpandAll: true,
      onToggleTreeExpandAll: vi.fn(),
      isDragging: false,
      onDragOver: vi.fn(),
      onDragLeave: vi.fn(),
      onDrop: vi.fn(),
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonFormatterWorkbench, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders source and output panels inside canonical StudioWorkbenchSplit', async () => {
    await renderWorkbench();

    // Verify canonical StudioWorkbenchSplit shell
    const splitRoot = container.querySelector('[data-testid="studio-workbench-split"]');
    expect(splitRoot).not.toBeNull();

    // Verify source header has standard title, metrics, upload trigger, and wrap button
    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    expect(sourceHeader).not.toBeNull();
    expect(sourceHeader?.textContent).toContain('Entrée');
    expect(sourceHeader?.querySelector('input[type="file"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="studio-source-wrap"]')).not.toBeNull();

    // Verify output header has standard title, metrics, and wrap button
    const outputHeader = container.querySelector('[data-testid="studio-output-header"]');
    expect(outputHeader).not.toBeNull();
    expect(outputHeader?.textContent).toContain('Formaté');
    expect(container.querySelector('[data-testid="studio-output-wrap"]')).not.toBeNull();

    // Verify zero duplicate manual headers inside panels
    const allHeaders = container.querySelectorAll('.h-10.px-4.border-b');
    expect(allHeaders.length).toBe(2); // strictly 2 headers: source header + output header

    // Verify StudioCodeEditor (CodeMirror) is rendered in source and output panels
    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(2);
  });

  it('renders drag overlay with StudioWorkbenchSplit', async () => {
    await renderWorkbench({ isDragging: true });

    const dragOverlay =
      container.querySelector('[data-testid="studio-drag-overlay"]') ||
      container.querySelector('[data-testid="code-drag-overlay"]');
    expect(dragOverlay).not.toBeNull();
    expect(dragOverlay?.textContent).toContain('Déposez votre fichier .json ici');
  });

  it('does not render wrap button or dev sample buttons when input is empty', async () => {
    const onRawInputChange = vi.fn();
    await renderWorkbench({ rawInput: '', onRawInputChange });

    expect(container.querySelector('[data-testid="studio-source-wrap"]')).toBeNull();
    expect(container.textContent).not.toContain('Exemples');
    const sampleBtn = container.querySelector('button[data-sample="userProfile"]');
    expect(sampleBtn).toBeNull();
  });

  it('does not contain dead references to top alert banner or desktop-centric left panel when syntax is invalid', async () => {
    await renderWorkbench({
      rawInput: '{ broken json',
      parseResult: {
        ok: false,
        data: null,
        empty: false,
        error: { message: 'Unexpected token' },
      },
    });

    expect(container.textContent).not.toContain("Consultez l'alerte supérieure");
    expect(container.textContent).not.toContain('Check the alert above');
    expect(container.textContent).not.toContain("dans l'éditeur de gauche");
    expect(container.textContent).not.toContain('in the left editor');
    expect(container.textContent).toContain("dans l'éditeur source");
  });
});
