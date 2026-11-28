import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PaneActiveFileBadge } from '@workspace/ui/controls';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PaneActiveFileBadge (TDD RED Phase)', () => {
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

  it('renders active document strip with filename, formatted size, and remove button', async () => {
    const handleRemove = vi.fn();
    await act(async () => {
      root.render(
        React.createElement(PaneActiveFileBadge, {
          fileName: 'rapport-annuel-synthese-2026.txt',
          fileSize: 4096,
          onRemove: handleRemove,
          removeLabel: 'Retirer le fichier',
          isFr: true,
        })
      );
    });

    expect(container.textContent).toContain('rapport-annuel-synthese-2026.txt');
    expect(container.textContent).toContain('4 Ko');

    const removeBtn = container.querySelector('button');
    expect(removeBtn).toBeTruthy();
    expect(removeBtn?.getAttribute('aria-label') || removeBtn?.getAttribute('title')).toContain(
      'Retirer'
    );

    await act(async () => {
      removeBtn?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  it('accepts custom pre-formatted string for fileSize', async () => {
    const handleRemove = vi.fn();
    await act(async () => {
      root.render(
        React.createElement(PaneActiveFileBadge, {
          fileName: 'notes.md',
          fileSize: '1.2 Mo',
          onRemove: handleRemove,
        })
      );
    });

    expect(container.textContent).toContain('notes.md');
    expect(container.textContent).toContain('1.2 Mo');
  });
});
