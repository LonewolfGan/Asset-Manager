import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PaneUploadTrigger } from '@workspace/ui/controls';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PaneUploadTrigger (TDD RED Phase)', () => {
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

  it('renders with accessible label, upload icon, and hidden file input', async () => {
    const handleFile = vi.fn();
    await act(async () => {
      root.render(
        React.createElement(PaneUploadTrigger, {
          onFileSelect: handleFile,
          label: 'Importer',
          accept: '.txt,.md,.json',
        })
      );
    });

    const labelElement = container.querySelector('label');
    expect(labelElement).toBeTruthy();
    expect(labelElement?.textContent).toContain('Importer');

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    expect(fileInput.accept).toBe('.txt,.md,.json');
    expect(fileInput.className).toContain('sr-only');

    const svgIcon = container.querySelector('svg');
    expect(svgIcon).toBeTruthy();
    // Monochrome contract: zero orange accent classes
    expect(svgIcon?.getAttribute('class')).not.toContain('text-[var(--accent');
    expect(svgIcon?.getAttribute('class')).not.toContain('f97316');
  });

  it('triggers onFileSelect when a file is chosen through input change', async () => {
    const handleFile = vi.fn();
    await act(async () => {
      root.render(
        React.createElement(PaneUploadTrigger, {
          onFileSelect: handleFile,
          label: 'Importer',
          accept: '.txt',
        })
      );
    });

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const dummyFile = new File(['hello world'], 'sample.txt', { type: 'text/plain' });

    Object.defineProperty(fileInput, 'files', {
      value: [dummyFile],
      writable: false,
    });

    await act(async () => {
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(handleFile).toHaveBeenCalledTimes(1);
    expect(handleFile).toHaveBeenCalledWith(dummyFile);
  });

  it('hides text label on mobile with hidden sm:inline to enable compact icon-only mode', async () => {
    await act(async () => {
      root.render(
        React.createElement(PaneUploadTrigger, {
          onFileSelect: vi.fn(),
          label: 'Importer',
        })
      );
    });

    const labelSpan = container.querySelector('label > span');
    expect(labelSpan).toBeTruthy();
    expect(labelSpan?.className).toContain('hidden');
    expect(labelSpan?.className).toContain('sm:inline');
    expect(labelSpan?.textContent).toBe('Importer');
  });
});
