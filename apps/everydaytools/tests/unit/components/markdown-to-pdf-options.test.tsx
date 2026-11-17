import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  MarkdownToPdfOptions,
  type MarkdownToPdfOptionsProps,
} from '@/components/markdown-to-pdf/MarkdownToPdfOptions';
import type { MarkdownToPdfOptions as OptionsType } from '@/lib/markdown-to-pdf-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('MarkdownToPdfOptions Component (TDD)', () => {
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
      theme: 'github',
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <MarkdownToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Style typographique du document');
    expect(container.textContent).toContain('GitHub Moderne');
    expect(container.textContent).toContain('Académique & Édition');
    expect(container.textContent).toContain('Minimaliste Épuré');
    expect(container.textContent).toContain('A4');
    expect(container.textContent).toContain('US Letter');
    expect(container.textContent).toContain('Portrait (Vertical)');
    expect(container.textContent).toContain('Paysage (Horizontal)');
    expect(container.textContent).toContain('Standard');
    expect(container.textContent).toContain('Étroites');
    expect(container.textContent).toContain('Larges');
  });

  it('renders default options properly in English', async () => {
    const defaultOpts: OptionsType = {
      theme: 'academic',
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'compact',
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <MarkdownToPdfOptions
          options={defaultOpts}
          onOptionsChange={onChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Document Typographic Theme');
    expect(container.textContent).toContain('Academic & Editorial');
    expect(container.textContent).toContain('Paper Format');
    expect(container.textContent).toContain('Orientation');
    expect(container.textContent).toContain('Document Margins');
    expect(container.textContent).toContain('Compact');
  });

  it('calls onOptionsChange when a theme button is clicked', async () => {
    const opts: OptionsType = {
      theme: 'github',
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <MarkdownToPdfOptions
          options={opts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const minimalistBtn = buttons.find((b) => b.textContent?.includes('Minimaliste'));
    expect(minimalistBtn).toBeDefined();

    await act(async () => {
      minimalistBtn?.click();
    });

    expect(onChange).toHaveBeenCalledWith({
      ...opts,
      theme: 'minimalist',
    });
  });

  it('calls onOptionsChange when paper, orientation and margin are clicked', async () => {
    const opts: OptionsType = {
      theme: 'github',
      paperSize: 'A4',
      orientation: 'portrait',
      margin: 'normal',
    };
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <MarkdownToPdfOptions
          options={opts}
          onOptionsChange={onChange}
          isFr={true}
        />
      );
    });

    const buttons = Array.from(container.querySelectorAll('button'));
    const letterBtn = buttons.find((b) => b.textContent?.includes('US Letter'));
    const landscapeBtn = buttons.find((b) => b.textContent?.includes('Paysage'));
    const wideMarginBtn = buttons.find((b) => b.textContent?.includes('Larges'));

    await act(async () => {
      letterBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, paperSize: 'Letter' });

    await act(async () => {
      landscapeBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, orientation: 'landscape' });

    await act(async () => {
      wideMarginBtn?.click();
    });
    expect(onChange).toHaveBeenCalledWith({ ...opts, margin: 'wide' });
  });
});
