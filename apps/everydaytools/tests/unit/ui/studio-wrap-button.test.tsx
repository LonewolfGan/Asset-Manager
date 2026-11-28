import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { StudioWrapButton } from '@workspace/ui/workspace';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('StudioWrapButton (Option 2 Latched Key)', () => {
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

  it('renders dynamic icon swap: MoveRight when unwrapped and CornerDownLeft when wrapped', async () => {
    const handleToggle = vi.fn();

    // Unwrapped state
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: handleToggle, label: 'Wrap' }}
        />
      );
    });

    let svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.classList.contains('lucide-move-right')).toBe(true);
    expect(svg?.classList.contains('lucide-corner-down-left')).toBe(false);

    // Wrapped state
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: true, onToggle: handleToggle, label: 'Wrap' }}
        />
      );
    });

    svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.classList.contains('lucide-corner-down-left')).toBe(true);
    expect(svg?.classList.contains('lucide-move-right')).toBe(false);
  });

  it('applies simple lightweight styling matching PaneUploadTrigger without heavy background', async () => {
    const handleToggle = vi.fn();

    // Unwrapped state: transparent neutral
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: handleToggle, label: 'Wrap' }}
        />
      );
    });

    let button = container.querySelector('button') as HTMLButtonElement;
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('text-zinc-600');
    expect(button.className).not.toContain('bg-zinc-950');

    // Wrapped state: subtle soft active tint matching header, no heavy opaque button background
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: true, onToggle: handleToggle, label: 'Wrap' }}
        />
      );
    });

    button = container.querySelector('button') as HTMLButtonElement;
    expect(button.className).toContain('text-zinc-950');
    expect(button.className).toContain('font-semibold');
    expect(button.className).not.toContain('bg-zinc-950');
  });

  it('renders dynamic text: Wrap inactif when unwrapped and Wrap actif when wrapped', async () => {
    const handleToggle = vi.fn();

    // Unwrapped state
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: handleToggle }}
          isFr={true}
        />
      );
    });

    let button = container.querySelector('button');
    expect(button?.textContent).toBe('Wrap inactif');

    // Wrapped state
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: true, onToggle: handleToggle }}
          isFr={true}
        />
      );
    });

    button = container.querySelector('button');
    expect(button?.textContent).toBe('Wrap actif');
  });

  it('renders strictly English text in English mode even if legacy French label was passed', async () => {
    const handleToggle = vi.fn();

    // Unwrapped state in English mode with legacy French label
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: handleToggle, label: 'Retour à la ligne' }}
          isFr={false}
        />
      );
    });

    let button = container.querySelector('button');
    expect(button?.textContent).toBe('Wrap: Off');
    expect(button?.textContent).not.toContain('Retour');

    // Wrapped state in English mode
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: true, onToggle: handleToggle, label: 'Retour à la ligne' }}
          isFr={false}
        />
      );
    });

    button = container.querySelector('button');
    expect(button?.textContent).toBe('Wrap: On');
    expect(button?.textContent).not.toContain('Retour');
  });

  it('toggles wrap on click and handles active:scale-[0.98]', async () => {
    const handleToggle = vi.fn();

    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: handleToggle, label: 'Wrap' }}
        />
      );
    });

    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button.className).toContain('active:scale-[0.98]');

    await act(async () => {
      button.click();
    });

    expect(handleToggle).toHaveBeenCalledWith(true);
  });

  it('hides text label on mobile with hidden sm:inline to enable compact icon-only mode', async () => {
    await act(async () => {
      root.render(
        <StudioWrapButton
          wrap={{ wrapped: false, onToggle: vi.fn() }}
        />
      );
    });

    const textSpan = container.querySelector('button > span');
    expect(textSpan).toBeTruthy();
    expect(textSpan?.className).toContain('hidden');
    expect(textSpan?.className).toContain('sm:inline');
  });
});
