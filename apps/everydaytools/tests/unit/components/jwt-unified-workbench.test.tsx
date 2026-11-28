import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { JwtWorkbench } from '@/components/jwt-decoder/JwtWorkbench';
import { decodeJwt } from '@/lib/jwt-logic';
import { getJwtByteSize } from '@/lib/jwt-export-logic';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('JwtWorkbench Unified Architecture (TDD RED Phase)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    if (typeof Range !== 'undefined' && !Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({
          item: () => null,
          length: 0,
          [Symbol.iterator]: function* () {},
        } as any);
    }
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

  const sampleToken =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  const defaultProps = {
    isFr: true,
    tokenInput: sampleToken,
    hasToken: true,
    decoded: decodeJwt(sampleToken),
    stats: getJwtByteSize(sampleToken),
    isDragging: false,
    setIsDragging: vi.fn(),
    onUpdateToken: vi.fn(),
    onFileUpload: vi.fn(),
    copiedLabel: 'Copié !',
    verificationResult: {
      status: 'idle' as const,
      message: '',
    },
    secretKey: '',
    setSecretKey: vi.fn(),
    showSecret: false,
    setShowSecret: vi.fn(),
    isBase64Secret: false,
    setIsBase64Secret: vi.fn(),
    editorHeight: 560,
    onHeightChange: vi.fn(),
  };

  it('renders StudioWorkbenchSplit with native sourceUpload in header and zero orange accents', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtWorkbench, defaultProps)
        )
      );
    });

    const sourceHeader = container.querySelector('[data-testid="studio-source-header"]');
    expect(sourceHeader).toBeTruthy();
    expect(sourceHeader?.textContent).toContain('Jeton Encodé');

    const fileInput = sourceHeader?.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    expect(fileInput.accept).toContain('.jwt');

    // Strict Anti-Slop: zero orange accent class in the upload trigger
    expect(sourceHeader?.innerHTML).not.toContain('text-[var(--accent)]');
    expect(sourceHeader?.innerHTML).not.toContain('#FF6B35');
  });

  it('renders standardized workbench without interactive resize handle', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtWorkbench, defaultProps)
        )
      );
    });

    const resizeHandle = container.querySelector('[data-testid="studio-resize-handle"]');
    expect(resizeHandle).toBeNull();
  });

  it('renders native StudioMobileTabs with explicit contextual labels', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtWorkbench, defaultProps)
        )
      );
    });

    const mobileTabs = container.querySelector('[role="tablist"]');
    expect(mobileTabs).toBeTruthy();
    expect(mobileTabs?.textContent).toContain('Jeton encodé');
    expect(mobileTabs?.textContent).toContain('Jeton décodé');
  });

  it('has zero wrap buttons on both panes (anti-clutter simplification)', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtWorkbench, defaultProps)
        )
      );
    });

    const sourceWrap = container.querySelector('[data-testid="studio-source-wrap"]');
    const outputWrap = container.querySelector('[data-testid="studio-output-wrap"]');
    expect(sourceWrap).toBeNull();
    expect(outputWrap).toBeNull();
  });

  it('renders StudioCodeEditor in JwtInputPane with zero raw textareas', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(JwtWorkbench, defaultProps)
        )
      );
    });

    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);

    const editors = container.querySelectorAll('.cm-editor');
    expect(editors.length).toBeGreaterThanOrEqual(1);
  });
});
