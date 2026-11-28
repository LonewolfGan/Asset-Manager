import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { RtfToPdfOptionsComponent } from '@/components/rtf-to-pdf/RtfToPdfOptions';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('RtfToPdfOptionsComponent [TDD-Lock ECC]', () => {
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

  it('renders PDF/A compliance toggle and responds to changes', async () => {
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <RtfToPdfOptionsComponent
          options={{ pdfa: false }}
          onChange={onChange}
          isFr={false}
        />
      );
    });

    const toggle = container.querySelector('#pdfa-toggle') as HTMLButtonElement;
    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-checked')).toBe('false');

    await act(async () => {
      toggle.click();
    });

    expect(onChange).toHaveBeenCalledWith({ pdfa: true });
  });

  it('renders French labels when isFr is true', async () => {
    const onChange = vi.fn();

    await act(async () => {
      root.render(
        <RtfToPdfOptionsComponent
          options={{ pdfa: false }}
          onChange={onChange}
          isFr={true}
        />
      );
    });

    expect(container.textContent).toContain('Conformité PDF/A-2b');
    expect(container.textContent).toContain('Archivage long terme');
  });

  it('displays document metadata when file is provided', async () => {
    const mockFile = new File(['{\\rtf1 test}'], 'document.rtf', {
      type: 'application/rtf',
    });
    Object.defineProperty(mockFile, 'size', { value: 2.5 * 1024 * 1024 });

    await act(async () => {
      root.render(
        <RtfToPdfOptionsComponent
          options={{ pdfa: false }}
          onChange={vi.fn()}
          isFr={false}
          file={mockFile}
        />
      );
    });

    expect(container.textContent).toContain('Rich Text Format (.rtf)');
    expect(container.textContent).toContain('2.5 Mo');
    expect(container.textContent).toContain('High Fidelity');
  });

  it('never displays backend infrastructure details or leaks', async () => {
    const mockFile = new File(['{\\rtf1 test}'], 'document.rtf', {
      type: 'application/rtf',
    });

    await act(async () => {
      root.render(
        <RtfToPdfOptionsComponent
          options={{ pdfa: false }}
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
  });
});
