import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import { tools } from '@/config/tools.config';
import { SEO_TOOLS } from '@/config/tools-seo-data';
import { BLOG_POSTS } from '@/config/blog-data';
import { HUMAN_DESC } from '@/lib/home-human-desc';
import { generateHomepageHtml, generateSitemapXml } from '@/lib/seo-ssr';
import { TOOL_COMPONENTS } from '@/routes/tool-components';
import { TRANSLATIONS } from '@/i18n/translations';
import { CHANGELOG_RELEASES } from '@/config/changelog-data';

const APP_ROOT = resolve(__dirname, '../../..');

describe('Tool Registry, Sitemap, SSG & Changelog Synchronization (TDD)', () => {
  it('keeps tools.config.ts synchronized across routes, i18n, SEO data, blog posts, and human descriptions', () => {
    const seoBySlug = new Set(SEO_TOOLS.map((t) => t.internalSlug));
    const blogByToolSlug = new Set(
      BLOG_POSTS.map((p) => p.relatedToolSlug).filter(Boolean)
    );

    const missingComponents = tools.filter((t) => !TOOL_COMPONENTS[t.slug]).map((t) => t.slug);
    const missingEnI18n = tools.filter((t) => !TRANSLATIONS.EN.tools[t.slug]).map((t) => t.slug);
    const missingFrI18n = tools.filter((t) => !TRANSLATIONS.FR.tools[t.slug]).map((t) => t.slug);
    const missingSeo = tools.filter((t) => !seoBySlug.has(t.slug)).map((t) => t.slug);
    const missingBlog = tools.filter((t) => !blogByToolSlug.has(t.slug)).map((t) => t.slug);
    const missingHumanDesc = tools.filter((t) => !HUMAN_DESC[t.slug]).map((t) => t.slug);

    expect(missingComponents, 'Missing in TOOL_COMPONENTS').toEqual([]);
    expect(missingEnI18n, 'Missing in TRANSLATIONS.EN.tools').toEqual([]);
    expect(missingFrI18n, 'Missing in TRANSLATIONS.FR.tools').toEqual([]);
    expect(missingSeo, 'Missing in SEO_TOOLS').toEqual([]);
    expect(missingBlog, 'Missing blog post with relatedToolSlug').toEqual([]);
    expect(missingHumanDesc, 'Missing in HUMAN_DESC').toEqual([]);
  });

  it('exports every blog-posts/*.ts file in BLOG_POSTS', () => {
    const blogFiles = readdirSync(resolve(APP_ROOT, 'src/config/blog-posts')).filter((f) =>
      f.endsWith('.ts')
    );
    expect(BLOG_POSTS.length).toBe(blogFiles.length);
  });

  it('includes 100% of SEO_TOOLS and BLOG_POSTS URLs in both generateSitemapXml() and public/sitemap.xml', () => {
    const ssrSitemap = generateSitemapXml();
    const publicSitemap = readFileSync(resolve(APP_ROOT, 'public/sitemap.xml'), 'utf-8');

    for (const sitemap of [ssrSitemap, publicSitemap]) {
      const missingToolUrls = SEO_TOOLS.flatMap((t) => [
        `https://everydaytools.qzz.io/en/${t.slugs.en}`,
        `https://everydaytools.qzz.io/fr/${t.slugs.fr}`,
      ]).filter((url) => !sitemap.includes(`<loc>${url}</loc>`));

      const missingBlogUrls = BLOG_POSTS.flatMap((p) => [
        `https://everydaytools.qzz.io/en/blog/${p.slug.en}`,
        `https://everydaytools.qzz.io/fr/blog/${p.slug.fr}`,
      ]).filter((url) => !sitemap.includes(`<loc>${url}</loc>`));

      expect(missingToolUrls, 'Missing tool URLs in sitemap').toEqual([]);
      expect(missingBlogUrls, 'Missing blog URLs in sitemap').toEqual([]);
    }
  });

  it('renders every tool from tools.config.ts on the SSG homepage HTML', () => {
    const htmlEn = generateHomepageHtml('en');
    const seoMap = new Map(SEO_TOOLS.map((t) => [t.internalSlug, t]));

    const missingOnHome = tools
      .filter((t) => {
        const seo = seoMap.get(t.slug);
        return !seo || !htmlEn.includes(`href="/en/${seo.slugs.en}"`);
      })
      .map((t) => t.slug);

    expect(missingOnHome, 'Tools omitted from generateHomepageHtml(en)').toEqual([]);
  });

  it('keeps CHANGELOG_RELEASES ordered chronologically and up to date (>= 2026-12-01)', () => {
    expect(CHANGELOG_RELEASES.length).toBeGreaterThan(0);
    expect(CHANGELOG_RELEASES[0].isoDate >= '2026-12-01').toBe(true);

    for (let i = 1; i < CHANGELOG_RELEASES.length; i++) {
      expect(CHANGELOG_RELEASES[i - 1].isoDate >= CHANGELOG_RELEASES[i].isoDate).toBe(true);
    }
  });
});
