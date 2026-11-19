import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  HtmlToPdfOptions,
  type HtmlToPdfOptionsProps,
} from '@/components/html-to-pdf/HtmlToPdfOptions';
import type { HtmlToPdfOptions as OptionsType } from '@/lib/html-to-pdf-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlToPdfOptions Component (TDD)', () => {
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

  it('renders default options properly in French', async () => {
    const defaultOpts: OptionsType = {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      printBackground: true,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <HtmlToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Format de page');
    expect(container.textContent).toContain('A4');
    expect(container.textContent).toContain('US Letter');
    expect(container.textContent).toContain('Portrait (Vertical)');
    expect(container.textContent).toContain('Paysage (Horizontal)');
    expect(container.textContent).toContain('Marges du document');
    expect(container.textContent).toContain('Pleine page');
    expect(container.textContent).toContain('Étroites');
    expect(container.textContent).toContain('Standard');
    expect(container.textContent).toContain('Larges');
    expect(container.textContent).toContain('Imprimer les arrière-plans et couleurs');
  });

  it('renders default options properly in English', async () => {
    const defaultOpts: OptionsType = {
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'none',
      printBackground: false,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <HtmlToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Paper Format');
    expect(container.textContent).toContain('Orientation');
    expect(container.textContent).toContain('Document Margins');
    expect(container.textContent).toContain('Full-bleed');
    expect(container.textContent).toContain('Print Background Graphics');
  });

  it('calls onOptionsChange when paper, orientation and margin are clicked', async () => {
    const opts: OptionsType = {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      printBackground: true,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <HtmlToPdfOptions
          options={opts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const letterBtn = buttons.find((b) => b.textContent?.includes('US Letter'));
    const landscapeBtn = buttons.find((b) => b.textContent?.includes('Paysage'));
    const noneMarginBtn = buttons.find((b) => b.textContent?.includes('Pleine page'));

    await act(async () => {
      letterBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, paperSize: 'Letter' });

    await act(async () => {
      landscapeBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, orientation: 'landscape' });

    await act(async () => {
      noneMarginBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, margin: 'none' });
  });

  it('toggles printBackground when switch is changed', async () => {
    const opts: OptionsType = {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      printBackground: true,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <HtmlToPdfOptions
          options={opts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    const switchBtn = container.querySelector('button[role="switch"]');
    expect(switchBtn).not.toBeNull();

    await act(async () => {
      (switchBtn as HTMLButtonElement).click();
    });

    expect(onChange).toHaveBeenCalledWith({ ...opts, printBackground: false });
  });
});
