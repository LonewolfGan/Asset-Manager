import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('StudioCodeEditor (TDD)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    if (!Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({
          length: 0,
          item: () => null,
          [Symbol.iterator]: [][Symbol.iterator],
        }) as any;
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

  it('renders editor container with codemirror DOM structure', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value="const x = 42;"
          language="javascript"
        />
      );
    });

    const cmEditor = container.querySelector('.cm-editor');
    expect(cmEditor).not.toBeNull();
    expect(container.textContent).toContain('const x = 42;');
  });

  it('renders native line numbers', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value={'line 1\nline 2\nline 3'}
          language="text"
        />
      );
    });

    const gutters = container.querySelector('.cm-gutters');
    expect(gutters).not.toBeNull();
    expect(container.textContent).toContain('1');
    expect(container.textContent).toContain('2');
    expect(container.textContent).toContain('3');
  });

  it('supports readOnly mode', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value="read only content"
          readOnly={true}
        />
      );
    });

    const content = container.querySelector('.cm-content');
    expect(content).not.toBeNull();
    expect(content?.getAttribute('contenteditable')).toBe('false');
  });

  it('supports wordWrap option without error', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value="long text line"
          wordWrap={true}
        />
      );
    });

    const cm = container.querySelector('.cm-editor');
    expect(cm).not.toBeNull();
  });

  it('renders with placeholder when value is empty', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value=""
          placeholder="Collez votre code ici..."
        />
      );
    });

    expect(container.querySelector('.cm-placeholder')?.textContent).toBe('Collez votre code ici...');
  });

  it('renders dark theme with cm-theme-dark when theme="dark"', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value="const darkVal = true;"
          theme="dark"
        />
      );
    });

    const darkWrapper = container.querySelector('.cm-theme-dark');
    expect(darkWrapper).not.toBeNull();
  });

  it('renders internal scroll container with cm-scroller', async () => {
    const longCode = Array.from({ length: 100 }, (_, i) => `// Line ${i + 1}`).join('\n');
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value={longCode}
          language="javascript"
        />
      );
    });

    const scroller = container.querySelector('.cm-scroller');
    expect(scroller).not.toBeNull();
  });

  it('highlights the error line number in gutter with cm-error-gutter-marker when errorLine is passed', async () => {
    await act(async () => {
      root.render(
        <StudioCodeEditor
          value={'line 1\nline 2\nline 3'}
          language="text"
          errorLine={2}
        />
      );
    });

    const errorMarker = container.querySelector('.cm-error-gutter-marker');
    expect(errorMarker).not.toBeNull();
    expect(errorMarker?.textContent).toBe('2');
  });
});
