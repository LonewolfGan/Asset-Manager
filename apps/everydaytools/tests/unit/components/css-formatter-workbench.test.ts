import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CssSourcePanel } from '@/components/css-formatter/CssSourcePanel';
import { CssOutputPanel } from '@/components/css-formatter/CssOutputPanel';
import { CssFormatterWorkbench } from '@/components/css-formatter/CssFormatterWorkbench';
import { calculateCssMetrics } from '@/lib/css-formatter-logic';

describe('CssFormatterWorkbench Component (TDD)', () => {
  const dummyMetrics = calculateCssMetrics('.btn{color:red}', '.btn {\n  color: red;\n}');

  it('renders source panel with CodeMirror 6 studio editor and metrics', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssSourcePanel, {
          input: '.btn { color: red; }',
          setInput: () => {},
          wordWrap: true,
          editorHeight: 460,
          metrics: dummyMetrics,
          hasContent: true,
          isFr: true,
          onFileUpload: () => {},
        })
      )
    );

    expect(html).toContain('Source CSS');
    expect(html).toContain('règles');
    expect(html).toContain('Wrap');
    expect(html).toContain('data-testid="studio-code-editor"');
  });

  it('renders output panel with CodeMirror 6 studio editor without duplicate preview buttons', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssOutputPanel, {
          output: '.btn {\n  color: red;\n}',
          wordWrap: true,
          hasContent: true,
          isFr: true,
        })
      )
    );

    expect(html).toContain('data-testid="studio-code-editor"');
    // Zero legacy inline sandbox or duplicate switch
    expect(html).not.toContain('Aperçu direct');
  });

  it('renders complete workbench container using canonical StudioWorkbenchSplit', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssFormatterWorkbench, {
          input: '.btn { color: red; }',
          setInput: () => {},
          wordWrap: true,
          editorHeight: 460,
          isDragOver: false,
          setIsDragOver: () => {},
          metrics: dummyMetrics,
          hasContent: true,
          mode: 'format',
          output: '.btn {\n  color: red;\n}',
          isFr: true,
          onFileUpload: () => {},
        })
      )
    );

    // Strict Canonical StudioWorkbenchSplit verification
    expect(html).toContain('data-testid="studio-workbench-split"');
    expect(html).toContain('data-testid="studio-source-wrap"');
    expect(html).toContain('data-testid="studio-source-header"');
    expect(html).toContain('data-testid="studio-output-header"');
    expect(html).toContain('Source CSS');
  });

  it('does not duplicate copy or preview buttons in workbench output header (only wrap is present)', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssFormatterWorkbench, {
          input: 'nav > ul { color: red; }',
          setInput: () => {},
          wordWrap: true,
          editorHeight: 460,
          isDragOver: false,
          setIsDragOver: () => {},
          metrics: dummyMetrics,
          hasContent: true,
          mode: 'format',
          output: 'nav > ul {\n  color: red;\n}',
          isFr: true,
          onFileUpload: () => {},
        })
      )
    );

    // Duplicate copy button removed from header (it belongs strictly in toolbar action dock)
    expect(html).not.toContain('data-testid="studio-output-copy"');
    // Duplicate preview / simulator removed from header
    expect(html).not.toContain('data-testid="studio-output-preview"');
    // Wrap button remains
    expect(html).toContain('data-testid="studio-output-wrap"');
  });

  it('does not render dev sample buttons when workspace is empty', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssFormatterWorkbench, {
          input: '',
          setInput: () => {},
          wordWrap: true,
          editorHeight: 460,
          isDragOver: false,
          setIsDragOver: () => {},
          metrics: calculateCssMetrics('', ''),
          hasContent: false,
          mode: 'format',
          output: '',
          isFr: true,
          onFileUpload: () => {},
        })
      )
    );

    expect(html).not.toContain('Carte UI');
    expect(html).not.toContain('Glassmorphism');
    expect(html).not.toContain('Grille');
  });

  it('passes errorLine to studio editor and omits anomaly warning badge from header', () => {
    const html = renderToString(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(CssFormatterWorkbench, {
          input: '.broken { color: red;',
          setInput: () => {},
          wordWrap: true,
          editorHeight: 460,
          isDragOver: false,
          setIsDragOver: () => {},
          metrics: dummyMetrics,
          hasContent: true,
          mode: 'format',
          output: '.broken { color: red;',
          isFr: true,
          issues: [{ type: 'unclosed-block', message: 'Accolade manquante', line: 1 }],
          onFileUpload: () => {},
        })
      )
    );

    expect(html).not.toContain('anomalie');
    expect(html).toContain('data-testid="studio-code-editor"');
    expect(html).toContain('data-error-line="1"');
  });
});
