import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { JwtHeaderPane } from '@/components/jwt-decoder/JwtHeaderPane';
import { decodeJwt } from '@/lib/jwt-logic';
import { SAMPLE_JWTS } from '@/lib/jwt-samples';
import { TooltipProvider } from '@/components/ui/tooltip';

import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

describe('JwtHeaderPane clean design system contract', () => {
  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  it('renders clean section title without redundant alg badge or isolated copy button', () => {
    const decoded = decodeJwt(SAMPLE_JWTS.activeAdmin);
    const html = renderToString(
      React.createElement(
        LocaleContext.Provider,
        { value: dummyLocale },
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtHeaderPane, {
            isFr: true,
            decoded,
          })
        )
      )
    );

    expect(html).not.toContain('#FF6B35');
    // Zero redundant alg badge
    expect(html).not.toContain('alg: HS256');
    expect(html).not.toContain('bg-[var(--accent)]/10');
    // Zero duplicate copy button in sub-pane
    expect(html).not.toContain('Copier');
    // Retains clean title
    expect(html).toContain('Header');
  });
});
