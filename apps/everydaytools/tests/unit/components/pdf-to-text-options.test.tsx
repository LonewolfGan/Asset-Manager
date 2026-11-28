import { describe, it, expect } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToTextOptionsComponent } from '@/components/pdf-to-text/PdfToTextOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToTextOptionsComponent', () => {
  it('renders semantic plain text extraction and features in French', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const mockFile = new File(['%PDF-1.4 mock'], 'whitepaper.pdf', {
      type: 'application/pdf',
    });

    act(() => {
      root.render(<PdfToTextOptionsComponent isFr={true} file={mockFile} />);
    });

    expect(container.textContent).toContain('Extraction Sémantique du Texte Brut');
    expect(container.textContent).toContain('Détection Multi-Colonnes');
    expect(container.textContent).toContain('Fallback OCR Intégré');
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
      root.render(<PdfToTextOptionsComponent isFr={false} />);
    });

    expect(container.textContent).toContain('Semantic Plain Text Extraction');
    expect(container.textContent).toContain('Multi-Column Detection');
    expect(container.textContent).toContain('Integrated OCR Fallback');
    expect(container.textContent).toContain('TXT · UTF-8');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
