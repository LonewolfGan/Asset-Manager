import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { JsonFormatterWorkbench } from '@/components/json-formatter/JsonFormatterWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JsonFormatterWorkbench Quick-Fix Integration (TDD)', () => {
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
      highlightedOutput: '<span>code</span>',
      treeSearch: '',
      onTreeSearchChange: vi.fn(),
      treeExpandAll: true,
      onToggleTreeExpandAll: vi.fn(),
      isDragging: false,
      onDragOver: vi.fn(),
      onDragLeave: vi.fn(),
      onDrop: vi.fn(),
      isFr: true,
      onAutoRepair: vi.fn(),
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

  it('does not render error indicator or quick-repair button when JSON is valid', async () => {
    await renderWorkbench({
      parseResult: { ok: true, data: { ok: true }, empty: false, error: null },
    });

    const repairBtn = container.querySelector('[data-testid="json-quick-repair-btn"]');
    expect(repairBtn).toBeNull();
  });

  it('renders quick-repair button in source header when canAutoRepair is true, and keeps header free of line number clutter', async () => {
    const onAutoRepair = vi.fn();
    await renderWorkbench({
      rawInput: '{"unclosed": [1, 2',
      parseResult: {
        ok: false,
        data: null,
        empty: false,
        error: { message: 'Unexpected end of JSON', line: 1, column: 18 },
      },
      canAutoRepair: true,
      onAutoRepair,
    });

    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    expect(sourceHeader).not.toBeNull();
    // Line number is in CodeMirror gutter, NOT in header
    expect(sourceHeader?.textContent).not.toContain('Ligne 1');

    const repairBtn = container.querySelector('[data-testid="json-quick-repair-btn"]');
    expect(repairBtn).not.toBeNull();
    expect(repairBtn?.textContent).toContain('Réparer');

    await act(async () => {
      (repairBtn as HTMLButtonElement).click();
    });

    expect(onAutoRepair).toHaveBeenCalledTimes(1);
  });

  it('does not render quick-repair button when canAutoRepair is false', async () => {
    const onAutoRepair = vi.fn();
    await renderWorkbench({
      rawInput: ':::;;;???',
      parseResult: {
        ok: false,
        data: null,
        empty: false,
        error: { message: 'Unexpected token', line: 1, column: 1 },
      },
      canAutoRepair: false,
      onAutoRepair,
    });

    const repairBtn = container.querySelector('[data-testid="json-quick-repair-btn"]');
    expect(repairBtn).toBeNull();
  });
});
