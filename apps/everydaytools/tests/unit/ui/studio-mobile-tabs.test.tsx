import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { StudioMobileTabs } from '@workspace/ui/workspace';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('StudioMobileTabs (TDD RED Phase)', () => {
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

  it('renders tablist with source and output tabs and switches on click', async () => {
    const handleTabChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(StudioMobileTabs, {
          activeTab: 'source',
          onTabChange: handleTabChange,
          sourceLabel: 'Entrée',
          outputLabel: 'Résultat',
          isFr: true,
        })
      );
    });

    const tablist = container.querySelector('[role="tablist"]');
    expect(tablist).toBeTruthy();

    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(2);
    expect(tabs[0].textContent).toContain('Entrée');
    expect(tabs[1].textContent).toContain('Résultat');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');

    // Click output tab
    await act(async () => {
      (tabs[1] as HTMLButtonElement).click();
    });

    expect(handleTabChange).toHaveBeenCalledWith('output');
  });

  it('displays optional count or metrics badges in tabs', async () => {
    await act(async () => {
      root.render(
        React.createElement(StudioMobileTabs, {
          activeTab: 'output',
          onTabChange: vi.fn(),
          sourceBadge: '1.2 Ko',
          outputBadge: 'OK',
          isFr: true,
        })
      );
    });

    expect(container.textContent).toContain('1.2 Ko');
    expect(container.textContent).toContain('OK');
  });
});
