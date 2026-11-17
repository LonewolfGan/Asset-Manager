import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import { JsonToCsvOptions } from '@/components/json-to-csv/JsonToCsvOptions';

describe('JsonToCsvOptions component (TDD Verification)', () => {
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

  it('renders all options: delimiter, encoding, flattenNested, excelBom and preview', async () => {
    const onDelimiterChange = vi.fn();
    const onEncodingChange = vi.fn();
    const onFlattenNestedChange = vi.fn();
    const onExcelBomChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(JsonToCsvOptions, {
              delimiter: ',',
              onDelimiterChange,
              encoding: 'utf-8',
              onEncodingChange,
              flattenNested: true,
              onFlattenNestedChange,
              excelBom: true,
              onExcelBomChange,
              previewData: {
                headers: ['id', 'user.name'],
                rows: [['1', 'Alice']],
              },
              isFr: true,
            })
          )
        )
      );
    });

    // Delimiter radio check
    const commaBtn = container.querySelector('button[data-delimiter=","]');
    expect(commaBtn).not.toBeNull();

    // Encoding selector check
    const encodingSelect = container.querySelector('select');
    expect(encodingSelect).not.toBeNull();

    // Flatten nested switch check
    const switches = Array.from(container.querySelectorAll('button[role="switch"]'));
    expect(switches.length).toBe(2);

    const flattenSwitch = switches[0];
    expect(flattenSwitch.getAttribute('aria-checked')).toBe('true');
    act(() => {
      (flattenSwitch as HTMLButtonElement).click();
    });
    expect(onFlattenNestedChange).toHaveBeenCalledWith(false);

    // Excel BOM switch check
    const bomSwitch = switches[1];
    expect(bomSwitch.getAttribute('aria-checked')).toBe('true');
    act(() => {
      (bomSwitch as HTMLButtonElement).click();
    });
    expect(onExcelBomChange).toHaveBeenCalledWith(false);

    // Preview table check
    const previewCounter = container.querySelector('[data-testid="data-preview-counter"]');
    expect(previewCounter).not.toBeNull();
  });
});
