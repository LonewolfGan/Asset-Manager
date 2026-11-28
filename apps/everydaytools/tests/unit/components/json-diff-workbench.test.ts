import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { JsonDiffInputWorkbench } from '@/components/json-diff/JsonDiffInputWorkbench';
import { JsonDiffResultsWorkbench } from '@/components/json-diff/JsonDiffResultsWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JsonDiff Workbench Components (TDD)', () => {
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

  it('JsonDiffInputWorkbench does not render dev sample button when both inputs are empty', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffInputWorkbench, {
              inputLeft: '',
              onInputLeftChange: vi.fn(),
              inputRight: '',
              onInputRightChange: vi.fn(),
              editorHeight: 340,
              onFileUploadA: vi.fn(),
              onFileUploadB: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    const sampleBtn = container.querySelector('button[data-sample="load-default"]');
    expect(sampleBtn).toBeNull();
  });

  it('JsonDiffResultsWorkbench renders identical banner when isIdentical is true', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffResultsWorkbench, {
              viewMode: 'split',
              metrics: { added: 0, removed: 0, modified: 0, total: 0, isIdentical: true },
              deltas: [],
              alignedLines: [],
              unifiedLines: [],
              wordWrap: true,
              onToggleWordWrap: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    expect(container.textContent).toContain('Objets JSON 100% Identiques');
  });

  it('JsonDiffResultsWorkbench renders deltas metrics when diff exists', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffResultsWorkbench, {
              viewMode: 'split',
              metrics: { added: 2, removed: 1, modified: 3, total: 6, isIdentical: false },
              deltas: [{ path: 'test', type: 'add', newValue: 123 }],
              alignedLines: [],
              unifiedLines: [],
              wordWrap: true,
              onToggleWordWrap: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    expect(container.textContent).toContain('+2 ajouts');
    expect(container.textContent).toContain('-1 suppression');
    expect(container.textContent).toContain('~3 modifications');
  });

  it('JsonDiffResultsWorkbench renders split view rows in synchronised grid columns', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffResultsWorkbench, {
              viewMode: 'split',
              metrics: { added: 1, removed: 0, modified: 0, total: 1, isIdentical: false },
              deltas: [{ path: 'foo', type: 'add', newValue: 'bar' }],
              alignedLines: [
                {
                  lineNumLeft: 1,
                  lineNumRight: 1,
                  textLeft: '{"a": 1}',
                  textRight: '{"a": 1, "foo": "bar"}',
                  typeLeft: 'same',
                  typeRight: 'modify',
                },
              ],
              unifiedLines: [],
              wordWrap: true,
              onToggleWordWrap: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    const gridRows = container.querySelectorAll('.grid-cols-1');
    expect(gridRows.length).toBeGreaterThan(0);
    expect(container.textContent).toContain('{"a": 1}');
    expect(container.textContent).toContain('"foo": "bar"');
  });

  it('JsonDiffInputWorkbench renders StudioCodeEditor and inline repair buttons when canRepair is true', async () => {
    const onAutoRepairLeft = vi.fn();
    const onAutoRepairRight = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffInputWorkbench, {
              inputLeft: '{"a": 1,}',
              onInputLeftChange: vi.fn(),
              inputRight: '{"b": 2,}',
              onInputRightChange: vi.fn(),
              errorLineLeft: 1,
              errorLineRight: 1,
              canRepairLeft: true,
              canRepairRight: true,
              onAutoRepairLeft,
              onAutoRepairRight,
              onFileUploadA: vi.fn(),
              onFileUploadB: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    // Zero raw textareas: replaced with StudioCodeEditor
    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    // Repair buttons rendered in both panels
    const repairLeftBtn = container.querySelector(
      'button[data-testid="json-diff-repair-left-btn"]'
    ) as HTMLButtonElement | null;
    const repairRightBtn = container.querySelector(
      'button[data-testid="json-diff-repair-right-btn"]'
    ) as HTMLButtonElement | null;

    expect(repairLeftBtn).not.toBeNull();
    expect(repairRightBtn).not.toBeNull();

    await act(async () => {
      repairLeftBtn?.click();
    });
    expect(onAutoRepairLeft).toHaveBeenCalledTimes(1);

    await act(async () => {
      repairRightBtn?.click();
    });
    expect(onAutoRepairRight).toHaveBeenCalledTimes(1);
  });

  it('JsonDiffInputWorkbench hides repair buttons when canRepair is false', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffInputWorkbench, {
              inputLeft: '{"a": 1}',
              onInputLeftChange: vi.fn(),
              inputRight: '{"b": 2}',
              onInputRightChange: vi.fn(),
              canRepairLeft: false,
              canRepairRight: false,
              onFileUploadA: vi.fn(),
              onFileUploadB: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    const repairLeftBtn = container.querySelector('button[data-testid="json-diff-repair-left-btn"]');
    const repairRightBtn = container.querySelector('button[data-testid="json-diff-repair-right-btn"]');

    expect(repairLeftBtn).toBeNull();
    expect(repairRightBtn).toBeNull();
  });

  it('JsonDiffInputWorkbench renders StudioWrapButton in both input pane headers', async () => {
    const onToggleWordWrapLeft = vi.fn();
    const onToggleWordWrapRight = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffInputWorkbench, {
              inputLeft: '{"a": 1}',
              onInputLeftChange: vi.fn(),
              inputRight: '{"b": 2}',
              onInputRightChange: vi.fn(),
              wordWrapLeft: true,
              onToggleWordWrapLeft,
              wordWrapRight: false,
              onToggleWordWrapRight,
              onFileUploadA: vi.fn(),
              onFileUploadB: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    const wrapLeftBtn = container.querySelector('[data-testid="studio-source-wrap"]');
    const wrapRightBtn = container.querySelector('[data-testid="studio-output-wrap"]');

    expect(wrapLeftBtn).not.toBeNull();
    expect(wrapRightBtn).not.toBeNull();
  });

  it('JsonDiffResultsWorkbench does not render wrap button in comparison result header', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonDiffResultsWorkbench, {
              viewMode: 'split',
              metrics: { added: 0, removed: 0, modified: 0, total: 0, isIdentical: true },
              deltas: [],
              alignedLines: [],
              unifiedLines: [],
              isFr: true,
            })
          )
        )
      );
    });

    const wrapBtn = container.querySelector('[data-testid="studio-wrap"]') || container.querySelector('button[title*="ligne"]');
    expect(wrapBtn).toBeNull();
  });
});
