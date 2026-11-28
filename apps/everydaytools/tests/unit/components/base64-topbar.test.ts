import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Base64TopBar } from '@/components/base64/Base64TopBar';
import { TooltipProvider } from '@/components/ui/tooltip';

import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

describe('Base64TopBar anti-slop design system contract', () => {
  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('contains unified dock, no undo, no format extension, zero orange dot on options, and uses var(--accent)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(Base64TopBar, {
            mode: 'encode',
            onModeChange: vi.fn(),
            urlSafe: true,
            onUrlSafeChange: vi.fn(),
            stripPadding: false,
            onStripPaddingChange: vi.fn(),
            dataUriPrefix: false,
            onDataUriPrefixChange: vi.fn(),
            chunkSize: 64,
            onChunkSizeChange: vi.fn(),
            hasContent: true,
            onClear: vi.fn(),
            output: 'SGVsbG8=',
            onDownload: vi.fn(),
            detectedBinary: null,
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    expect(html).toContain('bg-[var(--accent)]');
    expect(html).toContain('transition-colors');

    // Does not contain obsolete swap button
    expect(html).not.toContain('Inverser');
    expect(html).not.toContain('Swap');

    // Does not contain undo / annuler
    expect(html).not.toContain('Annuler');
    expect(html).not.toContain('Undo');

    // Download button has NO format extension
    expect(html).not.toContain('(.txt)');
    expect(html).not.toContain('(.PNG)');
    expect(html).toContain('Télécharger');

    // Unified action dock structure
    expect(html).toContain('divide-x');

    // Options button must NOT contain any orange dot indicator
    expect(html).not.toContain('rounded-full bg-[var(--accent)]');
  });

  it('renders topbar without copy button having strictly zero transition-all', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(Base64TopBar, {
            mode: 'encode',
            onModeChange: vi.fn(),
            urlSafe: false,
            onUrlSafeChange: vi.fn(),
            stripPadding: false,
            onStripPaddingChange: vi.fn(),
            dataUriPrefix: false,
            onDataUriPrefixChange: vi.fn(),
            chunkSize: 0,
            onChunkSizeChange: vi.fn(),
            hasContent: false,
            onClear: vi.fn(),
            output: '',
            onDownload: vi.fn(),
            detectedBinary: null,
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('transition-all');
    expect(html).toContain('transition-colors');
  });

  it('does not contain destructive clear button (accident-prevention anti-slop)', () => {
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(Base64TopBar, {
            mode: 'encode',
            onModeChange: vi.fn(),
            urlSafe: false,
            onUrlSafeChange: vi.fn(),
            stripPadding: false,
            onStripPaddingChange: vi.fn(),
            dataUriPrefix: false,
            onDataUriPrefixChange: vi.fn(),
            chunkSize: 0,
            onChunkSizeChange: vi.fn(),
            hasContent: true,
            onClear: vi.fn(),
            output: 'SGVsbG8=',
            onDownload: vi.fn(),
            detectedBinary: null,
            isFr: true,
          })
        )
      )
    );

    expect(html).not.toContain('Vider');
  });
});
