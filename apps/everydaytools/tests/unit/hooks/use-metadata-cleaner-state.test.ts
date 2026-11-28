import { describe, it, expect, vi, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useMetadataCleanerState } from '@/hooks/use-metadata-cleaner-state';
import * as inspector from '@/lib/metadata-inspector';

function renderStateHook(initialProps: { file: File | null; isFr: boolean }) {
  let hookState: ReturnType<typeof useMetadataCleanerState>;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);

  let currentProps = initialProps;

  function TestComponent({ props }: { props: { file: File | null; isFr: boolean } }) {
    hookState = useMetadataCleanerState(props);
    return null;
  }

  act(() => {
    root.render(React.createElement(TestComponent, { props: currentProps }));
  });

  return {
    get current() {
      return hookState;
    },
    rerender(newProps: { file: File | null; isFr: boolean }) {
      currentProps = newProps;
      act(() => {
        root.render(React.createElement(TestComponent, { props: currentProps }));
      });
    },
    unmount() {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('useMetadataCleanerState', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes with default clean state when file is null', () => {
    const hook = renderStateHook({ file: null, isFr: true });
    expect(hook.current.inspection).toBeNull();
    expect(hook.current.isInspecting).toBe(false);
    expect(hook.current.activeFilter).toBe('all');
    expect(hook.current.isNextActionOpen).toBe(false);
    expect(hook.current.targetFormat.name).toBe('Fichier');
    hook.unmount();
  });

  it('updates target format when a PDF file is passed', () => {
    const pdfFile = new File(['%PDF-1.4'], 'contract.pdf', { type: 'application/pdf' });
    const hook = renderStateHook({ file: pdfFile, isFr: true });

    expect(hook.current.targetFormat.name).toBe('PDF');
    expect(hook.current.targetFormat.extension).toBe('pdf');
    hook.unmount();
  });

  it('updates target format when an image file is passed', () => {
    const imgFile = new File(['data'], 'vacation.jpg', { type: 'image/jpeg' });
    const hook = renderStateHook({ file: imgFile, isFr: false });

    expect(hook.current.targetFormat.name).toBe('JPG');
    expect(hook.current.targetFormat.extension).toBe('jpg');
    hook.unmount();
  });

  it('toggles filter between all and sensitive', () => {
    const hook = renderStateHook({ file: null, isFr: true });
    expect(hook.current.activeFilter).toBe('all');

    act(() => {
      hook.current.setActiveFilter('sensitive');
    });
    expect(hook.current.activeFilter).toBe('sensitive');

    act(() => {
      hook.current.setActiveFilter('all');
    });
    expect(hook.current.activeFilter).toBe('all');
    hook.unmount();
  });

  it('toggles next action modal open state', () => {
    const hook = renderStateHook({ file: null, isFr: true });
    expect(hook.current.isNextActionOpen).toBe(false);

    act(() => {
      hook.current.setIsNextActionOpen(true);
    });
    expect(hook.current.isNextActionOpen).toBe(true);

    act(() => {
      hook.current.setIsNextActionOpen(false);
    });
    expect(hook.current.isNextActionOpen).toBe(false);
    hook.unmount();
  });

  it('runs live metadata inspection and populates visible tags', async () => {
    const mockInspection: inspector.InspectionResult = {
      totalTags: 2,
      sensitiveTagsCount: 1,
      pageCount: 1,
      tags: [
        { key: 'make', label: 'Make', value: 'Sony', isSensitive: false },
        { key: 'gps', label: 'GPS Coordinates', value: '48.85, 2.35', isSensitive: true },
      ],
    };

    vi.spyOn(inspector, 'inspectFileMetadata').mockResolvedValueOnce(mockInspection);

    const file = new File(['data'], 'test.jpg', { type: 'image/jpeg' });
    const hook = renderStateHook({ file, isFr: true });

    // Wait for async inspection resolution
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });

    expect(hook.current.inspection).toEqual(mockInspection);
    expect(hook.current.visibleTags).toHaveLength(2);

    act(() => {
      hook.current.setActiveFilter('sensitive');
    });
    expect(hook.current.visibleTags).toHaveLength(1);
    expect(hook.current.visibleTags[0].key).toBe('gps');

    hook.unmount();
  });

  it('resets state cleanly via resetState', () => {
    const hook = renderStateHook({ file: null, isFr: true });

    act(() => {
      hook.current.setActiveFilter('sensitive');
      hook.current.setIsNextActionOpen(true);
    });
    expect(hook.current.activeFilter).toBe('sensitive');
    expect(hook.current.isNextActionOpen).toBe(true);

    act(() => {
      hook.current.resetState();
    });
    expect(hook.current.activeFilter).toBe('all');
    expect(hook.current.isNextActionOpen).toBe(false);
    expect(hook.current.inspection).toBeNull();

    hook.unmount();
  });
});
