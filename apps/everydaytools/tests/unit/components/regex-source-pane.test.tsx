import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RegexSourcePane } from '@/components/regex-tester/RegexSourcePane';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('RegexSourcePane CodeMirror 6 Modernization (TDD RED Phase)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({
          item: () => null,
          length: 0,
          [Symbol.iterator]: function* () {},
        } as any);
    }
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

  const defaultProps = {
    testString: 'Hello world 123',
    onInputChange: vi.fn(),
    editorHeight: 540,
    wordWrap: true,
    onToggleWordWrap: vi.fn(),
    hasTestContent: true,
    historyLength: 1,
    onUndo: vi.fn(),
    onClear: vi.fn(),
    onFileUpload: vi.fn(),
    presets: [{ name: 'Email', pattern: '\\S+@\\S+\\.\\S+', flags: 'g', testString: 'test@example.com' }],
    onApplyPreset: vi.fn(),
    isFr: true,
  };

  it('renders StudioCodeEditor with zero raw textareas (TDD RED Phase)', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexSourcePane, defaultProps)
        )
      );
    });

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBeGreaterThanOrEqual(1);
  });

  it('renders line and character counts with proper pluralization', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexSourcePane, {
            ...defaultProps,
            testString: 'line 1\nline 2',
          })
        )
      );
    });

    expect(container.textContent).toContain('2 lignes');
    expect(container.textContent).toContain('13 caractères');
  });

  it('renders singular line and character counts for English locale', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(RegexSourcePane, {
            ...defaultProps,
            isFr: false,
            testString: 'a',
          })
        )
      );
    });

    expect(container.textContent).toContain('1 line');
    expect(container.textContent).toContain('1 char');
  });
});
