import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';
import FlipRotateImage from '@/pages/flip-rotate-image';
import { FlipRotateWorkbench } from '@/components/flip-rotate/FlipRotateWorkbench';
import type { OutputFormat } from '@/lib/flip-rotate-format-logic';

vi.mock('wouter', () => ({
  useLocation: () => ['/flip-rotate-image', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/lib/download', () => ({
  downloadBlob: vi.fn(),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FlipRotateImage Modernized Page (TDD UI Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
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

  it('affiche la dropzone canonique au chargement initial avec les formats image acceptes', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <FlipRotateImage />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    const fileInput = container.querySelector('input[type="file"]');
    expect(fileInput).not.toBeNull();
    const accept = fileInput?.getAttribute('accept') ?? '';
    expect(accept).toContain('image/jpeg');
    expect(accept).toContain('image/png');
    expect(accept).toContain('image/webp');
    expect(accept).toContain('image/avif');

    expect(container.textContent).toMatch(/Flip & Rotate|Retourner & Pivoter/i);
  });

  it('affiche le titre et la description canoniques', async () => {
    await act(async () => {
      root.render(
        <LocaleProvider>
          <TooltipProvider>
            <FlipRotateImage />
          </TooltipProvider>
        </LocaleProvider>
      );
    });

    expect(container.textContent).toMatch(/Flip & Rotate Image|Retourner & Pivoter/i);
  });
});

describe('FlipRotateWorkbench Studio Controls (TDD Verification)', () => {
  let container: HTMLDivElement;
  let root: Root;
  const mockFile = new File(['mock'], 'test-image.png', { type: 'image/png' });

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

  it('affiche les controles StudioCommandBar, les boutons de rotation et de miroir', async () => {
    const onRotateLeft = vi.fn();
    const onRotateRight = vi.fn();
    const onRotate180 = vi.fn();
    const onToggleFlipH = vi.fn();
    const onToggleFlipV = vi.fn();
    const onDownload = vi.fn();

    await act(async () => {
      root.render(
        <TooltipProvider>
          <FlipRotateWorkbench
            file={mockFile}
            previewUrl="blob:mock-preview"
            imgRef={{ current: null }}
            currentDims={{ w: 800, h: 600, isSwapped: false }}
            rotation={0}
            flipH={false}
            flipV={false}
            outputFormat={'image/png' as OutputFormat}
            hasTransform={false}
            isDraggingRotation={false}
            isProcessing={false}
            error={null}
            isFr={true}
            onFullReset={vi.fn()}
            onRotateLeft={onRotateLeft}
            onRotateRight={onRotateRight}
            onRotate180={onRotate180}
            onToggleFlipH={onToggleFlipH}
            onToggleFlipV={onToggleFlipV}
            onFormatChange={vi.fn()}
            onResetTransform={vi.fn()}
            onDownload={onDownload}
            onRotatePointerDown={vi.fn()}
            onRotatePointerMove={vi.fn()}
            onRotatePointerUp={vi.fn()}
          />
        </TooltipProvider>
      );
    });

    expect(container.textContent).toContain('test-image.png');
    expect(container.textContent).toContain('-90°');
    expect(container.textContent).toContain('+90°');
    expect(container.textContent).toContain('180°');
    expect(container.textContent).toMatch(/Télécharger|Download/i);

    // Test des clics sur boutons de rotation
    const rotateLeftBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('-90°')
    );
    expect(rotateLeftBtn).toBeDefined();
    await act(async () => {
      rotateLeftBtn?.click();
    });
    expect(onRotateLeft).toHaveBeenCalledTimes(1);

    const rotateRightBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('+90°')
    );
    expect(rotateRightBtn).toBeDefined();
    await act(async () => {
      rotateRightBtn?.click();
    });
    expect(onRotateRight).toHaveBeenCalledTimes(1);

    const downloadBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      /Télécharger|Download/i.test(btn.textContent ?? '')
    );
    expect(downloadBtn).toBeDefined();
    await act(async () => {
      downloadBtn?.click();
    });
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});
