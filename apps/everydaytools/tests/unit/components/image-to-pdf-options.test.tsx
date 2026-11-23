import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ImageToPdfOptionsComponent } from '@/components/image-to-pdf/ImageToPdfOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('ImageToPdfOptionsComponent', () => {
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

  it('renders fit to image and standard A4 buttons and handles click', () => {
    const onPageSizeChange = vi.fn();
    const onOrientationChange = vi.fn();
    const onMarginChange = vi.fn();
    const onOutputFilenameChange = vi.fn();

    act(() => {
      root.render(
        <ImageToPdfOptionsComponent
          pageSize="fit"
          onPageSizeChange={onPageSizeChange}
          orientation="auto"
          onOrientationChange={onOrientationChange}
          margin="none"
          onMarginChange={onMarginChange}
          outputFilename="test.pdf"
          onOutputFilenameChange={onOutputFilenameChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Format des pages');
    expect(container.textContent).toContain('Adapter à l’image');
    expect(container.textContent).toContain('Standard A4');

    const buttons = Array.from(container.querySelectorAll('button'));
    const a4Button = buttons.find((b) => b.textContent?.includes('Standard A4'));
    expect(a4Button).toBeDefined();

    act(() => {
      a4Button?.click();
    });
    expect(onPageSizeChange).toHaveBeenCalledWith('a4');
  });

  it('renders orientation and margin sub-options when A4 is selected', () => {
    const onPageSizeChange = vi.fn();
    const onOrientationChange = vi.fn();
    const onMarginChange = vi.fn();
    const onOutputFilenameChange = vi.fn();

    act(() => {
      root.render(
        <ImageToPdfOptionsComponent
          pageSize="a4"
          onPageSizeChange={onPageSizeChange}
          orientation="auto"
          onOrientationChange={onOrientationChange}
          margin="none"
          onMarginChange={onMarginChange}
          outputFilename="portfolio.pdf"
          onOutputFilenameChange={onOutputFilenameChange}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Orientation');
    expect(container.textContent).toContain('Margins');

    const buttons = Array.from(container.querySelectorAll('button'));
    const landscapeBtn = buttons.find((b) => b.textContent?.includes('Landscape'));
    expect(landscapeBtn).toBeDefined();

    act(() => {
      landscapeBtn?.click();
    });
    expect(onOrientationChange).toHaveBeenCalledWith('landscape');

    const smallMarginBtn = buttons.find((b) => b.textContent?.includes('Small'));
    expect(smallMarginBtn).toBeDefined();

    act(() => {
      smallMarginBtn?.click();
    });
    expect(onMarginChange).toHaveBeenCalledWith('small');
  });

  it('handles output filename change', () => {
    const onOutputFilenameChange = vi.fn();

    act(() => {
      root.render(
        <ImageToPdfOptionsComponent
          pageSize="fit"
          onPageSizeChange={vi.fn()}
          orientation="auto"
          onOrientationChange={vi.fn()}
          margin="none"
          onMarginChange={vi.fn()}
          outputFilename="original.pdf"
          onOutputFilenameChange={onOutputFilenameChange}
          isFr={true}
        />
      );
    });

    const input = container.querySelector('input[type="text"]') as HTMLInputElement;
    expect(input).not.toBeNull();

    act(() => {
      input.value = 'mon_album.pdf';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
});
