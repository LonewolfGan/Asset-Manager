import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, rmSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { prerenderSeoPages } from '../../../scripts/prerender-seo-pages';

describe('SSG Pre-renderer for High-Speed Bot Crawlability (TDD)', () => {
  const tmpOutDir = resolve(__dirname, '../../../dist/tmp-prerender-test');

  it('prerenders physical HTML files for homepages and tools with canonicals and schemas', () => {
    if (existsSync(tmpOutDir)) {
      rmSync(tmpOutDir, { recursive: true, force: true });
    }
    mkdirSync(tmpOutDir, { recursive: true });

    const count = prerenderSeoPages(tmpOutDir);
    expect(count).toBeGreaterThan(400);

    // Verify EN homepage
    const enHomePath = resolve(tmpOutDir, 'en/index.html');
    expect(existsSync(enHomePath), 'en/index.html must exist').toBe(true);
    const enHomeHtml = readFileSync(enHomePath, 'utf-8');
    expect(enHomeHtml).toContain('<!DOCTYPE html>');
    expect(enHomeHtml).toContain('<html lang="en">');
    expect(enHomeHtml).toContain('https://everydaytools.qzz.io/en');
    expect(enHomeHtml).toContain('<meta name="google-site-verification" content="-t5uVqiuzHP1lA1AINxnkZeHB7czfwjsqagVU-jLc4Y" />');
    expect(enHomeHtml).toContain('<meta name="msvalidate.01" content="97E4DD14C9298389AAA0DFCACFCB4A4D" />');
    expect(enHomeHtml).toContain('<meta name="strix-verification" content="strix-verify-7adaf7f5bc4b3595c700cf7d18531c73" />');

    // Verify FR homepage
    const frHomePath = resolve(tmpOutDir, 'fr/index.html');
    expect(existsSync(frHomePath), 'fr/index.html must exist').toBe(true);
    const frHomeHtml = readFileSync(frHomePath, 'utf-8');
    expect(frHomeHtml).toContain('<html lang="fr">');
    expect(frHomeHtml).toContain('https://everydaytools.qzz.io/fr');
    expect(frHomeHtml).toContain('<meta name="google-site-verification" content="-t5uVqiuzHP1lA1AINxnkZeHB7czfwjsqagVU-jLc4Y" />');
    expect(frHomeHtml).toContain('<meta name="msvalidate.01" content="97E4DD14C9298389AAA0DFCACFCB4A4D" />');
    expect(frHomeHtml).toContain('<meta name="strix-verification" content="strix-verify-7adaf7f5bc4b3595c700cf7d18531c73" />');

    // Verify Tool Page: convert-pdf-to-word (EN)
    const enToolPath = resolve(tmpOutDir, 'en/convert-pdf-to-word/index.html');
    expect(existsSync(enToolPath), 'en/convert-pdf-to-word/index.html must exist').toBe(true);
    const enToolHtml = readFileSync(enToolPath, 'utf-8');
    expect(enToolHtml).toContain('PDF to Word Converter');
    expect(enToolHtml).toContain('<link rel="canonical" href="https://everydaytools.qzz.io/en/convert-pdf-to-word"');
    expect(enToolHtml).toContain('<link rel="alternate" hreflang="fr" href="https://everydaytools.qzz.io/fr/convertir-pdf-en-word"');
    expect(enToolHtml).toContain('https://everydaytools.qzz.io/og/tools/en/convert-pdf-to-word.png');
    expect(enToolHtml).toContain('<script type="application/ld+json">');

    // Verify Tool Page: convertir-pdf-en-word (FR)
    const frToolPath = resolve(tmpOutDir, 'fr/convertir-pdf-en-word/index.html');
    expect(existsSync(frToolPath), 'fr/convertir-pdf-en-word/index.html must exist').toBe(true);
    const frToolHtml = readFileSync(frToolPath, 'utf-8');
    expect(frToolHtml).toContain('Convertir PDF en Word');
    expect(frToolHtml).toContain('<link rel="canonical" href="https://everydaytools.qzz.io/fr/convertir-pdf-en-word"');

    // Verify Blog Post: how-to-convert-pdf-to-word (EN)
    const enBlogPath = resolve(tmpOutDir, 'en/blog/how-to-convert-pdf-to-word/index.html');
    expect(existsSync(enBlogPath), 'en/blog/how-to-convert-pdf-to-word/index.html must exist').toBe(true);
    const enBlogHtml = readFileSync(enBlogPath, 'utf-8');
    expect(enBlogHtml).toContain('How to Convert a PDF to Word');
    expect(enBlogHtml).toContain('@type":"Article"');
    expect(enBlogHtml).toContain('href="/en/convert-pdf-to-word"');

    // Clean up temporary test files
    rmSync(tmpOutDir, { recursive: true, force: true });
  });

  it('injects Vite SPA bundle, stylesheets, and #root mount container when index.html exists in targetDir', async () => {
    const { writeFileSync } = await import('fs');
    const spaDir = resolve(__dirname, '../../../dist/tmp-prerender-spa-test');
    if (existsSync(spaDir)) {
      rmSync(spaDir, { recursive: true, force: true });
    }
    mkdirSync(spaDir, { recursive: true });

    writeFileSync(
      resolve(spaDir, 'index.html'),
      `<!DOCTYPE html><html><head>
      <script>(function(){try{document.documentElement.setAttribute('data-theme','light');}catch(e){}})();</script>
      <script type="module" crossorigin src="/assets/index-test.js"></script>
      <link rel="modulepreload" crossorigin href="/assets/vendor-test.js">
      <link rel="stylesheet" crossorigin href="/assets/index-test.css">
      </head><body><div id="root"></div></body></html>`,
      'utf-8'
    );

    prerenderSeoPages(spaDir);

    const pagesToCheck = [
      resolve(spaDir, 'en/index.html'),
      resolve(spaDir, 'fr/index.html'),
      resolve(spaDir, 'en/compress-pdf/index.html'),
      resolve(spaDir, 'fr/compresser-pdf/index.html'),
      resolve(spaDir, 'en/blog/how-to-convert-pdf-to-word/index.html'),
    ];

    for (const filePath of pagesToCheck) {
      const html = readFileSync(filePath, 'utf-8');
      expect(html, `${filePath} must wrap body inside #root`).toContain('<div id="root">');
      expect(html, `${filePath} must load Vite entry module`).toContain('/assets/index-test.js');
      expect(html, `${filePath} must load Vite CSS`).toContain('/assets/index-test.css');
      expect(html, `${filePath} must load Vite modulepreload`).toContain('/assets/vendor-test.js');
      expect(html, `${filePath} must tag fallback style for unmount cleanup`).toContain('<style id="seo-ssr-style">');
    }

    rmSync(spaDir, { recursive: true, force: true });
  });
});
