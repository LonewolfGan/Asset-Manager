import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import {
  buildIndexNowPayload,
  extractUrlsFromSitemapXml,
  getIndexNowKey,
  getIndexNowUrls,
} from '../../../scripts/submit-indexnow.mjs';

describe('IndexNow Instant Search Indexing Protocol (TDD)', () => {
  const publicDir = resolve(__dirname, '../../../public');
  const key = getIndexNowKey(publicDir);

  it('provides a valid 32-character hexadecimal IndexNow API key and matching verification file', () => {
    expect(key).toBeDefined();
    expect(key).toMatch(/^[a-f0-9]{32}$/i);

    const keyFilePath = resolve(publicDir, `${key}.txt`);
    expect(existsSync(keyFilePath), `File ${key}.txt must exist in public/`).toBe(true);

    const fileContent = readFileSync(keyFilePath, 'utf-8').trim();
    expect(fileContent).toBe(key);
  });

  it('extracts all public URLs from sitemap.xml for IndexNow batch submission', () => {
    const sitemapPath = resolve(publicDir, 'sitemap.xml');
    const urls = getIndexNowUrls(sitemapPath);

    expect(urls.length).toBeGreaterThan(400);
    expect(urls).toContain('https://everydaytools.qzz.io/');
    expect(urls).toContain('https://everydaytools.qzz.io/en');
    expect(urls).toContain('https://everydaytools.qzz.io/fr');
    expect(urls).toContain('https://everydaytools.qzz.io/en/convert-pdf-to-word');
  });

  it('builds a compliant IndexNow JSON payload schema', () => {
    const urls = ['https://everydaytools.qzz.io/en', 'https://everydaytools.qzz.io/fr'];
    const payload = buildIndexNowPayload({
      host: 'everydaytools.qzz.io',
      key,
      urls,
    });

    expect(payload).toEqual({
      host: 'everydaytools.qzz.io',
      key,
      keyLocation: `https://everydaytools.qzz.io/${key}.txt`,
      urlList: urls,
    });
  });

  it('extracts URLs from fetched live sitemap XML and appends root host URL', () => {
    const urls = extractUrlsFromSitemapXml(
      '<urlset><url><loc>https://everydaytools.qzz.io/en</loc></url></urlset>',
      'everydaytools.qzz.io'
    );
    expect(urls).toEqual([
      'https://everydaytools.qzz.io/en',
      'https://everydaytools.qzz.io/',
    ]);
  });
});
