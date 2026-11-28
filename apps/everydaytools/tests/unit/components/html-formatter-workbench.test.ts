import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { HtmlFormatterWorkbench } from '@/components/html-formatter/HtmlFormatterWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { calculateHtmlMetrics } from '@/lib/html-formatter-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlFormatterWorkbench with StudioWorkbenchSplit', () => {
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

  const dummyMetrics = calculateHtmlMetrics('<div>test</div>', '<div>\n  test\n</div>');
  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  const renderWorkbench = async (props: Partial<Parameters<typeof HtmlFormatterWorkbench>[0]> = {}) => {
    const defaultProps = {
      input: '<div>test</div>',
      hasContent: true,
      wordWrap: true,
      isDragOver: false,
      mode: 'format' as const,
      output: '<div>\n  test\n</div>',
      metrics: dummyMetrics,
      onInputChange: vi.fn(),
      onFileUpload: vi.fn(),
      setIsDragOver: vi.fn(),
      onOpenPreview: vi.fn(),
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
            React.createElement(HtmlFormatterWorkbench, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders source and result panes inside canonical StudioWorkbenchSplit', async () => {
    await renderWorkbench();

    // Verify canonical StudioWorkbenchSplit
    const splitRoot = container.querySelector('[data-testid="studio-workbench-split"]');
    expect(splitRoot).not.toBeNull();

    // Verify source header has standard title, metrics, upload trigger, and wrap button
    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    expect(sourceHeader).not.toBeNull();
    expect(sourceHeader?.textContent).toContain('Source HTML');
    expect(sourceHeader?.querySelector('input[type="file"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="studio-source-wrap"]')).not.toBeNull();

    // Verify output header has standard title, metrics, and wrap button
    const outputHeader = container.querySelector('[data-testid="studio-output-header"]');
    expect(outputHeader).not.toBeNull();
    expect(outputHeader?.textContent).toContain('HTML Formaté');
    expect(container.querySelector('[data-testid="studio-output-wrap"]')).not.toBeNull();

    // Verify zero duplicate manual headers inside panels
    const allHeaders = container.querySelectorAll('.h-10.px-4.border-b');
    expect(allHeaders.length).toBe(2);
  });

  it('renders drag overlay and file drop handler', async () => {
    await renderWorkbench({ isDragOver: true });

    const dragOverlay = container.querySelector('[data-testid="code-drag-overlay"]');
    expect(dragOverlay).not.toBeNull();
    expect(dragOverlay?.textContent).toContain('Déposez votre fichier .html pour le formater');
  });

  it('renders studio code editors on both panels', async () => {
    await renderWorkbench();

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBe(2);
  });

  it('does not render dev sample buttons when input is empty', async () => {
    const onInputChange = vi.fn();
    await renderWorkbench({ input: '', hasContent: false, onInputChange });

    expect(container.textContent).not.toContain('Exemples');
    const sampleBtn = container.querySelector('button[data-sample="landingHero"]');
    expect(sampleBtn).toBeNull();
  });

  it('passes errorLine to studio editor and omits anomaly warning badge from header', async () => {
    await renderWorkbench({
      input: '<div><p>broken</div>',
      issues: [{ type: 'unclosed-tag', message: 'Balise <p> non fermée', tag: 'p', line: 1 }],
    });

    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    expect(sourceHeader?.textContent).not.toContain('anomalie');
    const editor = container.querySelector('[data-testid="studio-code-editor"]');
    expect(editor?.getAttribute('data-error-line')).toBe('1');
  });

  it('does not duplicate preview or copy buttons in workbench output header (only wrap is present)', async () => {
    await renderWorkbench();

    const outputHeader = container.querySelector('[data-testid="studio-output-header"]');
    expect(outputHeader).not.toBeNull();

    // No duplicate preview trigger in header
    const previewTrigger = outputHeader?.querySelector('[data-testid="workbench-preview-trigger"]');
    expect(previewTrigger).toBeNull();

    // No duplicate copy button in header
    const copyButton = outputHeader?.querySelector('[data-testid="studio-output-copy"]');
    expect(copyButton).toBeNull();

    // Only wrap button is present
    expect(container.querySelector('[data-testid="studio-output-wrap"]')).not.toBeNull();
  });
});

