import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LocaleProvider } from '@/contexts/locale-context';
import Footer from '@/components/Footer';
import { KofiButton } from '@/components/KofiButton';
import { Home } from '@/routes/tool-components';
import { PageLoader } from '@/routes/AppRoutes';

const APP_ROOT = resolve(__dirname, '../../..');

describe('Core Web Vitals & PageSpeed Fixes (TDD)', () => {
  it('keeps Home synchronous (not React.lazy) and PageLoader >= 100vh to eliminate Footer CLS', () => {
    expect((Home as { $$typeof?: symbol }).$$typeof).not.toBe(Symbol.for('react.lazy'));

    const loaderHtml = renderToString(React.createElement(PageLoader));
    expect(loaderHtml).toContain('min-height:100vh');
  });

  it('avoids render-blocking CSS @import for Google Fonts and sets WCAG AA Hero contrast tokens', () => {
    const css = readFileSync(resolve(APP_ROOT, 'src/index.css'), 'utf-8');
    expect(css).not.toMatch(/^@import\s+url\(['"]https:\/\/fonts\.googleapis\.com/m);

    const lightSub = css.match(/--hero-subtitle:\s*rgba\(0,\s*0,\s*0,\s*([0-9.]+)\)/);
    expect(lightSub).not.toBeNull();
    expect(parseFloat(lightSub![1])).toBeGreaterThanOrEqual(0.62);

    const lightWatermark = css.match(/--hero-watermark:\s*rgba\(0,\s*0,\s*0,\s*([0-9.]+)\)/);
    expect(lightWatermark).not.toBeNull();
    expect(parseFloat(lightWatermark![1])).toBeGreaterThanOrEqual(0.42);

    const darkSub = css.match(/--hero-subtitle:\s*rgba\(255,\s*255,\s*255,\s*([0-9.]+)\)/);
    expect(darkSub).not.toBeNull();
    expect(parseFloat(darkSub![1])).toBeGreaterThanOrEqual(0.65);

    const darkWatermark = css.match(/--hero-watermark:\s*rgba\(255,\s*255,\s*255,\s*([0-9.]+)\)/);
    expect(darkWatermark).not.toBeNull();
    expect(parseFloat(darkWatermark![1])).toBeGreaterThanOrEqual(0.42);
  });

  it('removes blocking Ko-fi overlay script from index.html and defers it in main.tsx with iframe title accessibility', () => {
    const html = readFileSync(resolve(APP_ROOT, 'index.html'), 'utf-8');
    expect(html).not.toContain('storage.ko-fi.com/cdn/scripts/overlay-widget.js');

    const mainTsx = readFileSync(resolve(APP_ROOT, 'src/main.tsx'), 'utf-8');
    expect(mainTsx).toContain('storage.ko-fi.com/cdn/scripts/overlay-widget.js');
    expect(mainTsx).toContain("setAttribute('title'");
  });

  it('adds explicit natural-ratio width and height attributes to Footer and Header Ko-fi images', () => {
    const footerHtml = renderToString(React.createElement(LocaleProvider, null, React.createElement(Footer)));
    expect(footerHtml).toMatch(/src="\/support_me_on_kofi_badge_red\.png"[^>]*width="672"[^>]*height="356"|width="672"[^>]*height="356"[^>]*src="\/support_me_on_kofi_badge_red\.png"/);

    const kofiHtml = renderToString(React.createElement(KofiButton, { forceFull: true }));
    expect(kofiHtml).toContain('width="143"');
    expect(kofiHtml).toContain('height="36"');
  });

  it('defers Sentry, PostHog, and Ko-fi until user interaction or post-load timeout for low Mobile TBT', () => {
    const mainTsx = readFileSync(resolve(APP_ROOT, 'src/main.tsx'), 'utf-8');
    expect(mainTsx).not.toMatch(/^import\s+\{[^}]*initClientSentry[^}]*\}\s+from\s+["']\.\/lib\/sentry["']/m);
    expect(mainTsx).toContain('pointerdown');
    expect(mainTsx).toContain('keydown');
    expect(mainTsx).toContain('7500');
  });

  it('uses content-visibility: auto for offscreen tool cards and accessible orange contrast tokens (A11y 100)', () => {
    const css = readFileSync(resolve(APP_ROOT, 'src/index.css'), 'utf-8');
    expect(css).toContain('content-visibility: auto');
    expect(css).toContain('--accent-accessible:');

    const toolCardSrc = readFileSync(resolve(APP_ROOT, 'src/components/home/ToolCard.tsx'), 'utf-8');
    expect(toolCardSrc).toContain('var(--accent-accessible)');

    const filterSrc = readFileSync(resolve(APP_ROOT, 'src/components/home/CategoryFilterBar.tsx'), 'utf-8');
    expect(filterSrc).not.toContain('var(--accent-text)');
  });
});
