import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { SITE_CONFIG } from '@/config/site.config';

const SRC_DIR = resolve(__dirname, '../../../src');

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('SITE_CONFIG - Centralized Site and Contact Configuration', () => {
  it('exports site name, shortName, domain, and base url', () => {
    expect(SITE_CONFIG.name).toBe('EverydayTools Hub');
    expect(SITE_CONFIG.shortName).toBe('EverydayTools');
    expect(SITE_CONFIG.domain).toBe('everydaytools.qzz.io');
    expect(SITE_CONFIG.url).toBe('https://everydaytools.qzz.io');
  });

  it('exports social and analytics settings', () => {
    expect(SITE_CONFIG.social.kofiUrl).toBe('https://ko-fi.com/everydaytools');
    expect([SITE_CONFIG.domain, 'localhost']).toContain(SITE_CONFIG.analytics.plausibleDomain);
  });

  it('exports verified, consistent email addresses for contact, legal, and security', () => {
    expect(SITE_CONFIG.emails.contact).toMatch(/^[a-z0-9._%+-]+@everydaytools\.qzz\.io$/);
    expect(SITE_CONFIG.emails.legal).toMatch(/^[a-z0-9._%+-]+@everydaytools\.qzz\.io$/);
    expect(SITE_CONFIG.emails.security).toMatch(/^[a-z0-9._%+-]+@everydaytools\.qzz\.io$/);

    expect(SITE_CONFIG.emails.contact).toBe('contact@everydaytools.qzz.io');
    expect(SITE_CONFIG.emails.legal).toBe('legal@everydaytools.qzz.io');
    expect(SITE_CONFIG.emails.security).toBe('security@everydaytools.qzz.io');
  });

  it('contains strictly zero legacy dummy domains in email configurations', () => {
    const allEmails = Object.values(SITE_CONFIG.emails);
    allEmails.forEach((email) => {
      expect(email).not.toContain('everydaytoolshub.com');
      expect(email).not.toContain('everydaytools.app');
      expect(email).not.toContain('example.com');
    });
  });

  it('centralizes brand name, domain, and Ko-fi URL without hardcodes in pages, components, lib, or QR state', () => {
    const targets = [
      ...collectTsFiles(join(SRC_DIR, 'pages')),
      ...collectTsFiles(join(SRC_DIR, 'components')),
      ...collectTsFiles(join(SRC_DIR, 'lib')),
      join(SRC_DIR, 'hooks/use-qr-code-generator-state.ts'),
    ];

    const forbidden = [
      /everydaytools\.qzz\.io/i,
      /everydaytools\.app/i,
      /ko-fi\.com\/everydaytools/i,
      /EverydayTools Hub/,
      />\s*EverydayTools\s*</,
      /['"]EverydayTools['"]/,
    ];

    const violations: string[] = [];
    for (const filePath of targets) {
      const rel = relative(SRC_DIR, filePath);
      const content = readFileSync(filePath, 'utf-8');
      for (const pattern of forbidden) {
        if (pattern.test(content)) {
          violations.push(`${rel} matches ${pattern}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
