import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import { CsvToJsonOptions } from '@/components/csv-to-json/CsvToJsonOptions';

describe('CsvToJsonOptions component (TDD Verification)', () => {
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

  it('renders all options: delimiter, encoding, format, indentation and dynamic typing', async () => {
    const onDelimiterChange = vi.fn();
    const onEncodingChange = vi.fn();
    const onOutputFormatChange = vi.fn();
    const onIndentationChange = vi.fn();
    const onDynamicTypingChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(CsvToJsonOptions, {
              delimiter: ',',
              onDelimiterChange,
              encoding: 'utf-8',
              onEncodingChange,
              outputFormat: 'array-of-objects',
              onOutputFormatChange,
              indentation: 2,
              onIndentationChange,
              dynamicTyping: true,
              onDynamicTypingChange,
              previewData: {
                headers: ['id', 'name'],
                rows: [['1', 'Alice']],
              },
              isFr: true,
            })
          )
        )
      );
    });

    // Delimiter check
    const delimiterBtn = container.querySelector('button[data-delimiter=","]');
    expect(delimiterBtn).not.toBeNull();

    // Encoding check
    const encodingSelect = container.querySelector('select');
    expect(encodingSelect).not.toBeNull();

    // Format buttons check (array-of-objects vs 2d-array)
    const buttons = Array.from(container.querySelectorAll('button'));
    const formatBtn = buttons.find((b) => b.textContent?.includes('Tableau d’objets'));
    expect(formatBtn).toBeDefined();

    // Indentation button check
    const indentBtn = buttons.find((b) => b.textContent?.includes('4 espaces'));
    expect(indentBtn).toBeDefined();
    if (indentBtn) {
      act(() => {
        indentBtn.click();
      });
      expect(onIndentationChange).toHaveBeenCalledWith(4);
    }

    // Dynamic typing switch check
    const dynamicTypingSwitch = container.querySelector('button[role="switch"]');
    expect(dynamicTypingSwitch).not.toBeNull();
    expect(dynamicTypingSwitch?.getAttribute('aria-checked')).toBe('true');
    if (dynamicTypingSwitch) {
      act(() => {
        dynamicTypingSwitch.click();
      });
      expect(onDynamicTypingChange).toHaveBeenCalledWith(false);
    }

    // Preview table check
    const previewCounter = container.querySelector('[data-testid="data-preview-counter"]');
    expect(previewCounter).not.toBeNull();
  });
});
