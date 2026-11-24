import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useUrlEncoderState } from '@/hooks/use-url-encoder-state';
import { urlEncoderEngine } from '@/engine/engines/url-encoder-engine';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 50));

describe('useUrlEncoderState', () => {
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
    vi.restoreAllMocks();
  });

  it('initializes in encode mode and computes output via urlEncoderEngine', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    expect(hook.mode).toBe('encode');
    expect(hook.input).toBe('');
    expect(hook.output).toBe('');

    await act(async () => {
      hook.handleUpdateInput('https://example.com/search?q=café');
      await flushPromises();
    });

    expect(hook.output).toBe('https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dcaf%C3%A9');
  });

  it('supports handleSwap to invert input and output with mode switch', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleUpdateInput('hello world');
      await flushPromises();
    });

    const encoded = hook.output;
    expect(encoded).toBe('hello%20world');

    await act(async () => {
      hook.handleSwap();
      await flushPromises();
    });

    expect(hook.mode).toBe('decode');
    expect(hook.input).toBe(encoded);
    expect(hook.output).toBe('hello world');
  });

  it('throttles rapid typing history updates', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleUpdateInput('h');
      hook.handleUpdateInput('he');
      hook.handleUpdateInput('hel');
      hook.handleUpdateInput('hell');
      hook.handleUpdateInput('hello');
      await flushPromises();
    });

    expect(hook.history.length).toBeLessThanOrEqual(2);
  });

  it('captures engine execution error gracefully', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    vi.spyOn(urlEncoderEngine, 'execute').mockRejectedValueOnce(
      new Error('Unexpected conversion failure')
    );

    await act(async () => {
      hook.handleUpdateInput('test failure');
      await flushPromises();
    });

    expect(hook.error).toContain('Unexpected conversion failure');
    expect(hook.output).toBe('');
  });

  it('supports removing query parameter through handleRemoveParam', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    await act(async () => {
      hook.handleUpdateInput('https://example.com/?utm_source=google&q=test');
      await flushPromises();
    });

    await act(async () => {
      hook.handleRemoveParam('utm_source');
      await flushPromises();
    });

    expect(hook.input).not.toContain('utm_source=google');
    expect(hook.input).toContain('q=test');
  });

  it('loads file content into input and single-encodes reactively without double-encoding', async () => {
    let hook!: ReturnType<typeof useUrlEncoderState>;
    function Harness() {
      hook = useUrlEncoderState(true);
      return null;
    }

    await act(async () => {
      root.render(React.createElement(Harness));
    });

    const file = new File(['https://example.com/search?q=test url'], 'urls.txt', {
      type: 'text/plain',
    });

    await act(async () => {
      await hook.handleFileUpload(file);
      await flushPromises();
    });

    expect(hook.input).toBe('https://example.com/search?q=test url');
    expect(hook.output).toBe('https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dtest%20url');
  });
});
