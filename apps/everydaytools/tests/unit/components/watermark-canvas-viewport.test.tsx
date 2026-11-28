import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { WatermarkCanvasViewport } from '@/components/watermark-image/WatermarkCanvasViewport';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('WatermarkCanvasViewport Component', () => {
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

  it('renders canvas element cleanly without any floating hold overlay button', async () => {
    const canvasRef = { current: document.createElement('canvas') };
    const viewportContainerRef = { current: document.createElement('div') };

    await act(async () => {
      root.render(
        React.createElement(WatermarkCanvasViewport, {
          canvasRef,
          viewportContainerRef,
          error: null,
          isFr: true,
        })
      );
    });

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();

    // The obstructive floating overlay button must NOT exist on top of the image
    expect(container.textContent).not.toContain('Maintenir pour masquer');
    expect(container.textContent).not.toContain('Hold to hide');
    expect(container.textContent).not.toContain('Affichage sans filigrane');

    // Zero buttons inside the viewport container
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(0);
  });

  it('renders dot matrix background and error banner when error is provided', async () => {
    const canvasRef = { current: document.createElement('canvas') };
    const viewportContainerRef = { current: document.createElement('div') };

    await act(async () => {
      root.render(
        React.createElement(WatermarkCanvasViewport, {
          canvasRef,
          viewportContainerRef,
          error: 'Erreur de rendu canvas',
        })
      );
    });

    // Check error banner
    expect(container.textContent).toContain('Erreur de rendu canvas');

    // Check viewport container has dot pattern style
    const viewport = container.querySelector('.rounded-2xl') as HTMLElement;
    expect(viewport).not.toBeNull();
    expect(viewport.style.backgroundImage).toContain('radial-gradient');
  });
});
