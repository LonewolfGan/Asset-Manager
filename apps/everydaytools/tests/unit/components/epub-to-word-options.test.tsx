import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { EpubToWordOptionsComponent } from '@/components/epub-to-word/EpubToWordOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('EpubToWordOptionsComponent [TDD-Lock ECC]', () => {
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

  it('renders semantic reconstruction and compatibility cards in English', async () => {
    await act(async () => {
      root.render(
        <EpubToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Typographic Reflow & Word DOCX Synthesis');
    expect(container.textContent).toContain('OpenXML');
  });

  it('renders semantic reconstruction and compatibility cards in French', async () => {
    await act(async () => {
      root.render(
        <EpubToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Refusion typographique et synthèse Word DOCX');
    expect(container.textContent).toContain('OpenXML');
  });

  it('renders file metrics when a file is provided', async () => {
    const mockFile = new File(['PK\x03\x04 test'], 'roman.epub', {
      type: 'application/epub+zip',
    });
    Object.defineProperty(mockFile, 'size', { value: 1.5 * 1024 * 1024 });

    await act(async () => {
      root.render(
        <EpubToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('Detected Format');
    expect(container.textContent).toContain('EPUB E-Book (.epub)');
    expect(container.textContent).toContain('1.5 Mo');
    expect(container.textContent).toContain('High Fidelity');
  });

  it('never displays backend infrastructure details or leaks', async () => {
    const mockFile = new File(['PK\x03\x04 test'], 'roman.epub', {
      type: 'application/epub+zip',
    });

    await act(async () => {
      root.render(
        <EpubToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).not.toContain('LibreOffice');
    expect(container.textContent).not.toContain('Calibre');
    expect(container.textContent).not.toContain('Python');
    expect(container.textContent).not.toContain('ProcessPool');
    expect(container.textContent).not.toContain('Oracle');
    expect(container.textContent).not.toContain('Docker');
    expect(container.textContent).not.toContain('PyMuPDF');
  });
});
