import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { LocaleProvider } from '@/contexts/locale-context';
import { TooltipProvider } from '@/components/ui/tooltip';
import PasswordGenerator from '@/pages/password-generator';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PasswordGenerator with Modern Awwwards Architecture (TDD RED Phase)', () => {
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

  it('does not render the test existing password section', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PasswordGenerator)
          )
        )
      );
    });

    const toggleEye = container.querySelector('[data-testid="toggle-visibility"]');
    const testerText = Array.from(container.querySelectorAll('*')).find((el) =>
      el.textContent?.includes('Tester un mot de passe') || el.textContent?.includes('Test an existing password')
    );

    expect(toggleEye).toBeNull();
    expect(testerText).toBeUndefined();
  });

  it('does not render stray out-of-workflow handoff buttons', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PasswordGenerator)
          )
        )
      );
    });

    const hashBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Hacher') || b.textContent?.includes('Hash this password')
    );
    const qrBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('QR code') || b.textContent?.includes('Create QR code')
    );

    expect(hashBtn).toBeUndefined();
    expect(qrBtn).toBeUndefined();
  });

  it('does not render entropy, gpu attack badges, nor undo/redo history buttons', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PasswordGenerator)
          )
        )
      );
    });

    const entropyBadge = Array.from(container.querySelectorAll('span')).find((s) =>
      s.textContent?.includes('bits d\'entropie') || s.textContent?.includes('bits of entropy')
    );
    const gpuBadge = Array.from(container.querySelectorAll('span')).find((s) =>
      s.textContent?.includes('Attaque GPU') || s.textContent?.includes('GPU Attack')
    );
    const undoBtn = container.querySelector('button svg.lucide-undo-2');
    const redoBtn = container.querySelector('button svg.lucide-redo-2');

    expect(entropyBadge).toBeUndefined();
    expect(gpuBadge).toBeUndefined();
    expect(undoBtn).toBeNull();
    expect(redoBtn).toBeNull();
  });

  it('does not render any strength meter or status button in the hero stage', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PasswordGenerator)
          )
        )
      );
    });

    const meter = container.querySelector('[role="meter"]');
    const kbd = container.querySelector('button kbd');
    expect(meter).toBeNull();
    expect(kbd).toBeNull();
  });

  it('renders security presets bar with quick profile options', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PasswordGenerator)
          )
        )
      );
    });

    const pinPreset = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('PIN 4') || b.textContent?.includes('PIN 4-Digit')
    );
    expect(pinPreset).toBeDefined();
  });
});
