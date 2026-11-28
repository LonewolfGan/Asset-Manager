import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { JsFormatterWorkbench } from '@/components/js-formatter/JsFormatterWorkbench';
import { computeJsMetrics } from '@/lib/js-formatter-logic';

describe('js-formatter components', () => {
  const dummyMetrics = computeJsMetrics('const x = 1;', 'const x = 1;');
  const dummyLocaleValue = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('renders workbench with canonical StudioWorkbenchSplit without duplicate copy in output header', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocaleValue },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JsFormatterWorkbench, {
            input: 'const x = 1;',
            onInputChange: () => {},
            mode: 'format',
            setMode: () => {},
            language: 'javascript',
            setLanguage: () => {},
            indent: 2,
            setIndent: () => {},
            semicolons: true,
            setSemicolons: () => {},
            quotes: 'preserve',
            setQuotes: () => {},
            stripComments: false,
            setStripComments: () => {},
            wordWrap: true,
            setWordWrap: () => {},
            outputView: 'code',
            setOutputView: () => {},
            executionLogs: [],
            setExecutionLogs: () => {},
            executionTime: null,
            setExecutionTime: () => {},
            editorHeight: 460,
            isDragOver: false,
            setIsDragOver: () => {},
            output: 'const x = 1;',
            metrics: dummyMetrics,
            hasContent: true,
            onRunCode: () => {},
            onDownload: () => {},
            onClear: () => {},
            onFileUpload: () => {},
          })
        )
      )
    );

    // Verify canonical StudioWorkbenchSplit
    expect(html).toContain('data-testid="studio-workbench-split"');
    expect(html).toContain('data-testid="studio-source-wrap"');
    expect(html).toContain('data-testid="studio-source-header"');
    expect(html).toContain('data-testid="studio-output-header"');
    expect(html).toContain('Formater');
    expect(html).toContain('Minifier');

    // Duplicate copy button removed from header (belongs strictly in toolbar action dock)
    expect(html).not.toContain('data-testid="studio-output-copy"');
  });

  it('renders drag overlay with StudioWorkbenchSplit', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocaleValue },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JsFormatterWorkbench, {
            input: 'const x = 1;',
            onInputChange: () => {},
            mode: 'format',
            setMode: () => {},
            language: 'javascript',
            setLanguage: () => {},
            indent: 2,
            setIndent: () => {},
            semicolons: true,
            setSemicolons: () => {},
            quotes: 'preserve',
            setQuotes: () => {},
            stripComments: false,
            setStripComments: () => {},
            wordWrap: true,
            setWordWrap: () => {},
            outputView: 'code',
            setOutputView: () => {},
            executionLogs: [],
            setExecutionLogs: () => {},
            executionTime: null,
            setExecutionTime: () => {},
            editorHeight: 460,
            isDragOver: true,
            setIsDragOver: () => {},
            output: 'const x = 1;',
            metrics: dummyMetrics,
            hasContent: true,
            onRunCode: () => {},
            onDownload: () => {},
            onClear: () => {},
            onFileUpload: () => {},
          })
        )
      )
    );

    expect(html).toContain('data-testid="code-drag-overlay"');
  });

  it('does not render dev sample buttons when empty', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocaleValue },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JsFormatterWorkbench, {
            input: '',
            onInputChange: () => {},
            mode: 'format',
            setMode: () => {},
            language: 'javascript',
            setLanguage: () => {},
            indent: 2,
            setIndent: () => {},
            semicolons: true,
            setSemicolons: () => {},
            quotes: 'preserve',
            setQuotes: () => {},
            stripComments: false,
            setStripComments: () => {},
            wordWrap: true,
            setWordWrap: () => {},
            outputView: 'code',
            setOutputView: () => {},
            executionLogs: [],
            setExecutionLogs: () => {},
            executionTime: null,
            setExecutionTime: () => {},
            editorHeight: 460,
            isDragOver: false,
            setIsDragOver: () => {},
            output: '',
            metrics: dummyMetrics,
            hasContent: false,
            onRunCode: () => {},
            onDownload: () => {},
            onClear: () => {},
            onFileUpload: () => {},
          })
        )
      )
    );

    expect(html).not.toContain('Exemples :');
    expect(html).not.toContain('Fetch Asynchrone');
    expect(html).not.toContain('Traitement Données');
    expect(html).not.toContain('Utilitaire Debounce');
  });

  it('passes errorLine to studio editor and omits anomaly warning badge from header', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocaleValue },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JsFormatterWorkbench, {
            input: 'function broken() {',
            onInputChange: () => {},
            mode: 'format',
            setMode: () => {},
            language: 'javascript',
            setLanguage: () => {},
            indent: 2,
            setIndent: () => {},
            semicolons: true,
            setSemicolons: () => {},
            quotes: 'preserve',
            setQuotes: () => {},
            stripComments: false,
            setStripComments: () => {},
            wordWrap: true,
            setWordWrap: () => {},
            outputView: 'code',
            setOutputView: () => {},
            executionLogs: [],
            setExecutionLogs: () => {},
            executionTime: null,
            setExecutionTime: () => {},
            editorHeight: 460,
            isDragOver: false,
            setIsDragOver: () => {},
            output: 'function broken() {',
            metrics: dummyMetrics,
            issues: [{ type: 'unclosed-brace', message: 'Accolade manquante', line: 1 }],
            hasContent: true,
            onRunCode: () => {},
            onDownload: () => {},
            onClear: () => {},
            onFileUpload: () => {},
          })
        )
      )
    );

    expect(html).not.toContain('anomalie');
    expect(html).toContain('data-testid="studio-code-editor"');
    expect(html).toContain('data-error-line="1"');
  });
});
