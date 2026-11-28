import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PasswordSecureField } from '@workspace/ui';
import { TooltipProvider } from '@/components/ui/tooltip';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('PasswordSecureField (TDD RED Phase)', () => {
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

  const renderComponent = async (props: any) => {
    await act(async () => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(PasswordSecureField, props)
        )
      );
    });
  };

  it('renders input with password type and toggles visibility on eye click', async () => {
    await renderComponent({
      value: 'secret123',
      onChange: vi.fn(),
      label: 'Mot de passe',
      isFr: true,
    });

    const input = container.querySelector('input') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.type).toBe('password');
    expect(input.value).toBe('secret123');

    const toggleBtn = container.querySelector('button[data-testid="toggle-visibility"]') as HTMLButtonElement;
    expect(toggleBtn).not.toBeNull();

    act(() => {
      toggleBtn.click();
    });

    expect(input.type).toBe('text');

    act(() => {
      toggleBtn.click();
    });

    expect(input.type).toBe('password');
  });

  it('renders strength meter when showStrength is true', async () => {
    await renderComponent({
      value: 'VerySecureP@ssw0rd!2026',
      onChange: vi.fn(),
      showStrength: true,
      isFr: true,
    });

    const strengthIndicator = container.querySelector('[data-testid="password-strength"]');
    expect(strengthIndicator).not.toBeNull();
    expect(strengthIndicator?.textContent?.toLowerCase()).toMatch(/fort|strong/);
  });

  it('invokes onGenerate callback or emits password when generate button is clicked', async () => {
    const handleGenerate = vi.fn();
    await renderComponent({
      value: '',
      onChange: vi.fn(),
      allowGenerate: true,
      onGenerate: handleGenerate,
      isFr: true,
    });

    const generateBtn = container.querySelector('button[data-testid="generate-password"]') as HTMLButtonElement;
    expect(generateBtn).not.toBeNull();

    act(() => {
      generateBtn.click();
    });

    expect(handleGenerate).toHaveBeenCalled();
  });

  it('renders required label with neutral asterisk and without garish color', async () => {
    await renderComponent({
      value: '',
      onChange: vi.fn(),
      label: 'Mot de passe d\'accès',
      required: true,
      isFr: true,
    });

    // Verify label exists
    const label = container.querySelector('label');
    expect(label).not.toBeNull();
    // Must contain the required asterisk
    expect(label?.textContent).toContain('*');
    const asterisk = container.querySelector('[data-testid="required-indicator"]');
    expect(asterisk).not.toBeNull();
    // Must have neutral muted color and NOT garish hardcoded orange
    expect(asterisk?.className).toContain('text-zinc-400');
    expect(label?.innerHTML).not.toContain('text-[#FF6B35]');
  });

  it('omits asterisk indicator when required is false or omitted', async () => {
    await renderComponent({
      value: '',
      onChange: vi.fn(),
      label: 'Mot de passe facultatif',
      required: false,
      isFr: true,
    });

    const asterisk = container.querySelector('[data-testid="required-indicator"]');
    expect(asterisk).toBeNull();
  });

  it('associates label with input programmatically via htmlFor and id', async () => {
    await renderComponent({
      value: '',
      onChange: vi.fn(),
      label: 'Mot de passe d\'accès',
      id: 'custom-password-id',
      isFr: true,
    });

    const label = container.querySelector('label');
    const input = container.querySelector('input');
    expect(label?.getAttribute('for')).toBe('custom-password-id');
    expect(input?.id).toBe('custom-password-id');
  });

  it('places key/generate button on the left with adequate left padding to avoid overlap', async () => {
    await renderComponent({
      value: '',
      onChange: vi.fn(),
      allowGenerate: true,
      isFr: true,
    });

    const input = container.querySelector('input') as HTMLInputElement;
    const generateBtn = container.querySelector('button[data-testid="generate-password"]') as HTMLButtonElement;
    expect(input).not.toBeNull();
    expect(generateBtn).not.toBeNull();

    // The generate button must be positioned on the left
    const leftContainer = generateBtn.closest('.left-2, [style*="left: 0.5rem"]');
    expect(leftContainer).not.toBeNull();

    // Must have adequate left padding (pl-9 or pl-10) to keep placeholder clear of key icon
    expect(input.className).toMatch(/pl-(9|10)/);
  });

  it('places toggle-visibility and copy buttons on the right with adequate right padding', async () => {
    await renderComponent({
      value: 'currentPassword123',
      onChange: vi.fn(),
      allowCopy: true,
      isFr: true,
    });

    const input = container.querySelector('input') as HTMLInputElement;
    const copyBtn = container.querySelector('button[data-testid="copy-password"]') as HTMLButtonElement;
    const toggleBtn = container.querySelector('button[data-testid="toggle-visibility"]') as HTMLButtonElement;
    expect(input).not.toBeNull();
    expect(copyBtn).not.toBeNull();
    expect(toggleBtn).not.toBeNull();

    // Action buttons must be in the right container
    const rightContainer = toggleBtn.closest('.right-2, [style*="right: 0.5rem"]');
    expect(rightContainer).not.toBeNull();

    // Must have adequate right padding (pr-10 or pr-20)
    expect(input.className).toMatch(/pr-(10|16|20)/);
  });
});
