import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { QrIconPickerModal } from '@/components/qr/QrIconPickerModal';
import { ICON_LIBRARY } from '@/lib/qr-icons';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('QrIconPickerModal UI Polish (TDD RED Phase)', () => {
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

  it('renders modal with neutral header icon, without overlapping icons count text, and with polished close button', async () => {
    await act(async () => {
      root.render(
        React.createElement(QrIconPickerModal, {
          isOpen: true,
          onOpenChange: vi.fn(),
          isFr: false,
          searchQuery: '',
          setSearchQuery: vi.fn(),
          category: 'all',
          setCategory: vi.fn(),
          icons: ICON_LIBRARY,
          activePresetId: null,
          onSelectIcon: vi.fn(),
        })
      );
    });

    // 1. Icon next to Vector Icon Library must NOT have accent / orange color
    const titleContainer = document.querySelector('[data-slot="dialog-title"], .text-base.font-semibold');
    expect(titleContainer).not.toBeNull();
    const layoutGridIcon = titleContainer?.querySelector('svg');
    expect(layoutGridIcon).not.toBeNull();
    expect(layoutGridIcon?.getAttribute('class')).not.toContain('text-[var(--accent)]');
    expect(layoutGridIcon?.getAttribute('class')).not.toContain('text-orange');

    // 2. The overlapping "{icons.length} icons" count text MUST be removed
    expect(document.body.textContent).not.toMatch(/\d+\s+icons/i);
    expect(document.body.textContent).not.toMatch(/\d+\s+icônes/i);

    // 3. The close button must be present and well-designed
    const closeBtn = document.querySelector('button[data-slot="dialog-close"], button.absolute.right-4.top-4');
    expect(closeBtn).not.toBeNull();
  });

  it('contains over 150 icons in the expanded icon library', () => {
    expect(ICON_LIBRARY.length).toBeGreaterThanOrEqual(150);
  });
});
