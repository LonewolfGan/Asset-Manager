import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FiltersViewport } from '@/components/image-filters/FiltersViewport';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('FiltersViewport Component (TDD)', () => {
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

  it('renders direct view cleanly without any floating compare button on the image', async () => {
    await act(async () => {
      root.render(
        React.createElement(FiltersViewport, {
          previewUrl: 'blob:mock-image',
          cssFilterString: 'grayscale(50%)',
          viewMode: 'direct',
          isHoldingOriginal: false,
          error: null,
          isFr: true,
        })
      );
    });

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('blob:mock-image');

    // No buttons inside the viewport container
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(0);
    expect(container.textContent).not.toContain('Maintenir pour comparer');
    expect(container.textContent).not.toContain('Hold to compare');
  });

  it('renders dot matrix background and error banner when error is provided', async () => {
    await act(async () => {
      root.render(
        React.createElement(FiltersViewport, {
          previewUrl: 'blob:mock-image',
          cssFilterString: 'sepia(30%)',
          viewMode: 'direct',
          isHoldingOriginal: false,
          error: 'Erreur de rendu photo',
          isFr: true,
        })
      );
    });

    // Check error banner
    expect(container.textContent).toContain('Erreur de rendu photo');

    // Check viewport container has dot pattern style
    const viewport = container.querySelector('.rounded-2xl') as HTMLElement;
    expect(viewport).not.toBeNull();
    expect(viewport.style.backgroundImage).toContain('radial-gradient');
  });
});
