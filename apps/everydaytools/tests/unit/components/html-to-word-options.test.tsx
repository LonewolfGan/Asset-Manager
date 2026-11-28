import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { HtmlToWordOptionsComponent } from '@/components/html-to-word/HtmlToWordOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('HtmlToWordOptionsComponent [TDD-Lock ECC]', () => {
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
        <HtmlToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
        />
      );
    });

    expect(container.textContent).toContain('Semantic Word OpenXML (.docx) Reconstruction');
    expect(container.textContent).toContain('Office OpenXML (.docx)');
  });

  it('renders semantic reconstruction and compatibility cards in French', async () => {
    await act(async () => {
      root.render(
        <HtmlToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Reconstitution sémantique Word OpenXML (.docx)');
    expect(container.textContent).toContain('Office OpenXML (.docx)');
  });

  it('renders file metrics when a file is provided', async () => {
    const mockFile = new File(['<html><body>test</body></html>'], 'index.html', {
      type: 'text/html',
    });
    Object.defineProperty(mockFile, 'size', { value: 2048 });

    await act(async () => {
      root.render(
        <HtmlToWordOptionsComponent
          options={{}}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('Detected Format');
    expect(container.textContent).toContain('Document HTML (.html)');
    expect(container.textContent).toContain('2 Ko');
    expect(container.textContent).toContain('High Fidelity');
  });

  it('never displays backend infrastructure details or leaks', async () => {
    const mockFile = new File(['<html><body>test</body></html>'], 'index.html', {
      type: 'text/html',
    });

    await act(async () => {
      root.render(
        <HtmlToWordOptionsComponent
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
