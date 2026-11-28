import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { StudioActionDock } from '@workspace/ui/studio';

describe('StudioActionDock (TDD Phase RED -> GREEN)', () => {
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

  it('renders the segmented unified dock with primary and more actions buttons', async () => {
    const onPrimaryClick = vi.fn();
    const onMoreActionsClick = vi.fn();

    await act(async () => {
      root.render(
        <StudioActionDock
          primaryLabel="Télécharger"
          moreActionsLabel="Plus d'actions"
          onPrimaryClick={onPrimaryClick}
          onMoreActionsClick={onMoreActionsClick}
        />
      );
    });

    const primaryBtn = container.querySelector('[data-testid="studio-primary-action-btn"]') as HTMLButtonElement;
    const moreActionsBtn = container.querySelector('[data-testid="studio-more-actions-btn"]') as HTMLButtonElement;
    const divider = container.querySelector('[data-testid="studio-action-dock-divider"]');

    expect(primaryBtn).toBeTruthy();
    expect(moreActionsBtn).toBeTruthy();
    expect(divider).toBeTruthy();

    expect(primaryBtn.textContent).toContain('Télécharger');
    expect(moreActionsBtn.textContent).toContain("Plus d'actions");

    // Geometric contract: segmented edges & divider
    expect(primaryBtn.className).toContain('rounded-l-lg');
    expect(primaryBtn.className).toContain('rounded-r-none');
    expect(moreActionsBtn.className).toContain('rounded-r-lg');
    expect(moreActionsBtn.className).toContain('rounded-l-none');

    // Anti-slop: zero sparkles icon
    expect(container.innerHTML).not.toContain('sparkles');
    expect(container.innerHTML).not.toContain('Sparkles');
  });

  it('triggers onPrimaryClick on click', async () => {
    const onPrimaryClick = vi.fn();

    await act(async () => {
      root.render(
        <StudioActionDock
          primaryLabel="Appliquer"
          onPrimaryClick={onPrimaryClick}
        />
      );
    });

    const primaryBtn = container.querySelector('[data-testid="studio-primary-action-btn"]') as HTMLButtonElement;
    act(() => {
      primaryBtn.click();
    });

    expect(onPrimaryClick).toHaveBeenCalledTimes(1);
  });

  it('triggers onMoreActionsClick on click', async () => {
    const onMoreActionsClick = vi.fn();

    await act(async () => {
      root.render(
        <StudioActionDock
          onPrimaryClick={vi.fn()}
          onMoreActionsClick={onMoreActionsClick}
        />
      );
    });

    const moreActionsBtn = container.querySelector('[data-testid="studio-more-actions-btn"]') as HTMLButtonElement;
    act(() => {
      moreActionsBtn.click();
    });

    expect(onMoreActionsClick).toHaveBeenCalledTimes(1);
  });

  it('handles isProcessing state gracefully with spinner and disabled primary button', async () => {
    const onPrimaryClick = vi.fn();

    await act(async () => {
      root.render(
        <StudioActionDock
          primaryLabel="Télécharger"
          isProcessing={true}
          processingLabel="Traitement..."
          onPrimaryClick={onPrimaryClick}
        />
      );
    });

    const primaryBtn = container.querySelector('[data-testid="studio-primary-action-btn"]') as HTMLButtonElement;
    expect(primaryBtn.disabled).toBe(true);
    expect(primaryBtn.textContent).toContain('Traitement...');

    act(() => {
      primaryBtn.click();
    });
    expect(onPrimaryClick).not.toHaveBeenCalled();
  });

  it('disables both segments when disabled={true}', async () => {
    await act(async () => {
      root.render(
        <StudioActionDock
          disabled={true}
          onPrimaryClick={vi.fn()}
          onMoreActionsClick={vi.fn()}
        />
      );
    });

    const primaryBtn = container.querySelector('[data-testid="studio-primary-action-btn"]') as HTMLButtonElement;
    const moreActionsBtn = container.querySelector('[data-testid="studio-more-actions-btn"]') as HTMLButtonElement;

    expect(primaryBtn.disabled).toBe(true);
    expect(moreActionsBtn.disabled).toBe(true);
  });
});
