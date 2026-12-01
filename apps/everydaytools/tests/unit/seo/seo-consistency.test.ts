import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { generateHomepageHtml } from '@/lib/seo-ssr';

const APP_ROOT = resolve(__dirname, '../../..');

describe('SEO & Privacy Honesty Consistency (TDD)', () => {
  it('avoids inaccurate 100% client-side or zero-upload claims in public SEO discovery files and SSG homepages', () => {
    const filesToCheck = [
      resolve(APP_ROOT, 'index.html'),
      resolve(APP_ROOT, 'public/llms.txt'),
      resolve(APP_ROOT, 'public/pricing.md'),
    ];

    const forbiddenPhrases = [
      /entirely client-side/i,
      /entirely in your browser/i,
      /entirely in-browser/i,
      /zero files are uploaded/i,
      /no files sent to any server/i,
      /files never leave your local device/i,
      /100% in-browser/i,
      /\bno upload\b/i,
    ];

    for (const filePath of filesToCheck) {
      const content = readFileSync(filePath, 'utf-8');
      for (const pattern of forbiddenPhrases) {
        expect(content, `${filePath} must not contain ${pattern}`).not.toMatch(pattern);
      }
    }

    for (const locale of ['en', 'fr'] as const) {
      const html = generateHomepageHtml(locale);
      const headerAndHero = html.split('<section class="section"')[0];
      for (const pattern of forbiddenPhrases) {
        expect(headerAndHero, `SSG homepage header/hero (${locale}) must not contain ${pattern}`).not.toMatch(pattern);
      }
      expect(headerAndHero).not.toMatch(/sans envoi/i);
      expect(headerAndHero).not.toMatch(/entièrement dans votre navigateur/i);
    }
  });

  it('aligns trust page canonical URLs with sitemap.xml (/en/... and /fr/...)', () => {
    const trustPages = [
      { file: 'src/pages/privacy.tsx', en: '/en/privacy', fr: '/fr/privacy' },
      { file: 'src/pages/terms.tsx', en: '/en/terms', fr: '/fr/terms' },
      { file: 'src/pages/cookies.tsx', en: '/en/cookies', fr: '/fr/cookies' },
      { file: 'src/pages/security.tsx', en: '/en/security', fr: '/fr/security' },
      { file: 'src/pages/changelog.tsx', en: '/en/changelog', fr: '/fr/changelog' },
      { file: 'src/pages/legal-notice.tsx', en: '/en/legal-notice', fr: '/fr/mentions-legales' },
      { file: 'src/pages/contact.tsx', en: '/en/contact', fr: '/fr/contact' },
    ];

    const sitemap = readFileSync(resolve(APP_ROOT, 'public/sitemap.xml'), 'utf-8');

    for (const page of trustPages) {
      const src = readFileSync(resolve(APP_ROOT, page.file), 'utf-8');
      expect(src, `${page.file} must reference ${page.en}`).toContain(page.en);
      expect(src, `${page.file} must reference ${page.fr}`).toContain(page.fr);
      expect(sitemap).toContain(`https://everydaytools.qzz.io${page.en}`);
      expect(sitemap).toContain(`https://everydaytools.qzz.io${page.fr}`);
    }
  });
});
