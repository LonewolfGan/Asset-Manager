import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { PdfToOdtOptionsComponent } from '@/components/pdf-to-odt/PdfToOdtOptions';

describe('PdfToOdtOptionsComponent', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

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

  it('renders general info cards in English', async () => {
    await act(async () => {
      root.render(
        <PdfToOdtOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={null}
        />
      );
    });

    expect(container.textContent).toContain('Semantic OpenDocument (ODT) Reconstruction');
    expect(container.textContent).toContain('Compatible with all office suites');
  });

  it('renders general info cards in French', async () => {
    await act(async () => {
      root.render(
        <PdfToOdtOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
          file={null}
        />
      );
    });

    expect(container.textContent).toContain('Reconstitution sémantique OpenDocument (ODT)');
    expect(container.textContent).toContain('Compatible avec toutes les suites bureautiques');
  });

  it('renders file metrics when file is provided without technical infrastructure leaks', async () => {
    const mockFile = new File(['%PDF-1.4 test payload'], 'rapport_annuel.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(mockFile, 'size', { value: 3.2 * 1024 * 1024 });

    await act(async () => {
      root.render(
        <PdfToOdtOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('3.2 Mo');
    expect(container.textContent).toContain('Document PDF (.pdf)');
    expect(container.textContent).toContain('Haute Fidélité');
    // Ensure no internal infrastructure leak
    expect(container.textContent).not.toContain('Gotenberg');
    expect(container.textContent).not.toContain('ProcessPool');
    expect(container.textContent).not.toContain('Docker');
  });
});
