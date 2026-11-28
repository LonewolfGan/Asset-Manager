import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { HtmlPreviewModal } from '@/components/html-formatter/HtmlPreviewModal';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleContext } from '@/contexts/locale-context';
import { TRANSLATIONS } from '@/i18n/translations';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlPreviewModal Component (TDD)', () => {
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
    document.querySelectorAll('[data-radix-portal]').forEach((el) => el.remove());
  });

  const dummyLocale = {
    locale: 'FR' as const,
    setLocale: () => {},
    t: TRANSLATIONS.FR,
    isFr: true,
  };

  const renderModal = async (props: Partial<Parameters<typeof HtmlPreviewModal>[0]> = {}) => {
    const defaultProps = {
      isOpen: true,
      onClose: vi.fn(),
      html: '<h1>Hello World</h1><p>Test paragraph</p>',
      isFr: true,
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          LocaleContext.Provider,
          { value: dummyLocale },
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(HtmlPreviewModal, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders nothing in document when isOpen is false', async () => {
    await renderModal({ isOpen: false });
    const modalContent = document.querySelector('[role="dialog"]');
    expect(modalContent).toBeNull();
  });

  it('renders expansive view with clean title and iframe without AI slop badge or reload button', async () => {
    await renderModal({ isOpen: true, html: '<p>Visualisation</p>' });

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('Aperçu');

    // Zero AI badge slop
    expect(dialog?.textContent).not.toContain('Sandbox');
    expect(dialog?.textContent).not.toContain('sécurisé');

    // Zero useless reload button
    expect(dialog?.querySelector('[data-testid="modal-reload-button"]')).toBeNull();

    const iframe = dialog?.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('srcdoc')).toBe('<p>Visualisation</p>');
    expect(iframe?.getAttribute('sandbox')).toContain('allow-scripts');
  });

  it('provides device switcher for desktop, tablet (768px), and mobile (375px) without tooltips', async () => {
    await renderModal({ isOpen: true });

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();

    const buttons = Array.from(dialog!.querySelectorAll('button'));
    const desktopBtn = buttons.find((b) => b.getAttribute('data-device') === 'desktop');
    const tabletBtn = buttons.find((b) => b.getAttribute('data-device') === 'tablet');
    const mobileBtn = buttons.find((b) => b.getAttribute('data-device') === 'mobile');

    expect(desktopBtn).toBeDefined();
    expect(tabletBtn).toBeDefined();
    expect(mobileBtn).toBeDefined();

    // Zero tooltips rendered
    expect(document.querySelector('[role="tooltip"]')).toBeNull();

    const frameContainer = dialog?.querySelector('[data-testid="preview-frame-container"]');
    expect(frameContainer).not.toBeNull();

    // Switch to tablet
    await act(async () => {
      tabletBtn?.click();
    });
    expect(frameContainer?.className).toContain('max-w-[768px]');

    // Switch to mobile
    await act(async () => {
      mobileBtn?.click();
    });
    expect(frameContainer?.className).toContain('max-w-[375px]');
  });

  it('calls onClose when close button is clicked', async () => {
    const props = await renderModal({ isOpen: true });
    const dialog = document.querySelector('[role="dialog"]');
    const closeBtn = dialog?.querySelector('[data-testid="modal-close-button"]') as HTMLButtonElement;

    expect(closeBtn).not.toBeNull();
    await act(async () => {
      closeBtn.click();
    });

    expect(props.onClose).toHaveBeenCalled();
  });

  it('renders elegant dot grid pattern in canvas background for tablet and mobile frames', async () => {
    await renderModal({ isOpen: true });
    const dialog = document.querySelector('[role="dialog"]');
    const dotGrid = dialog?.querySelector('[data-testid="preview-dot-grid"]');
    expect(dotGrid).not.toBeNull();
    expect((dotGrid as HTMLElement).style.backgroundImage).toContain('radial-gradient');
  });

  it('ensures header background color matches content background (bg-zinc-950)', async () => {
    await renderModal({ isOpen: true });
    const dialog = document.querySelector('[role="dialog"]');
    const header = dialog?.querySelector('header') || dialog?.querySelector('[class*="border-b"]');
    expect(header).not.toBeNull();
    expect(header?.className).toContain('bg-zinc-950');
  });
});
