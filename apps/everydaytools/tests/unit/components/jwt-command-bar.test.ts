import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { JwtCommandBar } from '@/components/jwt-decoder/JwtCommandBar';
import { decodeJwt } from '@/lib/jwt-logic';
import { SAMPLE_JWTS } from '@/lib/jwt-samples';
import { TooltipProvider } from '@/components/ui/tooltip';

import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

describe('JwtCommandBar anti-slop design system contract', () => {
  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('contains zero arbitrary hex and no legacy Bearer or Undo clutter', () => {
    const decoded = decodeJwt(SAMPLE_JWTS.activeAdmin);
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtCommandBar, {
            isFr: true,
            hasToken: true,
            tokenInput: SAMPLE_JWTS.activeAdmin,
            decoded,
            onDownload: vi.fn(),
            copiedLabel: 'Copié !',
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    // Zero useless 'Bearer' clean button
    expect(html).not.toContain("Nettoyer 'Bearer'");
    expect(html).not.toContain("Clean 'Bearer'");
    // Zero useless Undo button
    expect(html).not.toContain('Annuler');
    expect(html).not.toContain('Undo');
  });

  it('renders a unified dock with Copy dropdown and orange signature Download dropdown, expanding full width on mobile', () => {
    const decoded = decodeJwt(SAMPLE_JWTS.activeAdmin);
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtCommandBar, {
            isFr: true,
            hasToken: true,
            tokenInput: SAMPLE_JWTS.activeAdmin,
            decoded,
            onDownload: vi.fn(),
            copiedLabel: 'Copié !',
          })
        )
      )
    );

    // Dock unifié avec divide-x et adaptation mobile pleine largeur
    expect(html).toContain('divide-x');
    expect(html).toContain('w-full sm:w-auto');
    expect(html).toContain('Copier');
    expect(html).toContain('Télécharger');
    expect(html).toContain('bg-[var(--accent)]');
    // Does not contain destructive clear button
    expect(html).not.toContain('Vider');
  });
});
