import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { LocaleProvider } from '@/contexts/locale-context';
import { TooltipProvider } from '@/components/ui/tooltip';
import { HashResultsMatrix } from '@/components/hash-generator/HashResultsMatrix';

describe('HashResultsMatrix with HashAlgorithmPills (TDD RED Phase)', () => {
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

  const mockHashes = {
    'SHA-256': 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3',
    'SHA-512': 'ee26b0dd4af7e749aa1a8ee3c10ae9923f618980772e473f8819a5d4940e0db27ac185f8a0e1d5f84f88bc887fd67b143732c304cc5fa9ad8e6f57f50028a8ff',
    'SHA-384': '1111111111111111111111111111111111111111111111111111111111111111',
    'SHA-1': '2aae6c35c94fcfb415dbe95f408b9ce91ee846ed',
    'MD5': '5eb63bbbe01eeed093cb22bb8f5acdc3',
  };

  it('renders HashAlgorithmPills to filter hashes in HashResultsMatrix', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(HashResultsMatrix, {
              hashes: mockHashes,
              isCalculating: false,
              isUppercase: false,
              enableHmac: false,
              inputMode: 'text',
              compareResult: { matched: false },
            })
          )
        )
      );
    });

    const sha256Pill = container.querySelector('button[data-algorithm="SHA-256"]');
    expect(sha256Pill).not.toBeNull();

    // Zero redundant 'ALL' badge next to the filter label
    expect(container.querySelector('.font-mono.uppercase')).toBeNull();
    expect(container.textContent).not.toMatch(/Filter by algorithm\s*all\s*All|Filtrer par algorithme\s*all\s*Tous/i);

    // Zero arbitrary hex in matrix
    expect(container.innerHTML).not.toContain('#FF6B35');
  });

  it('does NOT render skeleton pulse on keystroke updates when hashes already exist (anti-blink)', async () => {
    await act(async () => {
      root.render(
        React.createElement(
          LocaleProvider,
          null,
          React.createElement(
            TooltipProvider,
            null,
            React.createElement(HashResultsMatrix, {
              hashes: mockHashes,
              isCalculating: true, // Calculating next keystroke!
              isUppercase: false,
              enableHmac: false,
              inputMode: 'text',
              compareResult: { matched: false },
            })
          )
        )
      );
    });

    // Zero animate-pulse skeletons when hashes already exist
    const pulses = container.querySelectorAll('.animate-pulse');
    expect(pulses.length).toBe(0);

    // Hash is still visibly rendered
    expect(container.textContent).toContain('a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3');
  });
});
