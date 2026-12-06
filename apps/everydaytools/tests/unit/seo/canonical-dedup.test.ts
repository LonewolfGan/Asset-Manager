import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'fs';
import { resolve } from 'path';
import { prerenderSeoPages } from '../../../scripts/prerender-seo-pages';
import { generateHomepageHtml, generateToolPageHtml } from '@/lib/seo-ssr';
import { generateBlogPostHtml } from '@/lib/seo-blog-ssr';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LocaleProvider } from '@/contexts/locale-context';
import { HomeHero } from '@/components/home/HomeHero';
import { HomeTrustSection } from '@/components/home/HomeTrustSection';
import Breadcrumb from '@/components/Breadcrumb';
import { SITE_CONFIG } from '@/config/site.config';

const APP_ROOT = resolve(__dirname, '../../..');
const REPO_ROOT = resolve(APP_ROOT, '../..');

describe('Canonical Deduplication & Full Sitemap Prerender Parity (TDD)', () => {
  it('uses a single data-rh canonical in index.html aligned with /en so Helmet updates in place', () => {
    const indexHtml = readFileSync(resolve(APP_ROOT, 'index.html'), 'utf-8');
    const canonicalMatches = indexHtml.match(/<link[^>]+rel="canonical"[^>]*>/g) ?? [];
    expect(canonicalMatches).toHaveLength(1);
    expect(canonicalMatches[0]).toContain('href="%SITE_URL%/en"');
    expect(canonicalMatches[0]).toContain('data-rh="true"');
    expect(SITE_CONFIG.url).toBe('https://everydaytools.qzz.io');
  });

  it('marks canonical and hreflang links with data-rh="true" in SSR tool, home, and blog HTML', () => {
    const samples = [
      generateHomepageHtml('en'),
      generateHomepageHtml('fr'),
      generateToolPageHtml('compress-pdf', 'en'),
      generateBlogPostHtml('how-to-convert-pdf-to-word', 'en'),
    ];

    for (const html of samples) {
      expect(html).not.toBeNull();
      const canonical = html!.match(/<link[^>]+rel="canonical"[^>]*>/g) ?? [];
      expect(canonical).toHaveLength(1);
      expect(canonical[0]).toContain('data-rh="true"');
    }
  });

  it('generates localized tool cross-links in SSR blog posts instead of broken unprefixed SEO slugs', () => {
    const htmlEn = generateBlogPostHtml('how-to-convert-pdf-to-word', 'en');
    const htmlFr = generateBlogPostHtml('comment-convertir-pdf-en-word', 'fr');
    expect(htmlEn).toContain('href="/en/convert-pdf-to-word"');
    expect(htmlFr).toContain('href="/fr/convertir-pdf-en-word"');
  });

  it('prerenders a physical HTML file with self-canonical for every single URL in sitemap.xml', () => {
    const sitemapXml = readFileSync(resolve(APP_ROOT, 'public/sitemap.xml'), 'utf-8');
    const locMatches = [...sitemapXml.matchAll(/<loc>https:\/\/everydaytools\.qzz\.io([^<]+)<\/loc>/g)].map(
      (m) => m[1]
    );
    expect(locMatches.length).toBeGreaterThanOrEqual(480);

    const outDir = resolve(APP_ROOT, 'dist/tmp-full-sitemap-ssr-test');
    if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
    mkdirSync(outDir, { recursive: true });

    const renderedCount = prerenderSeoPages(outDir);
    expect(renderedCount).toBe(locMatches.length);

    for (const routePath of locMatches) {
      const filePath = resolve(outDir, routePath.replace(/^\//, ''), 'index.html');
      expect(existsSync(filePath), `Missing prerendered HTML for ${routePath}`).toBe(true);
      const html = readFileSync(filePath, 'utf-8');
      expect(html, `Missing self-canonical for ${routePath}`).toContain(
        `<link rel="canonical" href="https://everydaytools.qzz.io${routePath}" data-rh="true"`
      );
    }

    rmSync(outDir, { recursive: true, force: true });
  });

  it('enforces trailingSlash: false in both root and app vercel.json to prevent slash duplicates', () => {
    const rootVercel = JSON.parse(readFileSync(resolve(REPO_ROOT, 'vercel.json'), 'utf-8'));
    const appVercel = JSON.parse(readFileSync(resolve(APP_ROOT, 'vercel.json'), 'utf-8'));
    expect(rootVercel.trailingSlash).toBe(false);
    expect(appVercel.trailingSlash).toBe(false);
  });

  it('strips SSR canonical and hreflang links in main.tsx before React 19 Helmet mounts to prevent runtime duplicates', () => {
    const mainTsx = readFileSync(resolve(APP_ROOT, 'src/main.tsx'), 'utf-8');
    expect(mainTsx).toContain('link[rel="canonical"]');
    expect(mainTsx).toContain('link[rel="alternate"][hreflang]');
    expect(mainTsx).not.toContain('link[rel="canonical"]:not([data-rh="true"])');
  });

  it('emits localized canonical links in HomeHero and HomeTrustSection instead of unprefixed routes', () => {
    const heroHtml = renderToString(
      React.createElement(LocaleProvider, null, React.createElement(HomeHero))
    );
    expect(heroHtml).toContain('href="/en/convert-csv-to-json"');
    expect(heroHtml).not.toContain('href="/csv-to-json"');

    const trustHtml = renderToString(
      React.createElement(LocaleProvider, null, React.createElement(HomeTrustSection))
    );
    expect(trustHtml).toContain('href="/en/contact"');
    expect(trustHtml).not.toContain('href="/contact"');

    const breadcrumbHtml = renderToString(
      React.createElement(LocaleProvider, null, React.createElement(Breadcrumb, { items: ['Home', 'PDF Tools', 'Compress PDF'] }))
    );
    expect(breadcrumbHtml).toContain('href="/en"');
    expect(breadcrumbHtml).not.toContain('href="/"');
  });
});
