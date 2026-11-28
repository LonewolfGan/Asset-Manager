import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PptxToPdfOptionsComponent } from '@/components/pptx-to-pdf/PptxToPdfOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PptxToPdfOptionsComponent [TDD-Lock ECC]', () => {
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

  it('renders presentation reflow and compatibility cards in English', async () => {
    await act(async () => {
      root.render(
        <PptxToPdfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Vector Rendering & Slide Layout Preservation');
    expect(container.textContent).toContain('PDF 1.7');
  });

  it('renders presentation reflow and compatibility cards in French', async () => {
    await act(async () => {
      root.render(
        <PptxToPdfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Rendu vectoriel et préservation des diapositives');
    expect(container.textContent).toContain('PDF 1.7');
  });

  it('renders file metrics when a file is provided', async () => {
    const mockFile = new File(['PK\x03\x04 test'], 'presentation.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    Object.defineProperty(mockFile, 'size', { value: 2.4 * 1024 * 1024 });

    await act(async () => {
      root.render(
        <PptxToPdfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('Detected Format');
    expect(container.textContent).toContain('PowerPoint Presentation (.pptx)');
    expect(container.textContent).toContain('2.4 Mo');
    expect(container.textContent).toContain('High Fidelity');
  });

  it('never displays backend infrastructure details or leaks', async () => {
    const mockFile = new File(['PK\x03\x04 test'], 'presentation.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });

    await act(async () => {
      root.render(
        <PptxToPdfOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).not.toContain('LibreOffice');
    expect(container.textContent).not.toContain('Impress');
    expect(container.textContent).not.toContain('Python');
    expect(container.textContent).not.toContain('ProcessPool');
    expect(container.textContent).not.toContain('Oracle');
    expect(container.textContent).not.toContain('Docker');
    expect(container.textContent).not.toContain('PyMuPDF');
  });
});
