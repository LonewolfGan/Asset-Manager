import { describe, it, expect } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToMarkdownOptionsComponent } from '@/components/pdf-to-markdown/PdfToMarkdownOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToMarkdownOptionsComponent', () => {
  it('renders structural GFM conversion features in French', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const mockFile = new File(['%PDF-1.4 mock'], 'spec.pdf', {
      type: 'application/pdf',
    });

    act(() => {
      root.render(<PdfToMarkdownOptionsComponent isFr={true} file={mockFile} />);
    });

    expect(container.textContent).toContain('Conversion Structurelle GFM');
    expect(container.textContent).toContain('Tableaux de Données Fidèles');
    expect(container.textContent).toContain('Titres & Listes Hiérarchiques');
    expect(container.textContent).toContain('spec.pdf');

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
      root.render(<PdfToMarkdownOptionsComponent isFr={false} />);
    });

    expect(container.textContent).toContain('Structural GFM Conversion');
    expect(container.textContent).toContain('Accurate Markdown Tables');
    expect(container.textContent).toContain('Headings & Nested Lists');
    expect(container.textContent).toContain('MD · CommonMark');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
