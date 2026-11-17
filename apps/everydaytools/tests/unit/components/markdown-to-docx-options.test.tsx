import { describe, it, expect, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MarkdownToDocxOptions } from '@/components/markdown-to-docx/MarkdownToDocxOptions';
import type { MarkdownToDocxOptions as OptionsType } from '@/lib/markdown-to-docx-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('MarkdownToDocxOptions Component (TDD Verification)', () => {
  it('renders font options, font sizes, and table borders switch', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const initialOptions: OptionsType = {
      font: 'Calibri',
      fontSize: 11,
      tableBorders: true,
    };

    const onOptionsChange = vi.fn();

    await act(async () => {
      root.render(
        <MarkdownToDocxOptions
          options={initialOptions}
          onOptionsChange={onOptionsChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Main Document Font');
    expect(container.textContent).toContain('Calibri');
    expect(container.textContent).toContain('Arial');
    expect(container.textContent).toContain('Body Font Size (pt)');
    expect(container.textContent).toContain('11 pt');
    expect(container.textContent).toContain('Table Borders');

    // Click on Arial font button
    const arialBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Arial')
    );
    expect(arialBtn).toBeDefined();

    await act(async () => {
      arialBtn?.click();
    });

    expect(onOptionsChange).toHaveBeenCalledWith(
      expect.objectContaining({ font: 'Arial' })
    );

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
