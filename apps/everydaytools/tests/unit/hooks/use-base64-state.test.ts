import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useBase64State } from '@/hooks/use-base64-state';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('useBase64State', () => {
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

  it('initializes in encode mode and computes Base64 output reactively', async () => {
    let hook!: ReturnType<typeof useBase64State>;
    function Harness() {
      hook = useBase64State({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.mode).toBe('encode');
    expect(hook.input).toBe('');
    expect(hook.output).toBe('');

    await act(async () => {
      hook.handleInputChange('Hello World');
    });

    expect(hook.output).toBe('SGVsbG8gV29ybGQ=');
  });

  it('swaps encode and decode mode with input and output reversal', async () => {
    let hook!: ReturnType<typeof useBase64State>;
    function Harness() {
      hook = useBase64State({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleInputChange('Bonjour');
    });

    const encoded = hook.output;
    expect(encoded).toBeTruthy();

    await act(async () => {
      hook.handleSwap();
    });

    expect(hook.mode).toBe('decode');
    expect(hook.input).toBe(encoded);
    expect(hook.output).toBe('Bonjour');
  });

  it('throttles rapid typing so history does not flood', async () => {
    let hook!: ReturnType<typeof useBase64State>;
    function Harness() {
      hook = useBase64State({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleInputChange('a');
      hook.handleInputChange('ab');
      hook.handleInputChange('abc');
      hook.handleInputChange('abcd');
    });

    expect(hook.history.length).toBeLessThanOrEqual(2);
  });

  it('delegates handleDownload to downloadBlob from @/lib/download without <a> elements', async () => {
    const downloadModule = await import('@/lib/download');
    const downloadSpy = vi.spyOn(downloadModule, 'downloadBlob').mockImplementation(() => {});
    const createElementSpy = vi.spyOn(document, 'createElement');

    let hook!: ReturnType<typeof useBase64State>;
    function Harness() {
      hook = useBase64State({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleInputChange('Test Download');
    });

    await act(async () => {
      hook.handleDownload();
    });

    expect(downloadSpy).toHaveBeenCalled();
    const anchorCalls = createElementSpy.mock.calls.filter((call) => call[0] === 'a');
    expect(anchorCalls.length).toBe(0);

    downloadSpy.mockRestore();
    createElementSpy.mockRestore();
  });

  it('handles workspace clear and resets state', async () => {
    let hook!: ReturnType<typeof useBase64State>;
    function Harness() {
      hook = useBase64State({ isFr: true });
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleInputChange('Some content');
    });
    expect(hook.input).toBe('Some content');

    await act(async () => {
      hook.handleClear();
    });

    expect(hook.input).toBe('');
    expect(hook.output).toBe('');
    expect(hook.error).toBe('');
  });
});
