import { describe, it, expect, vi, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { useAiScrubberState } from '@/hooks/use-ai-scrubber-state';
import { setHandoffText, setHandoffFile, consumeHandoffText, consumeHandoffFile } from '@/lib/file-handoff';

function renderStateHook(isFr: boolean = true) {
  let hookState: ReturnType<typeof useAiScrubberState>;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);

  function TestComponent() {
    hookState = useAiScrubberState(isFr);
    return null;
  }

  act(() => {
    root.render(React.createElement(TestComponent));
  });

  return {
    get current() {
      return hookState;
    },
    unmount() {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('useAiScrubberState', () => {
  beforeEach(() => {
    consumeHandoffText();
    consumeHandoffFile();
    vi.restoreAllMocks();
  });

  it('initializes with default options and empty text state', () => {
    const hook = renderStateHook(true);
    expect(hook.current.inputText).toBe('');
    expect(hook.current.outputText).toBe('');
    expect(hook.current.optInvisibles).toBe(true);
    expect(hook.current.optEmDashes).toBe(true);
    expect(hook.current.optStylistic).toBe(true);
    expect(hook.current.optSymbols).toBe(true);
    expect(hook.current.optWhitespace).toBe(true);
    expect(hook.current.hasContent).toBe(false);
    expect(hook.current.hasResult).toBe(false);
    expect(hook.current.isProcessing).toBe(false);
    hook.unmount();
  });

  it('consumes and stages handoff text on mount', () => {
    setHandoffText('Texte transmis avec tiret — cadratin et ZWSP\u200B');
    const hook = renderStateHook(true);

    expect(hook.current.inputText).toBe('Texte transmis avec tiret — cadratin et ZWSP\u200B');
    expect(hook.current.hasContent).toBe(true);
    hook.unmount();
  });

  it('loads sample text in French and English properly', () => {
    const hookFr = renderStateHook(true);
    act(() => {
      hookFr.current.handleLoadSample();
    });
    expect(hookFr.current.inputText).toContain('Dans un monde');
    expect(hookFr.current.hasAnomalies).toBe(true);
    hookFr.unmount();

    const hookEn = renderStateHook(false);
    act(() => {
      hookEn.current.handleLoadSample();
    });
    expect(hookEn.current.inputText).toContain("In today's fast-paced world");
    expect(hookEn.current.hasAnomalies).toBe(true);
    hookEn.unmount();
  });

  it('handles clear and undo cycle', () => {
    const hook = renderStateHook(true);
    act(() => {
      hook.current.setInputText('Some text to scrub');
    });
    expect(hook.current.inputText).toBe('Some text to scrub');

    act(() => {
      hook.current.handleClear();
    });
    expect(hook.current.inputText).toBe('');

    act(() => {
      hook.current.handleUndo();
    });
    expect(hook.current.inputText).toBe('Some text to scrub');
    hook.unmount();
  });

  it('executes scrubbing workflow and sets outputText', async () => {
    const hook = renderStateHook(true);
    act(() => {
      hook.current.setInputText('Texte avec tiret — cadratin et ZWSP\u200B');
    });

    await act(async () => {
      await hook.current.handleScrub();
    });

    expect(hook.current.outputText).not.toContain('\u200B');
    expect(hook.current.outputText).not.toContain('—');
    expect(hook.current.hasResult).toBe(true);
    hook.unmount();
  });

  it('applies cleaned output back to input text', async () => {
    const hook = renderStateHook(true);
    act(() => {
      hook.current.setInputText('Tainted\u200B text');
    });

    await act(async () => {
      await hook.current.handleScrub();
    });
    expect(hook.current.outputText).toBe('Tainted text');

    act(() => {
      hook.current.handleApplyToInput();
    });
    expect(hook.current.inputText).toBe('Tainted text');
    expect(hook.current.outputText).toBe('');
    hook.unmount();
  });

  it('validates text length and rejects oversized inputs during handleScrub', async () => {
    const hook = renderStateHook(true);
    act(() => {
      hook.current.setInputText('a'.repeat(100_001));
    });

    await act(async () => {
      await hook.current.handleScrub();
    });

    expect(hook.current.outputText).toBe('');
    expect(hook.current.hasResult).toBe(false);
    hook.unmount();
  });

  it('rejects unsupported binary files dropped on input', () => {
    const hook = renderStateHook(true);
    const exeFile = new File(['binary'], 'malware.exe', { type: 'application/octet-stream' });
    const fakeEvent = {
      preventDefault: vi.fn(),
      dataTransfer: { files: [exeFile] },
    } as unknown as React.DragEvent;

    act(() => {
      hook.current.handleFileDrop(fakeEvent);
    });

    expect(hook.current.inputText).toBe('');
    hook.unmount();
  });
});
