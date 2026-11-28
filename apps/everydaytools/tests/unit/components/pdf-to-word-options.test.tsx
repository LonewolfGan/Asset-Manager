import { describe, it, expect } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToWordOptionsComponent } from '@/components/pdf-to-word/PdfToWordOptions';

describe('PdfToWordOptionsComponent', () => {
  it('renders semantic restitution info and compatibility notes in French', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const file = new File(['%PDF-content'], 'sample.pdf', { type: 'application/pdf' });

    act(() => {
      root.render(
        <PdfToWordOptionsComponent
          isFr={true}
          file={file}
        />
      );
    });

    expect(container.textContent).toContain('Restitution sémantique');
    expect(container.textContent).toContain('sample.pdf');
    expect(container.textContent).toContain('Microsoft Word (.docx)');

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
      root.render(
        <PdfToWordOptionsComponent
          isFr={false}
          file={null}
        />
      );
    });

    expect(container.textContent).toContain('Semantic Restoration');
    expect(container.textContent).toContain('Microsoft Word');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
