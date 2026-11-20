import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PdfToRtfOptionsComponent } from '@/components/pdf-to-rtf/PdfToRtfOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToRtfOptionsComponent [TDD-Lock ECC]', () => {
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

  it('renders informative description card for RTF reconstruction', async () => {
    await act(async () => {
      root.render(
        <PdfToRtfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Semantic Rich Text Format (RTF) Reconstruction');
    expect(container.textContent).toContain('Rich Text Format (RTF 1.9.1)');
  });

  it('renders French labels when isFr is true', async () => {
    await act(async () => {
      root.render(
        <PdfToRtfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Reconstitution sémantique Rich Text Format (RTF)');
    expect(container.textContent).toContain('Compatible avec l’ensemble des traitements de texte modernes');
  });

  it('displays document metadata when file is provided', async () => {
    const mockFile = new File(['%PDF-1.4 test'], 'contrat.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(mockFile, 'size', { value: 3.2 * 1024 * 1024 });

    await act(async () => {
      root.render(
        <PdfToRtfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('Document PDF (.pdf)');
    expect(container.textContent).toContain('3.2 Mo');
    expect(container.textContent).toContain('High Fidelity');
  });

  it('never displays backend infrastructure details or leaks', async () => {
    const mockFile = new File(['%PDF-1.4 test'], 'contrat.pdf', {
      type: 'application/pdf',
    });

    await act(async () => {
      root.render(
        <PdfToRtfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).not.toContain('Gotenberg');
    expect(container.textContent).not.toContain('ProcessPool');
    expect(container.textContent).not.toContain('Oracle');
    expect(container.textContent).not.toContain('Docker');
    expect(container.textContent).not.toContain('LibreOffice');
  });
});
