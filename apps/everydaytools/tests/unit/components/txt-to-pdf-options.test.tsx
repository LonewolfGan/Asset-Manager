import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  TxtToPdfOptions,
  type TxtToPdfOptionsProps,
} from '@/components/txt-to-pdf/TxtToPdfOptions';
import type { TxtToPdfOptions as OptionsType } from '@/lib/txt-to-pdf-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('TxtToPdfOptions Component (TDD)', () => {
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
      fontFamily: 'Courier',
      fontSize: 11,
      lineNumbers: false,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Police typographique');
    expect(container.textContent).toContain('Monospace');
    expect(container.textContent).toContain('Sans-serif');
    expect(container.textContent).toContain('Serif');
    expect(container.textContent).toContain('Taille du texte');
    expect(container.textContent).toContain('11 pt');
    expect(container.textContent).toContain('Format de page');
    expect(container.textContent).toContain('A4');
    expect(container.textContent).toContain('US Letter');
    expect(container.textContent).toContain('Portrait (Vertical)');
    expect(container.textContent).toContain('Paysage (Horizontal)');
    expect(container.textContent).toContain('Marges du document');
    expect(container.textContent).toContain('Numéroter les lignes de texte');
  });

  it('renders default options properly in English', async () => {
    const defaultOpts: OptionsType = {
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'wide',
      fontFamily: 'Helvetica',
      fontSize: 14,
      lineNumbers: true,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Typography');
    expect(container.textContent).toContain('Font Size');
    expect(container.textContent).toContain('Paper Format');
    expect(container.textContent).toContain('Orientation');
    expect(container.textContent).toContain('Document Margins');
    expect(container.textContent).toContain('Line Numbering');
  });

  it('calls onOptionsChange when user selects different font, size, or format', async () => {
    const defaultOpts: OptionsType = {
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
      fontFamily: 'Courier',
      fontSize: 11,
      lineNumbers: false,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    // Click on Sans-serif button
    const buttons = Array.from(container.querySelectorAll('button'));
    const helveticaBtn = buttons.find((b) => b.textContent?.includes('Sans-serif'));
    expect(helveticaBtn).toBeDefined();

    await act(async () => {
      helveticaBtn?.click();
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fontFamily: 'Helvetica' })
    );

    // Click on 14 pt button
    const size14Btn = buttons.find((b) => b.textContent?.trim() === '14 pt');
    expect(size14Btn).toBeDefined();

    await act(async () => {
      size14Btn?.click();
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fontSize: 14 })
    );
  });
});
