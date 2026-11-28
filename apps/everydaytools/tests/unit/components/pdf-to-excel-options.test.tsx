import { describe, it, expect } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToExcelOptionsComponent } from '@/components/pdf-to-excel/PdfToExcelOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToExcelOptionsComponent', () => {
  it('renders table extraction features and compatibility notes in French', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const mockFile = new File(['%PDF-1.4 mock'], 'financials.pdf', {
      type: 'application/pdf',
    });

    act(() => {
      root.render(<PdfToExcelOptionsComponent isFr={true} file={mockFile} />);
    });

    expect(container.textContent).toContain('Restitution Tabulaire Haute Fidélité');
    expect(container.textContent).toContain('Typage Dynamique & Formules');
    expect(container.textContent).toContain('financials.pdf');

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
      root.render(<PdfToExcelOptionsComponent isFr={false} />);
    });

    expect(container.textContent).toContain('High-Fidelity Table Extraction');
    expect(container.textContent).toContain('Dynamic Typing & Formats');
    expect(container.textContent).toContain('OpenXML Excel');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
