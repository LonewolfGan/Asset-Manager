import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

interface VercelConfig {
  cleanUrls?: boolean;
  rewrites?: Array<{ source: string; destination: string }>;
}

const REPO_ROOT = resolve(__dirname, '../../../../..');
const ROOT_VERCEL_PATH = resolve(REPO_ROOT, 'vercel.json');
const APP_VERCEL_PATH = resolve(REPO_ROOT, 'apps/everydaytools/vercel.json');

function loadVercelConfig(filePath: string): VercelConfig {
  return JSON.parse(readFileSync(filePath, 'utf-8')) as VercelConfig;
}

function compileVercelSourceRegex(source: string): RegExp {
  // Vercel path-to-regexp / regex source anchored across the full pathname
  return new RegExp(`^${source}$`);
}

describe('Vercel SPA Routing Configuration (TDD)', () => {
  const configs = [
    { name: 'root vercel.json', path: ROOT_VERCEL_PATH },
    { name: 'apps/everydaytools/vercel.json', path: APP_VERCEL_PATH },
  ];

  it.each(configs)('$name avoids the cleanUrls + /index.html rewrite 404 conflict', ({ path }) => {
    const config = loadVercelConfig(path);
    const hasHtmlRewrite = config.rewrites?.some((r) => r.destination.endsWith('.html'));

    if (config.cleanUrls === true) {
      expect(hasHtmlRewrite).toBe(false);
    }
    expect(config.rewrites && config.rewrites.length).toBeGreaterThan(0);
  });

  it.each(configs)('$name rewrites direct tool and app routes to the SPA entrypoint', ({ path }) => {
    const config = loadVercelConfig(path);
    const spaRewrite = config.rewrites?.[0];
    expect(spaRewrite).toBeDefined();

    const matcher = compileVercelSourceRegex(spaRewrite!.source);
    const spaRoutes = [
      '/pdf-compress',
      '/pdf-merge',
      '/ocr',
      '/contact',
      '/privacy',
      '/en/privacy',
      '/en/blog',
      '/fr/blog',
      '/tools/pdf-compress',
    ];

    for (const route of spaRoutes) {
      expect(matcher.test(route), `${route} must match SPA rewrite`).toBe(true);
    }
  });

  it.each(configs)('$name excludes static files, assets, and index.html from SPA rewrite to prevent loops', ({ path }) => {
    const config = loadVercelConfig(path);
    const spaRewrite = config.rewrites?.[0];
    expect(spaRewrite).toBeDefined();

    const matcher = compileVercelSourceRegex(spaRewrite!.source);
    const staticPaths = [
      '/index.html',
      '/robots.txt',
      '/sitemap.xml',
      '/llms.txt',
      '/llms-full.txt',
      '/pricing.md',
      '/7cdb810fa2dcdbfabb7fba61403baa3f.txt',
      '/favicon.svg',
      '/opengraph.jpg',
      '/assets/index-123.js',
      '/.well-known/security.txt',
    ];

    for (const assetPath of staticPaths) {
      expect(matcher.test(assetPath), `${assetPath} must NOT match SPA rewrite`).toBe(false);
    }
  });
});
