/**
 * Generates public/sitemap.xml from SITE_CONFIG, SEO_TOOLS, and BLOG_POSTS.
 * Run: pnpm --filter @workspace/everydaytools run sitemap
 */

import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { SEO_TOOLS } from "../src/config/tools-seo-data";
import { BLOG_POSTS } from "../src/config/blog-data";
import { buildSitemapXml } from "./seo-assets-builders";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const xml = buildSitemapXml();
const outPath = resolve(ROOT, "public/sitemap.xml");
writeFileSync(outPath, xml, "utf8");

const locCount = (xml.match(/<loc>/g) ?? []).length;
console.log(`sitemap.xml generated — ${locCount} URLs`);
console.log(`  Tools:      ${SEO_TOOLS.length} × 2 locales = ${SEO_TOOLS.length * 2} URLs`);
console.log(`  Blog posts: ${BLOG_POSTS.length} × 2 locales = ${BLOG_POSTS.length * 2} URLs`);
console.log(`  Homepages + blog indexes: ${locCount - SEO_TOOLS.length * 2 - BLOG_POSTS.length * 2} URLs`);
console.log(`  Written to: ${outPath}`);
