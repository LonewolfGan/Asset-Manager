import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import BackgroundRemoverPage from '@/pages/background-remover';

vi.mock('wouter', () => ({
  useLocation: () => ['/background-remover', vi.fn()],
  Link: ({ children, href }: any) => React.createElement('a', { href }, children),
}));

vi.mock('@/hooks/use-locale', () => ({
  useLocale: () => ({
    t: {
      nav: {
        breadcrumb: {
          home: 'Accueil',
          image: 'Images',
        },
      },
      tools: {
        'background-remover': {
          title: "Supprimer l'arrière-plan",
          description: 'Détourage automatique haute précision avec transparence PNG.',
        },
      },
    },
    isFr: true,
    locale: 'FR',
  }),
}));

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

describe('BackgroundRemoverPage UI TDD', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    globalThis.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('renders Scene 1 (ConversionDropzone) when queue is empty', () => {
    act(() => {
      root.render(
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(BackgroundRemoverPage)
        )
      );
    });

    const dropzone = container.querySelector('[data-testid="dropzone-root"], input[type="file"]');
    expect(dropzone).not.toBeNull();
    expect(container.textContent).toContain("Supprimer l'arrière-plan");
  });
});
