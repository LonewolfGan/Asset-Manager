import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useChecksumState, ChecksumWorkflow } from '@/hooks/use-checksum-state';
import { LocaleProvider } from '@/contexts/locale-context';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/analytics', () => ({
  trackToolUsed: vi.fn(),
  trackToolError: vi.fn(),
}));

let mockHandoffFile: File | null = null;
let mockHandoffText: string | null = null;

vi.mock('@/lib/file-handoff', () => ({
  consumeHandoffFile: () => {
    const file = mockHandoffFile;
    mockHandoffFile = null;
    return file;
  },
  consumeHandoffText: () => {
    const text = mockHandoffText;
    mockHandoffText = null;
    return text;
  },
}));

describe('useChecksumState', () => {
  let container: HTMLDivElement;
  let root: Root;
  let hookValue: ChecksumWorkflow;

  const TestConsumer: React.FC<{ isFr?: boolean }> = ({ isFr = true }) => {
    hookValue = useChecksumState(isFr);
    return null;
  };

  const renderComponent = async (isFr = true) => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(TestConsumer, { isFr })
        )
      );
    });
  };

  const mockFile = new File(['test content'], 'archive.zip', { type: 'application/zip' });

  beforeEach(() => {
    mockHandoffFile = null;
    mockHandoffText = null;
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

  it('initializes with default empty state', async () => {
    await renderComponent();
    expect(hookValue.file).toBeNull();
    expect(hookValue.hashes).toBeNull();
    expect(hookValue.isProcessing).toBe(false);
    expect(hookValue.error).toBeNull();
    expect(hookValue.expectedHash).toBe('');
    expect(hookValue.isDragging).toBe(false);
    expect(hookValue.copiedAll).toBe(false);
  });

  it('computes hashes when handleFileSelected is called', async () => {
    await renderComponent();

    await act(async () => {
      await hookValue.handleFileSelected(mockFile);
    });

    expect(hookValue.file).toBe(mockFile);
    expect(hookValue.hashes).not.toBeNull();
    expect(hookValue.hashes?.['SHA-256']).toBeDefined();
    expect(hookValue.hashes?.['MD5']).toBeDefined();
    expect(hookValue.isProcessing).toBe(false);
    expect(hookValue.error).toBeNull();
  });

  it('identifies matching hash when expectedHash matches SHA-256', async () => {
    await renderComponent();

    await act(async () => {
      await hookValue.handleFileSelected(mockFile);
    });

    const sha256 = hookValue.hashes?.['SHA-256'];
    expect(sha256).toBeDefined();

    act(() => {
      hookValue.setExpectedHash(sha256!);
    });

    expect(hookValue.matchedAlgo).toBe('SHA-256');
    expect(hookValue.isInvalidMatch).toBe(false);
  });

  it('flags isInvalidMatch when expectedHash length >= 8 but no algo matches', async () => {
    await renderComponent();

    await act(async () => {
      await hookValue.handleFileSelected(mockFile);
    });

    act(() => {
      hookValue.setExpectedHash('deadbeef12345678');
    });

    expect(hookValue.matchedAlgo).toBeNull();
    expect(hookValue.isInvalidMatch).toBe(true);
  });

  it('clears all state on handleReset', async () => {
    await renderComponent();

    await act(async () => {
      await hookValue.handleFileSelected(mockFile);
    });
    expect(hookValue.file).not.toBeNull();

    act(() => {
      hookValue.handleReset();
    });

    expect(hookValue.file).toBeNull();
    expect(hookValue.hashes).toBeNull();
    expect(hookValue.expectedHash).toBe('');
    expect(hookValue.error).toBeNull();
  });

  it('consumes handoff file and text automatically', async () => {
    mockHandoffText = 'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9';
    mockHandoffFile = mockFile;

    await renderComponent();

    expect(hookValue.expectedHash).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
    expect(hookValue.file).toBe(mockFile);
  });

  it('sets error on invalid empty file selection', async () => {
    const emptyFile = new File([], 'empty.bin');
    await renderComponent();

    await act(async () => {
      hookValue.handleFileSelected(emptyFile);
    });

    expect(hookValue.error).toContain('vide');
    expect(hookValue.hashes).toBeNull();
  });
});
