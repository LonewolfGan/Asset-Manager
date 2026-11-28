import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  PdfToPptxOptionsComponent,
  type PdfToPptxOptionsProps,
} from '@/components/pdf-to-pptx/PdfToPptxOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PdfToPptxOptionsComponent [TDD RED/GREEN]', () => {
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

  it('renders semantic restoration information in English', async () => {
    const props: PdfToPptxOptionsProps = {
      options: {},
      onChange: vi.fn(),
      isFr: false,
    };

    await act(async () => {
      root.render(<PdfToPptxOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('Editable Text Boxes');
    expect(container.textContent).toContain('PowerPoint');
  });

  it('renders semantic restoration information in French', async () => {
    const props: PdfToPptxOptionsProps = {
      options: {},
      onChange: vi.fn(),
      isFr: true,
    };

    await act(async () => {
      root.render(<PdfToPptxOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('boîtes de texte 100% éditables');
    expect(container.textContent).toContain('PowerPoint');
  });

  it('renders document metadata when file is provided', async () => {
    const file = new File(['%PDF-1.4 dummy content'], 'company_presentation.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(file, 'size', { value: 1024 * 1024 * 3.5 });

    const props: PdfToPptxOptionsProps = {
      options: {},
      onChange: vi.fn(),
      isFr: true,
      file,
    };

    await act(async () => {
      root.render(<PdfToPptxOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('company_presentation.pdf');
    expect(container.textContent).toContain('3.5 Mo');
  });

  it('has zero infrastructure leaks in text copy', async () => {
    const props: PdfToPptxOptionsProps = {
      options: {},
      onChange: vi.fn(),
      isFr: true,
    };

    await act(async () => {
      root.render(<PdfToPptxOptionsComponent {...props} />);
    });

    const text = container.textContent?.toLowerCase() || '';

    expect(text).not.toContain('libreoffice');
    expect(text).not.toContain('soffice');
    expect(text).not.toContain('impress');
    expect(text).not.toContain('python');
    expect(text).not.toContain('pymupdf');
    expect(text).not.toContain('fitz');
    expect(text).not.toContain('docker');
    expect(text).not.toContain('oracle');
  });
});
