import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { OcrLanguageSelector } from '@/components/ocr/OcrLanguageSelector';
import { PdfOcrLanguageSelector } from '@/components/pdf-ocr/PdfOcrLanguageSelector';
import { getSupportedLanguages } from '@/lib/ocr-logic';

describe('Language Selectors with Radix Select', () => {
  const supportedLanguages = getSupportedLanguages(true);

  it('OcrLanguageSelector uses Radix Select trigger with role="combobox" and eliminates visible native <select>', () => {
    const onLangChange = vi.fn();
    const html = renderToString(
      <OcrLanguageSelector
        lang="fra+eng"
        onLangChange={onLangChange}
        supportedLanguages={supportedLanguages}
        ariaLabel="Langue du document"
      />
    );

    // Native <option> elements are eliminated from standard DOM in favor of Radix items
    expect(html).not.toContain('<option');

    // Radix Select trigger has role="combobox" and accessible aria-label
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-label="Langue du document"');

    // Any internal select is Radix's hidden accessibility proxy (aria-hidden="true")
    if (html.includes('<select')) {
      expect(html).toContain('aria-hidden="true"');
    }
  });

  it('PdfOcrLanguageSelector uses Radix Select trigger and eliminates visible native <select>', () => {
    const onLangChange = vi.fn();
    const html = renderToString(
      <PdfOcrLanguageSelector
        lang="fra+eng"
        onLangChange={onLangChange}
        supportedLanguages={supportedLanguages}
        ariaLabel="Langue du document PDF"
      />
    );

    // Native <option> elements are eliminated from standard DOM in favor of Radix items
    expect(html).not.toContain('<option');

    // Radix Select trigger has role="combobox" and accessible aria-label
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-label="Langue du document PDF"');

    // Any internal select is Radix's hidden accessibility proxy (aria-hidden="true")
    if (html.includes('<select')) {
      expect(html).toContain('aria-hidden="true"');
    }
  });
});
