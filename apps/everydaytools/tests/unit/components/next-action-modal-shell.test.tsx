import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { NextActionModalShell, type WorkflowActionItem } from '@/components/conversion/NextActionModalShell';

describe('NextActionModalShell (TDD)', () => {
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
    document.querySelectorAll('[data-radix-portal]').forEach((el) => el.remove());
  });

  const mockActions: WorkflowActionItem[] = [
    {
      id: 'action-1',
      shortTag: 'COMPRESS',
      tagColor: 'text-orange-500',
      title: 'Action 1',
      description: 'Desc 1',
      ctaText: 'Open 1',
      route: '/1',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-1">Graphic 1</div>,
      accentBorder: 'hover:border-orange-500',
      glowColor: '#FF6B35',
    },
    {
      id: 'action-2',
      shortTag: 'PROTECT',
      tagColor: 'text-blue-500',
      title: 'Action 2',
      description: 'Desc 2',
      ctaText: 'Open 2',
      route: '/2',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-2">Graphic 2</div>,
      accentBorder: 'hover:border-blue-500',
      glowColor: '#2563EB',
    },
    {
      id: 'action-3',
      shortTag: 'MERGE',
      tagColor: 'text-purple-500',
      title: 'Action 3',
      description: 'Desc 3',
      ctaText: 'Open 3',
      route: '/3',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-3">Graphic 3</div>,
      accentBorder: 'hover:border-purple-500',
      glowColor: '#8B5CF6',
    },
    {
      id: 'action-4',
      shortTag: 'SPLIT',
      tagColor: 'text-rose-500',
      title: 'Action 4',
      description: 'Desc 4',
      ctaText: 'Open 4',
      route: '/4',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-4">Graphic 4</div>,
      accentBorder: 'hover:border-rose-500',
      glowColor: '#F43F5E',
    },
    {
      id: 'action-5',
      shortTag: 'ROTATE',
      tagColor: 'text-cyan-500',
      title: 'Action 5',
      description: 'Desc 5',
      ctaText: 'Open 5',
      route: '/5',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-5">Graphic 5</div>,
      accentBorder: 'hover:border-cyan-500',
      glowColor: '#06B6D4',
    },
    {
      id: 'action-6',
      shortTag: 'PAGE_NUMBERS',
      tagColor: 'text-emerald-500',
      title: 'Action 6',
      description: 'Desc 6',
      ctaText: 'Open 6',
      route: '/6',
      supportsHandoff: true,
      graphic: <div data-testid="graphic-6">Graphic 6</div>,
      accentBorder: 'hover:border-emerald-500',
      glowColor: '#10B981',
    },
  ];

  it('renders floating external close button at bottom and triggers onClose', async () => {
    const handleClose = vi.fn();

    await act(async () => {
      root.render(
        <NextActionModalShell
          isOpen={true}
          onClose={handleClose}
          closeLabel="Fermer"
          actions={mockActions}
          onSelectAction={vi.fn()}
        />
      );
    });

    const closeBtn = document.querySelector('[data-testid="next-action-modal-floating-close-btn"]') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();
    expect(closeBtn.textContent).toContain('Fermer');

    await act(async () => {
      closeBtn.click();
    });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders all 6 cards with their unique graphics and colors', async () => {
    await act(async () => {
      root.render(
        <NextActionModalShell
          isOpen={true}
          onClose={vi.fn()}
          actions={mockActions}
          onSelectAction={vi.fn()}
        />
      );
    });

    expect(document.querySelector('[data-testid="graphic-1"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="graphic-2"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="graphic-3"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="graphic-4"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="graphic-5"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="graphic-6"]')).not.toBeNull();
  });
});
