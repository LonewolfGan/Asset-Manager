import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { MarkdownToolbarLayout } from '@/components/markdown-preview/MarkdownToolbarLayout';

describe('MarkdownToolbarLayout anti-slop design system contract', () => {
  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('renders unified action dock with zero arbitrary hex #FF6B35 and uses var(--accent)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownToolbarLayout, {
            viewLayout: 'split',
            onViewLayoutChange: () => {},
            syncScroll: true,
            onToggleSyncScroll: () => {},
            hasContent: true,
            markdown: '# Hello',
            safeHtml: '<h1>Hello</h1>',
            onDownloadMd: () => {},
            onDownloadHtml: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    expect(html).toContain('var(--accent)');
    expect(html).toContain('data-testid="markdown-output-action-dock"');
    expect(html).toContain('Copier');
    expect(html).toContain('Télécharger');
  });

  it('omits artificial undo and redo buttons from toolbar (native CodeMirror history rule)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownToolbarLayout, {
            viewLayout: 'split',
            onViewLayoutChange: () => {},
            syncScroll: true,
            onToggleSyncScroll: () => {},
            hasContent: true,
            markdown: '# Hello',
            safeHtml: '<h1>Hello</h1>',
            onDownloadMd: () => {},
            onDownloadHtml: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('Annuler');
    expect(html).not.toContain('Rétablir');
  });

  it('does not render wrap button in the top toolbar (Option A: wrap belongs in pane headers)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownToolbarLayout, {
            viewLayout: 'split',
            onViewLayoutChange: () => {},
            wordWrap: true,
            onToggleWordWrap: () => {},
            syncScroll: true,
            onToggleSyncScroll: () => {},
            canUndo: false,
            canRedo: false,
            onUndo: () => {},
            onRedo: () => {},
            hasContent: false,
            markdown: '',
            safeHtml: '',
            onClear: () => {},
            onDownloadMd: () => {},
            onDownloadHtml: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('Wrap');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(MarkdownToolbarLayout, {
            viewLayout: 'split',
            onViewLayoutChange: () => {},
            wordWrap: true,
            onToggleWordWrap: () => {},
            syncScroll: true,
            onToggleSyncScroll: () => {},
            canUndo: false,
            canRedo: false,
            onUndo: () => {},
            onRedo: () => {},
            hasContent: true,
            markdown: '# Hello',
            safeHtml: '<h1>Hello</h1>',
            onClear: () => {},
            onDownloadMd: () => {},
            onDownloadHtml: () => {},
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('Vider');
  });
});
