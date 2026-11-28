import { describe, it, expect } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToHtmlOptionsComponent } from '@/components/pdf-to-html/PdfToHtmlOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToHtmlOptionsComponent', () => {
  it('renders vector SVG container and responsive features in French', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const mockFile = new File(['%PDF-1.4 mock'], 'whitepaper.pdf', {
      type: 'application/pdf',
    });

    act(() => {
      root.render(<PdfToHtmlOptionsComponent isFr={true} file={mockFile} />);
    });

    expect(container.textContent).toContain('Rendu Vectoriel SVG Haute Fidélité');
    expect(container.textContent).toContain('Texte Sélectionnable & Indexable');
    expect(container.textContent).toContain('whitepaper.pdf');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders correctly in English without a file staged', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(<PdfToHtmlOptionsComponent isFr={false} />);
    });

    expect(container.textContent).toContain('High-Fidelity Vector SVG Container');
    expect(container.textContent).toContain('Selectable & Searchable Text');
    expect(container.textContent).toContain('HTML5 Standalone');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
