import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { MarkdownWorkbench } from '@/components/markdown-preview/MarkdownWorkbench';

describe('MarkdownWorkbench component (TDD)', () => {
  const dummyMetrics = {
    lines: 1,
    words: 2,
    headings: 1,
    readMinutes: 1,
  };

  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('renders workbench with editor and preview panes in split layout', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownWorkbench, {
            viewLayout: 'split',
            rightPaneView: 'preview',
            onRightPaneViewChange: () => {},
            markdown: '# Titre',
            onMarkdownChange: () => {},
            editorRef: { current: null },
            previewRef: { current: null },
            onEditorScroll: () => {},
            onPreviewScroll: () => {},
            onSelect: () => {},
            wordWrap: true,
            hasContent: true,
            safeHtml: '<h1>Titre</h1>',
            metrics: dummyMetrics,
            isDragOver: false,
            onDragOver: () => {},
            onDragLeave: () => {},
            onDrop: () => {},
            onFileUpload: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).toContain('Éditeur Markdown');
    expect(html).toContain('Aperçu');
    expect(html).toContain('<h1>Titre</h1>');
    expect(html).toContain('data-testid="studio-code-editor"');
  });

  it('does not render dev sample buttons when empty', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownWorkbench, {
            viewLayout: 'split',
            rightPaneView: 'preview',
            onRightPaneViewChange: () => {},
            markdown: '',
            onMarkdownChange: () => {},
            editorRef: { current: null },
            previewRef: { current: null },
            onEditorScroll: () => {},
            onPreviewScroll: () => {},
            onSelect: () => {},
            wordWrap: true,
            hasContent: false,
            safeHtml: '',
            metrics: { lines: 0, words: 0, headings: 0, readMinutes: 0 },
            isDragOver: false,
            onDragOver: () => {},
            onDragLeave: () => {},
            onDrop: () => {},
            onFileUpload: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('Modèles :');
    expect(html).not.toContain('Démarrage');
    expect(html).not.toContain('README');
    expect(html).not.toContain('Spécification');
  });

  it('renders drag overlay with zero arbitrary hex #FF6B35', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownWorkbench, {
            viewLayout: 'split',
            rightPaneView: 'preview',
            onRightPaneViewChange: () => {},
            markdown: '',
            onMarkdownChange: () => {},
            editorRef: { current: null },
            previewRef: { current: null },
            onEditorScroll: () => {},
            onPreviewScroll: () => {},
            onSelect: () => {},
            wordWrap: true,
            hasContent: false,
            safeHtml: '',
            metrics: { lines: 0, words: 0, headings: 0, readMinutes: 0 },
            isDragOver: true,
            onDragOver: () => {},
            onDragLeave: () => {},
            onDrop: () => {},
            onFileUpload: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).toContain('studio-drag-overlay');
    expect(html).toContain('Déposez votre fichier Markdown');
  });

  it('renders wrap button in editor pane and in html pane when onToggleWordWrap is provided', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownWorkbench, {
            viewLayout: 'split',
            rightPaneView: 'html',
            onRightPaneViewChange: () => {},
            markdown: '# Hello',
            onMarkdownChange: () => {},
            editorRef: { current: null },
            previewRef: { current: null },
            onEditorScroll: () => {},
            onPreviewScroll: () => {},
            onSelect: () => {},
            wordWrap: true,
            onToggleWordWrap: () => {},
            hasContent: true,
            safeHtml: '<h1>Hello</h1>',
            metrics: dummyMetrics,
            isDragOver: false,
            onFileUpload: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).toContain('Wrap');
    // Ensure canonical ordering: Importer appears before Wrap in the left editor pane
    const importIndex = html.indexOf('Importer');
    const wrapIndex = html.indexOf('Wrap');
    expect(importIndex).toBeGreaterThan(-1);
    expect(wrapIndex).toBeGreaterThan(-1);
    expect(importIndex).toBeLessThan(wrapIndex);
  });

  it('renders StudioMobileTabs with localized labels in mobile tabs mode', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownWorkbench, {
            viewLayout: 'split',
            rightPaneView: 'preview',
            onRightPaneViewChange: () => {},
            markdown: '# Test',
            onMarkdownChange: () => {},
            editorRef: { current: null },
            previewRef: { current: null },
            onEditorScroll: () => {},
            onPreviewScroll: () => {},
            onSelect: () => {},
            wordWrap: true,
            hasContent: true,
            safeHtml: '<h1>Test</h1>',
            metrics: dummyMetrics,
            isDragOver: false,
            onFileUpload: () => {},
            isFr: true,
          })
        )
      )
    );

    // StudioMobileTabs should be present with role="tab" and customized labels
    expect(html).toContain('role="tablist"');
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*><span>Éditeur<\/span>/);
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*><span>Aperçu<\/span>/);
  });
});
