import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LoremCommandBar } from '@/components/lorem-ipsum/LoremCommandBar';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    locale: 'FR',
    t: {
      common: { copy: 'Copier', copied: 'Copié !' },
    },
  }),
}));

describe('LoremCommandBar Component', () => {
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

  const defaultProps = {
    unit: 'paragraphs' as const,
    count: 3,
    flavor: 'classic' as const,
    format: 'plain' as const,
    isRefreshing: false,
    fullText: 'Lorem ipsum dolor sit amet...',
    onUnitSelect: vi.fn(),
    onCountChange: vi.fn(),
    onFlavorChange: vi.fn(),
    onFormatChange: vi.fn(),
    onRegenerate: vi.fn(),
    onDownload: vi.fn(),
    isFr: true,
  };

  it('renders unit and format options and respects anti-slop rules', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(LoremCommandBar, defaultProps)
        )
      );
    });

    expect(container.textContent).toContain('Paragraphes');
    expect(container.textContent).toContain('Phrases');
    expect(container.textContent).toContain('Mots');
    expect(container.textContent).toContain('Listes');

    // Anti-slop check: zero arbitrary orange hex
    const html = container.innerHTML;
    expect(html).not.toContain('#FF6B35');
    expect(html).not.toContain('#e85a26');

    // Target buttons should use targeted transitions (not transition-all)
    const buttons = Array.from(container.querySelectorAll('button'));
    const regenerateBtn = buttons.find((b) => b.textContent?.includes('Régénérer'));
    expect(regenerateBtn).toBeTruthy();
    expect(regenerateBtn?.className).not.toContain('transition-all');
    expect(regenerateBtn?.className).toContain('transition-colors');
  });

  it('renders regenerate and copy action buttons', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(LoremCommandBar, defaultProps)
        )
      );
    });

    expect(container.textContent).toContain('Régénérer');
    expect(container.textContent).toContain('Copier tout');
  });

  it('renders standard unified action dock [ Copier tout | Télécharger ] and has ZERO AI-slop models or orange glow', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(LoremCommandBar, defaultProps)
        )
      );
    });

    // Zero AI sparkles / models gadget
    expect(container.textContent).not.toContain('Modèles');
    expect(container.textContent).not.toContain('Presets');

    // Zero redundant preset pills 1 2 3 5 8
    const buttons = Array.from(container.querySelectorAll('button'));
    const numberPreset = buttons.find((b) => b.textContent?.trim() === '8');
    expect(numberPreset).toBeUndefined();

    // Standard Unified Action Dock with divide-x
    const dock = container.querySelector('.divide-x');
    expect(dock).toBeTruthy();
    expect(dock?.textContent).toContain('Copier tout');

    const downloadBtn = dock?.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
    expect(downloadBtn).toBeTruthy();
    expect(downloadBtn.textContent).toContain('Télécharger');
    expect(downloadBtn.textContent).not.toContain('.txt');
    expect(downloadBtn.className).toContain('bg-[var(--accent)]');
    expect(downloadBtn.className).toContain('text-white');

    // Zero classic toggle button (pure simplicity)
    const classicBtn = buttons.find((b) => b.textContent?.includes('Lorem ipsum'));
    expect(classicBtn).toBeUndefined();
  });
});
