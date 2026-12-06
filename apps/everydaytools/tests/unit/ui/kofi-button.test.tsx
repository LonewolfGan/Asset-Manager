import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { SITE_CONFIG } from '@/config/site.config';
import { KofiButton } from '@/components/KofiButton';
import TopNav from '@/components/TopNav';
import Footer from '@/components/Footer';
import { LocaleProvider } from '@/contexts/locale-context';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as any;
}

describe('Ko-fi Integration Suite (Header Official Badge / Mobile Cup & Footer Red Badge)', () => {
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

  it('renders header Ko-fi button with security attributes and official link', async () => {
    await act(async () => {
      root.render(<KofiButton />);
    });

    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe(SITE_CONFIG.social.kofiUrl);
    expect(link!.getAttribute('target')).toBe('_blank');
    expect(link!.getAttribute('rel')).toContain('noopener');
    expect(link!.getAttribute('rel')).toContain('noreferrer');
  });

  it('renders official badge on desktop and official cup vector on mobile', async () => {
    await act(async () => {
      root.render(<KofiButton />);
    });

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toBe('https://storage.ko-fi.com/cdn/kofi6.png?v=6');
    expect(img!.className).toContain('hidden');
    expect(img!.className).toContain('sm:inline-block');

    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 241 194');
  });

  it('renders full badge when forceFull is true (sidebar mode)', async () => {
    await act(async () => {
      root.render(<KofiButton forceFull={true} />);
    });

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toBe('https://storage.ko-fi.com/cdn/kofi6.png?v=6');
    expect(container.querySelector('svg')).toBeNull();
  });

  it('verifies TopNav integrates responsive header Ko-fi button', async () => {
    await act(async () => {
      root.render(
        React.createElement(LocaleProvider, null, React.createElement(TopNav))
      );
    });
    const kofiLink = container.querySelector(`a[href="${SITE_CONFIG.social.kofiUrl}"]`);
    expect(kofiLink).not.toBeNull();
  });

  it('verifies Footer integrates enlarged official red badge support_me_on_kofi_badge_red.png', async () => {
    await act(async () => {
      root.render(
        React.createElement(LocaleProvider, null, React.createElement(Footer))
      );
    });
    const badgeImg = container.querySelector('img[src="/support_me_on_kofi_badge_red.png"]');
    expect(badgeImg).not.toBeNull();
    expect(badgeImg!.getAttribute('style')).toContain('max-width: 250px');
  });
});
