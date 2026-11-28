import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';
import { BarcodeTopBar } from '@/components/barcode-generator/BarcodeTopBar';
import { getSymbologies } from '@/lib/barcode-symbologies';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
}));

describe('BarcodeTopBar', () => {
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

  it('renders without hardcoded #FF6B35 or prohibited transition-all', async () => {
    const symbologies = getSymbologies(true);
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: { locale: 'fr', isFr: true, t: TRANSLATIONS.fr, setLocale: vi.fn() } },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(BarcodeTopBar, {
              symbologies,
              symbologyId: 'EAN13',
              onSelectSymbology: vi.fn(),
              validation: { isValid: true, status: 'valid', message: 'Valid' },
              onPrint: vi.fn(),
              onCopyPng: vi.fn().mockResolvedValue(undefined),
              getSvgString: () => '<svg></svg>',
              onDownloadPng: vi.fn(),
              onDownloadSvg: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    const html = container.innerHTML;
    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');
    expect(html).toContain('EAN-13');

    const downloadBtn = container.querySelector('button[aria-label="Download menu"], button[aria-label="Menu de téléchargement"]');
    expect(downloadBtn?.className).toContain('transition-colors');
    expect(downloadBtn?.className).not.toContain('transition-all');

    const printBtn = container.querySelector('button[aria-label="Print barcode"], button[aria-label="Imprimer le code-barres"]');
    expect(printBtn?.className).toContain('transition-colors');
    expect(printBtn?.className).not.toContain('transition-all');
  });

  it('renders standard unified action dock [ Copier | Télécharger ] and scrollable symbology strip', async () => {
    const symbologies = getSymbologies(true);
    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: { locale: 'fr', isFr: true, t: TRANSLATIONS.fr, setLocale: vi.fn() } },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(BarcodeTopBar, {
              symbologies,
              symbologyId: 'EAN13',
              onSelectSymbology: vi.fn(),
              validation: { isValid: true, status: 'valid', message: 'Valid' },
              onPrint: vi.fn(),
              onCopyPng: vi.fn().mockResolvedValue(undefined),
              getSvgString: () => '<svg></svg>',
              onDownloadPng: vi.fn(),
              onDownloadSvg: vi.fn(),
              isFr: true,
            })
          )
        )
      );
    });

    // 1. Standard Unified Action Dock with divide-x containing [ Imprimer | Copier | Télécharger ]
    const dock = container.querySelector('.divide-x');
    expect(dock).toBeTruthy();
    expect(dock?.textContent).toContain('Imprimer');
    expect(dock?.textContent).toContain('Copier');
    expect(dock?.textContent).toContain('Télécharger');

    // 2. Download button inside dock has signature accent background
    const downloadBtn = dock?.querySelector(
      'button[aria-label="Menu de téléchargement"], button[aria-label="Download menu"]'
    ) as HTMLButtonElement;
    expect(downloadBtn).toBeTruthy();
    expect(downloadBtn.className).toContain('bg-[var(--accent)]');
    expect(downloadBtn.className).toContain('text-white');

    // 3. Symbologies container has horizontal scroll protection
    const symbologyScroll = container.querySelector('.overflow-x-auto');
    expect(symbologyScroll).toBeTruthy();

    // 4. Zero redundant "Symbologie :" text label
    expect(container.textContent).not.toContain('Symbologie :');
    expect(container.textContent).not.toContain('Symbology:');

    // 5. Zero undo/redo gadget buttons
    expect(container.textContent).not.toContain('Annuler');
    expect(container.textContent).not.toContain('Undo');
    expect(container.textContent).not.toContain('Rétablir');
    expect(container.textContent).not.toContain('Redo');
  });
});
