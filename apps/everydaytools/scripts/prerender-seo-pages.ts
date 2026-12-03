import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SEO_TOOLS, type Locale } from '../src/config/tools-seo-data';
import { BLOG_POSTS } from '../src/config/blog-data';
import { generateToolPageHtml, generateHomepageHtml } from '../src/lib/seo-ssr';
import { generateBlogPostHtml } from '../src/lib/seo-blog-ssr';
import { TRUST_PAGE_SPECS, generateBlogIndexHtml, generateTrustPageHtml } from '../src/lib/seo-pages-ssr';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Extracts Vite's built JS/CSS/theme runtime tags from dist/public/index.html
 * so prerendered SEO HTML files hydrate into the full interactive React SPA.
 */
function extractViteHeadAssets(targetDir: string): string {
  const indexPath = resolve(targetDir, 'index.html');
  if (!existsSync(indexPath)) return '';

  const indexHtml = readFileSync(indexPath, 'utf-8');
  const tags: string[] = [];

  const themeScript = indexHtml.match(/<script>[\s\S]*?et:theme[\s\S]*?<\/script>/i)
    ?? indexHtml.match(/<script>[\s\S]*?data-theme[\s\S]*?<\/script>/i);
  if (themeScript) tags.push(themeScript[0]);

  const plausibleScript = indexHtml.match(/<script[^>]*plausible\.io[^>]*><\/script>/i);
  if (plausibleScript) tags.push(plausibleScript[0]);

  const assetTags = indexHtml.match(
    /<(?:script\b[^>]*src="\/assets\/[^"]+"[^>]*><\/script>|link\b[^>]*href="\/assets\/[^"]+"[^>]*>)/gi
  );
  if (assetTags) tags.push(...assetTags);

  return tags.join('\n  ');
}

function hydrateWithSpaShell(html: string, viteHeadAssets: string): string {
  if (!viteHeadAssets) return html;

  return html
    .replace(/<style>/, '<style id="seo-ssr-style">')
    .replace('</head>', `  ${viteHeadAssets}\n</head>`)
    .replace(/<body([^>]*)>([\s\S]*?)<\/body>/, '<body$1>\n  <div id="root">$2</div>\n</body>');
}

/**
 * Prerenders static HTML files for all homepages and tools to maximize
 * crawlability, bot discovery, and sub-50ms TTFB while preserving React hydration.
 */
export function prerenderSeoPages(targetDir: string): number {
  let count = 0;
  const locales: Locale[] = ['en', 'fr'];
  const viteHeadAssets = extractViteHeadAssets(targetDir);

  for (const locale of locales) {
    // 1. Prerender localized homepages
    const homeHtml = hydrateWithSpaShell(generateHomepageHtml(locale), viteHeadAssets);
    const homeDir = resolve(targetDir, locale);
    mkdirSync(homeDir, { recursive: true });
    writeFileSync(resolve(homeDir, 'index.html'), homeHtml, 'utf-8');
    count++;

    // 2. Prerender each localized tool page
    for (const tool of SEO_TOOLS) {
      const slug = tool.slugs[locale];
      const toolHtml = generateToolPageHtml(slug, locale);
      if (toolHtml) {
        const toolDir = resolve(homeDir, slug);
        mkdirSync(toolDir, { recursive: true });
        writeFileSync(resolve(toolDir, 'index.html'), hydrateWithSpaShell(toolHtml, viteHeadAssets), 'utf-8');
        count++;
      }
    }

    // 3. Prerender localized blog index page (/en/blog and /fr/blog)
    const blogIndexDir = resolve(homeDir, 'blog');
    mkdirSync(blogIndexDir, { recursive: true });
    writeFileSync(
      resolve(blogIndexDir, 'index.html'),
      hydrateWithSpaShell(generateBlogIndexHtml(locale), viteHeadAssets),
      'utf-8'
    );
    count++;

    // 4. Prerender each localized blog post with rich article schema & tool cross-link
    for (const post of BLOG_POSTS) {
      const slug = post.slug[locale];
      const postHtml = generateBlogPostHtml(slug, locale);
      if (postHtml) {
        const postDir = resolve(blogIndexDir, slug);
        mkdirSync(postDir, { recursive: true });
        writeFileSync(resolve(postDir, 'index.html'), hydrateWithSpaShell(postHtml, viteHeadAssets), 'utf-8');
        count++;
      }
    }

    // 5. Prerender localized trust, legal, and changelog pages
    for (const spec of TRUST_PAGE_SPECS) {
      const slug = locale === 'fr' ? spec.frSlug : spec.enSlug;
      const trustDir = resolve(homeDir, slug);
      mkdirSync(trustDir, { recursive: true });
      writeFileSync(
        resolve(trustDir, 'index.html'),
        hydrateWithSpaShell(generateTrustPageHtml(spec, locale), viteHeadAssets),
        'utf-8'
      );
      count++;
    }
  }

  return count;
}

// Auto-run if executed directly via CLI (e.g. tsx scripts/prerender-seo-pages.ts)
const isDirectCli = process.argv[1] && resolve(process.argv[1]) === resolve(__filename);
if (isDirectCli) {
  const defaultOutDir = resolve(__dirname, '../dist/public');
  console.log(`Starting SSG prerendering to: ${defaultOutDir} ...`);
  const total = prerenderSeoPages(defaultOutDir);
  console.log(`✓ SSG Prerendering complete: ${total} physical HTML pages generated.`);
}
