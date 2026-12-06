import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildPricingMd,
  buildRobotsTxt,
  buildSecurityTxt,
  buildSitemapXml,
} from "./seo-assets-builders";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PUBLIC_DIR = resolve(ROOT, "public");

function stripSitemapLastmod(xml: string): string {
  return xml.replace(/<lastmod>[^<]*<\/lastmod>/g, "<lastmod>DATE</lastmod>");
}

export function syncSeoAssets({ checkOnly = false } = {}): { ok: boolean; drifted: string[] } {
  const generatedSitemap = buildSitemapXml();
  const sitemapPath = resolve(PUBLIC_DIR, "sitemap.xml");
  const currentSitemap = existsSync(sitemapPath) ? readFileSync(sitemapPath, "utf-8") : "";
  const sitemapDrifted = stripSitemapLastmod(currentSitemap) !== stripSitemapLastmod(generatedSitemap);

  const staticTargets: Array<{ relPath: string; content: string }> = [
    { relPath: "robots.txt", content: buildRobotsTxt() },
    { relPath: "llms.txt", content: buildLlmsTxt() },
    { relPath: "llms-full.txt", content: buildLlmsFullTxt() },
    { relPath: "pricing.md", content: buildPricingMd() },
    { relPath: ".well-known/security.txt", content: buildSecurityTxt() },
  ];

  const drifted: string[] = [];
  if (sitemapDrifted) drifted.push("public/sitemap.xml");

  for (const target of staticTargets) {
    const absPath = resolve(PUBLIC_DIR, target.relPath);
    const current = existsSync(absPath) ? readFileSync(absPath, "utf-8") : "";
    if (current !== target.content) {
      drifted.push(`public/${target.relPath}`);
    }
  }

  if (checkOnly) {
    return { ok: drifted.length === 0, drifted };
  }

  if (sitemapDrifted || !existsSync(sitemapPath)) {
    writeFileSync(sitemapPath, generatedSitemap, "utf-8");
  }

  for (const target of staticTargets) {
    const absPath = resolve(PUBLIC_DIR, target.relPath);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, target.content, "utf-8");
  }

  return { ok: true, drifted };
}

const isCLI = process.argv[1] && process.argv[1].endsWith("sync-seo-assets.ts");
if (isCLI) {
  const checkOnly = process.argv.includes("--check");
  const res = syncSeoAssets({ checkOnly });

  if (checkOnly) {
    if (!res.ok) {
      console.error("❌ Outdated generated SEO/AI files detected:");
      for (const f of res.drifted) console.error(`   - ${f}`);
      console.error("Run: pnpm run sync:seo");
      process.exit(1);
    }
    console.log("✔ All generated SEO/AI discovery files (sitemap, robots, llms, pricing, security.txt) are in sync.");
  } else {
    console.log(
      res.drifted.length > 0
        ? `✔ Synced ${res.drifted.length} SEO/AI file(s): ${res.drifted.join(", ")}`
        : "✔ All SEO/AI discovery files already up to date."
    );
  }
}
