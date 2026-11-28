import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  PptxToImagesOptionsComponent,
  type PptxToImagesOptionsProps,
} from '@/components/pptx-to-images/PptxToImagesOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PptxToImagesOptionsComponent [TDD RED/GREEN]', () => {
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

  it('renders format selector (PNG / JPG) and triggers onChange', async () => {
    const handleChange = vi.fn();
    const props: PptxToImagesOptionsProps = {
      options: { format: 'png', dpi: 150 },
      onChange: handleChange,
      isFr: false,
    };

    await act(async () => {
      root.render(<PptxToImagesOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('PNG');
    expect(container.textContent).toContain('JPG');

    const buttons = Array.from(container.querySelectorAll('button'));
    const jpgBtn = buttons.find((b) => b.textContent?.trim() === 'JPG');
    expect(jpgBtn).toBeDefined();

    await act(async () => {
      jpgBtn?.click();
    });

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'jpeg' })
    );
  });

  it('renders DPI toggle (150 / 300) and triggers onChange', async () => {
    const handleChange = vi.fn();
    const props: PptxToImagesOptionsProps = {
      options: { format: 'png', dpi: 150 },
      onChange: handleChange,
      isFr: false,
    };

    await act(async () => {
      root.render(<PptxToImagesOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('150 DPI');
    expect(container.textContent).toContain('300 DPI');

    const buttons = Array.from(container.querySelectorAll('button'));
    const dpi300Btn = buttons.find((b) => b.textContent?.trim() === '300 DPI');
    expect(dpi300Btn).toBeDefined();

    await act(async () => {
      dpi300Btn?.click();
    });

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ dpi: 300 })
    );
  });

  it('renders document metadata when file is provided', async () => {
    const file = new File(['PK\x03\x04 dummy content'], 'pitch_deck.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    Object.defineProperty(file, 'size', { value: 1024 * 1024 * 2 });

    const props: PptxToImagesOptionsProps = {
      options: { format: 'png', dpi: 150 },
      onChange: vi.fn(),
      isFr: true,
      file,
    };

    await act(async () => {
      root.render(<PptxToImagesOptionsComponent {...props} />);
    });

    expect(container.textContent).toContain('pitch_deck.pptx');
    expect(container.textContent).toContain('2 Mo');
  });

  it('has zero infrastructure leaks in text copy', async () => {
    const props: PptxToImagesOptionsProps = {
      options: { format: 'png', dpi: 150 },
      onChange: vi.fn(),
      isFr: true,
    };

    await act(async () => {
      root.render(<PptxToImagesOptionsComponent {...props} />);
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
