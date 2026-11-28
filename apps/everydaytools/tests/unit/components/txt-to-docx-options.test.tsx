import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  TxtToDocxOptions,
  type TxtToDocxOptionsProps,
} from '@/components/txt-to-docx/TxtToDocxOptions';
import type { TxtToDocxOptions as OptionsType } from '@/lib/txt-to-docx-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('TxtToDocxOptions Component (TDD)', () => {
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
      fontFamily: 'Calibri',
      fontSize: 11,
      lineSpacing: '1.15',
      margin: 'normal',
      lineNumbers: false,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToDocxOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Police Word');
    expect(container.textContent).toContain('Calibri');
    expect(container.textContent).toContain('Arial');
    expect(container.textContent).toContain('Times');
    expect(container.textContent).toContain('Courier');
    expect(container.textContent).toContain('Taille du texte');
    expect(container.textContent).toContain('11 pt');
    expect(container.textContent).toContain('Interligne');
    expect(container.textContent).toContain('1.15');
    expect(container.textContent).toContain('Marges du document');
    expect(container.textContent).toContain('Standard');
    expect(container.textContent).toContain('Numéroter les lignes de texte');
  });

  it('renders default options properly in English', async () => {
    const defaultOpts: OptionsType = {
      fontFamily: 'Times New Roman',
      fontSize: 12,
      lineSpacing: '1.5',
      margin: 'compact',
      lineNumbers: true,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToDocxOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Word Font');
    expect(container.textContent).toContain('Font Size');
    expect(container.textContent).toContain('Line Spacing');
    expect(container.textContent).toContain('Document Margins');
    expect(container.textContent).toContain('Line Numbering');
  });

  it('calls onOptionsChange when user selects different font, size, or margin', async () => {
    const defaultOpts: OptionsType = {
      fontFamily: 'Calibri',
      fontSize: 11,
      lineSpacing: '1.15',
      margin: 'normal',
      lineNumbers: false,
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <TxtToDocxOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const arialBtn = buttons.find((b) => b.textContent?.includes('Arial'));
    expect(arialBtn).toBeDefined();

    await act(async () => {
      arialBtn?.click();
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ fontFamily: 'Arial' })
    );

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
