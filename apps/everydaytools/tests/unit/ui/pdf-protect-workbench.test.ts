import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { PdfProtectWorkbench } from '@/components/pdf-protect/PdfProtectWorkbench';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LocaleProvider } from '@/contexts/locale-context';

describe('PdfProtectWorkbench integration with @workspace/ui (TDD)', () => {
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

  const sampleFile = new File(['mock-pdf-bytes'], 'secret.pdf', { type: 'application/pdf' });

  const renderWorkbench = async (props: Partial<Parameters<typeof PdfProtectWorkbench>[0]> = {}) => {
    const defaultProps = {
      file: sampleFile,
      isProcessing: false,
      userPassword: 'password123',
      ownerPassword: '',
      showUserPassword: false,
      showOwnerPassword: false,
      showAdvanced: false,
      allowPrinting: true,
      allowCopying: false,
      allowModifying: false,
      passwordError: null,
      strength: null,
      passwordInputRef: { current: null },
      onReset: vi.fn(),
      onConvert: vi.fn(),
      onUserPasswordChange: vi.fn(),
      onOwnerPasswordChange: vi.fn(),
      onToggleShowUserPassword: vi.fn(),
      onToggleShowOwnerPassword: vi.fn(),
      onToggleShowAdvanced: vi.fn(),
      onToggleAllowPrinting: vi.fn(),
      onToggleAllowCopying: vi.fn(),
      onToggleAllowModifying: vi.fn(),
      onGeneratePassword: vi.fn(),
      ...props,
    };

    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(PdfProtectWorkbench, defaultProps)
          )
        )
      );
    });

    return defaultProps;
  };

  it('renders StudioCommandBar with file metadata and protect action button', async () => {
    await renderWorkbench();

    expect(container.textContent).toContain('secret.pdf');
    const actionBtn = container.querySelector('button[data-testid="studio-primary-action-btn"]');
    expect(actionBtn).not.toBeNull();
    expect(actionBtn?.textContent).toContain('Protéger');
  });

  it('triggers onReset when reset button is clicked', async () => {
    const onReset = vi.fn();
    await renderWorkbench({ onReset });

    const resetBtn = container.querySelector('button[data-testid="studio-reset-btn"]') as HTMLButtonElement;
    expect(resetBtn).not.toBeNull();

    act(() => {
      resetBtn.click();
    });

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('triggers onConvert when primary action button is clicked', async () => {
    const onConvert = vi.fn();
    await renderWorkbench({ onConvert });

    const actionBtn = container.querySelector('button[data-testid="studio-primary-action-btn"]') as HTMLButtonElement;
    expect(actionBtn).not.toBeNull();

    act(() => {
      actionBtn.click();
    });

    expect(onConvert).toHaveBeenCalledTimes(1);
  });

  it('renders PasswordSecureField with toggle visibility and generate button', async () => {
    const onGeneratePassword = vi.fn();
    await renderWorkbench({ onGeneratePassword });

    const toggleBtn = container.querySelector('button[data-testid="toggle-visibility"]');
    expect(toggleBtn).not.toBeNull();

    const generateBtn = container.querySelector('button[data-testid="generate-password"]') as HTMLButtonElement;
    expect(generateBtn).not.toBeNull();

    act(() => {
      generateBtn.click();
    });

    expect(onGeneratePassword).toHaveBeenCalled();
  });

  it('renders PdfProtectSecurityStage without redundant header and with live restrictions matrix', async () => {
    await renderWorkbench({
      allowPrinting: false,
      allowCopying: true,
      allowModifying: false,
    });

    expect(container.textContent).not.toContain('AES-256 · ISO 32000-1');
    expect(container.textContent).toContain('Statut des restrictions lecteurs');
    expect(container.textContent).toContain('Impression');
    expect(container.textContent).toContain('Copie de texte');
    expect(container.textContent).toContain('Modification');
  });

  it('adapts padlock color to password strength dynamically', async () => {
    // 1. Weak password
    await renderWorkbench({
      userPassword: '123',
      strength: { score: 1, label: 'weak', textFr: 'Faible', textEn: 'Weak' },
    });

    const lockIcon = container.querySelector('[data-testid="security-lock-icon"]');
    expect(lockIcon).not.toBeNull();
    expect(lockIcon?.className).toContain('text-rose-600');

    // 2. Strong password
    await renderWorkbench({
      userPassword: 'StrongPassword!2026',
      strength: { score: 4, label: 'strong', textFr: 'Fort', textEn: 'Strong' },
    });

    const strongLockIcon = container.querySelector('[data-testid="security-lock-icon"]');
    expect(strongLockIcon?.className).toContain('text-emerald-600');
  });

  it('renders dedicated security shield icons instead of plain dots in the strength badge and uses green for good', async () => {
    // 1. Weak password -> ShieldAlert icon
    await renderWorkbench({
      userPassword: '123',
      strength: { score: 1, label: 'weak', textFr: 'Faible', textEn: 'Weak' },
    });

    const weakBadgeIcon = container.querySelector('[data-testid="security-badge-icon"]');
    expect(weakBadgeIcon).not.toBeNull();
    expect(weakBadgeIcon?.getAttribute('data-icon')).toBe('shield-alert');

    // 2. Fair / Medium password -> Shield icon with amber
    await renderWorkbench({
      userPassword: 'Password123',
      strength: { score: 2, label: 'Moyen', textFr: 'Moyen', textEn: 'Fair', color: 'bg-amber-500' },
    });

    const fairBadgeIcon = container.querySelector('[data-testid="security-badge-icon"]');
    expect(fairBadgeIcon).not.toBeNull();
    expect(fairBadgeIcon?.getAttribute('data-icon')).toBe('shield');
    const fairLockIcon = container.querySelector('[data-testid="security-lock-icon"]');
    expect(fairLockIcon?.className).toContain('text-amber-600');

    // 3. Good password -> ShieldCheck icon with emerald/green (never blue/sky)
    await renderWorkbench({
      userPassword: 'GoodPassword123',
      strength: { score: 3, label: 'good', textFr: 'Bon', textEn: 'Good' },
    });

    const goodBadgeIcon = container.querySelector('[data-testid="security-badge-icon"]');
    expect(goodBadgeIcon).not.toBeNull();
    expect(goodBadgeIcon?.getAttribute('data-icon')).toBe('shield-check');
    const goodLockIcon = container.querySelector('[data-testid="security-lock-icon"]');
    expect(goodLockIcon?.className).toContain('text-emerald-600');
    expect(goodLockIcon?.className).not.toContain('text-sky');

    // 4. Strong password -> BadgeCheck icon
    await renderWorkbench({
      userPassword: 'VeryStrongPassword!2026',
      strength: { score: 4, label: 'strong', textFr: 'Fort', textEn: 'Strong' },
    });

    const strongBadgeIcon = container.querySelector('[data-testid="security-badge-icon"]');
    expect(strongBadgeIcon).not.toBeNull();
    expect(strongBadgeIcon?.getAttribute('data-icon')).toBe('badge-check');
    const strongLockIcon = container.querySelector('[data-testid="security-lock-icon"]');
    expect(strongLockIcon?.className).toContain('ring-2');
  });

  it('renders master password note cleanly without an enclosing box', async () => {
    await renderWorkbench({
      ownerPassword: 'masterSecretPassword123',
    });

    const masterKeyNote = container.querySelector('[data-testid="master-key-status"]');
    expect(masterKeyNote).not.toBeNull();
    // Must NOT be wrapped in a card/box with background or border
    expect(masterKeyNote?.className).not.toMatch(/bg-zinc-50|border|rounded-lg/);
    expect(masterKeyNote?.textContent).toContain('Clé maître');
  });

  it('triggers onOpenMoreActions when more actions button in StudioActionDock is clicked', async () => {
    const onOpenMoreActions = vi.fn();
    await renderWorkbench({ onOpenMoreActions });

    const moreBtn = container.querySelector('button[data-testid="studio-more-actions-btn"]') as HTMLButtonElement;
    expect(moreBtn).not.toBeNull();

    act(() => {
      moreBtn.click();
    });

    expect(onOpenMoreActions).toHaveBeenCalledTimes(1);
  });
});
