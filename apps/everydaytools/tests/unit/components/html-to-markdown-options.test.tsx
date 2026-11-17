import { describe, it, expect, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { HtmlToMarkdownOptions } from '@/components/html-to-markdown/HtmlToMarkdownOptions';
import type { HtmlToMarkdownOptions as OptionsType } from '@/lib/html-to-markdown-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlToMarkdownOptions Component (TDD Verification)', () => {
  it('renders heading style, code blocks, bullet markers and switches', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const initialOptions: OptionsType = {
      headingStyle: 'atx',
      bulletListMarker: '-',
      codeBlockStyle: 'fenced',
      emDelimiter: '_',
      strongDelimiter: '**',
      gfmTables: true,
      strikethrough: true,
    };

    const onOptionsChange = vi.fn();

    await act(async () => {
      root.render(
        <HtmlToMarkdownOptions
          options={initialOptions}
          onOptionsChange={onOptionsChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Heading Style');
    expect(container.textContent).toContain('# Heading (ATX)');
    expect(container.textContent).toContain('Heading === (Setext)');
    expect(container.textContent).toContain('Code Blocks');
    expect(container.textContent).toContain('Bullet Marker');
    expect(container.textContent).toContain('GitHub Flavored (GFM) Tables');
    expect(container.textContent).toContain('Strikethrough');

    // Click on setext heading style
    const setextButton = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Setext')
    );
    expect(setextButton).toBeDefined();

    await act(async () => {
      setextButton?.click();
    });

    expect(onOptionsChange).toHaveBeenCalledWith(
      expect.objectContaining({ headingStyle: 'setext' })
    );

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
