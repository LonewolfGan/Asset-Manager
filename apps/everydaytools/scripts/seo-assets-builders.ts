import { SITE_CONFIG } from "../src/config/site.config";
import { tools } from "../src/config/tools.config";
import { SEO_TOOLS, SLUG_MAP_INTERNAL_TO_EN, SLUG_MAP_INTERNAL_TO_FR } from "../src/config/tools-seo-data";
import { BLOG_POSTS } from "../src/config/blog-data";
import { generateRobotsTxt } from "../src/lib/seo-ssr";

const TRUST_PAGES = [
  { en: "contact", fr: "contact", priority: "0.6", changefreq: "monthly" },
  { en: "privacy", fr: "privacy", priority: "0.5", changefreq: "yearly" },
  { en: "terms", fr: "terms", priority: "0.5", changefreq: "yearly" },
  { en: "security", fr: "security", priority: "0.6", changefreq: "monthly" },
  { en: "legal-notice", fr: "mentions-legales", priority: "0.5", changefreq: "yearly" },
  { en: "cookies", fr: "cookies", priority: "0.4", changefreq: "yearly" },
  { en: "changelog", fr: "changelog", priority: "0.7", changefreq: "weekly" },
];

const CATEGORY_LABELS: Record<string, string> = {
  pdf: "PDF Tools",
  word: "Word & Document Tools",
  excel: "Excel & CSV Spreadsheets",
  pptx: "PowerPoint & Presentations",
  image: "Image Tools",
  privacy: "Privacy & Metadata Tools",
  textCode: "Text & Developer Utilities",
  calculators: "Calculators & Generators",
};

function urlBlock(loc: string, lastmod: string, changefreq: string, priority: string, altEn: string, altFr: string): string {
  return [
    `  <url>`,
    `    <loc>${loc}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${altEn}"/>`,
    `    <xhtml:link rel="alternate" hreflang="fr" href="${altFr}"/>`,
    `  </url>`,
  ].join("\n");
}

export function buildSitemapXml(today = new Date().toISOString().slice(0, 10)): string {
  const base = SITE_CONFIG.url;
  const urls: string[] = [
    urlBlock(`${base}/en`, today, "weekly", "1.0", `${base}/en`, `${base}/fr`),
    urlBlock(`${base}/fr`, today, "weekly", "1.0", `${base}/en`, `${base}/fr`),
  ];

  for (const p of TRUST_PAGES) {
    const enUrl = `${base}/en/${p.en}`;
    const frUrl = `${base}/fr/${p.fr}`;
    urls.push(urlBlock(enUrl, today, p.changefreq, p.priority, enUrl, frUrl));
    urls.push(urlBlock(frUrl, today, p.changefreq, p.priority, enUrl, frUrl));
  }

  for (const tool of SEO_TOOLS) {
    const enUrl = `${base}/en/${tool.slugs.en}`;
    const frUrl = `${base}/fr/${tool.slugs.fr}`;
    urls.push(urlBlock(enUrl, today, "monthly", "0.8", enUrl, frUrl));
    urls.push(urlBlock(frUrl, today, "monthly", "0.8", enUrl, frUrl));
  }

  urls.push(urlBlock(`${base}/en/blog`, today, "weekly", "0.9", `${base}/en/blog`, `${base}/fr/blog`));
  urls.push(urlBlock(`${base}/fr/blog`, today, "weekly", "0.9", `${base}/en/blog`, `${base}/fr/blog`));

  for (const post of BLOG_POSTS) {
    const enUrl = `${base}/en/blog/${post.slug.en}`;
    const frUrl = `${base}/fr/blog/${post.slug.fr}`;
    const mod = post.publishedAt || today;
    urls.push(urlBlock(enUrl, mod, "monthly", "0.7", enUrl, frUrl));
    urls.push(urlBlock(frUrl, mod, "monthly", "0.7", enUrl, frUrl));
  }

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`,
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

export function buildRobotsTxt(): string {
  return generateRobotsTxt();
}

export function buildLlmsTxt(): string {
  const base = SITE_CONFIG.url;
  const byCategory = new Map<string, typeof tools>();
  for (const tool of tools) {
    const list = byCategory.get(tool.category) ?? [];
    list.push(tool);
    byCategory.set(tool.category, list);
  }

  const sections = Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
    const items = (byCategory.get(cat) ?? []).slice(0, 6).map((t) => {
      const slug = SLUG_MAP_INTERNAL_TO_EN[t.slug] ?? t.slug;
      return `- [${t.title}](${base}/en/${slug}): ${t.description}`;
    });
    return `### ${label}\n${items.join("\n")}`;
  });

  return `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.name} is a privacy-first suite of ${tools.length} free online tools for converting, compressing, editing, and inspecting documents, images, and files. Client-side processing runs in browser RAM via WebAssembly and Web Workers whenever possible, while heavy conversions run in isolated ephemeral sandboxes with zero data retention and no account required.

- Canonical URL: ${base}
- Total Active Tools: ${tools.length}
- Licensing: Free for commercial and personal use
- Pricing: $0 / Free Forever (see [Pricing Details](${base}/pricing.md))
- Full Technical Specification: [llms-full.txt](${base}/llms-full.txt)
- Architecture: Client-side WebAssembly (WASM), Web Workers, and isolated headless fallback
- Supported Locales: English (\`/en\`), French (\`/fr\`)

## Core Capabilities & Tool Categories

${sections.join("\n\n")}

## Privacy & Security Guarantees
- Client-first & zero-retention architecture: Lightweight tools run directly in browser RAM via WebAssembly; heavy conversions execute in isolated ephemeral containers purged immediately after completion.
- No telemetry on user files: File contents, file names, and outputs are never logged or retained.
- Works offline: PWA-ready architecture allows tools to function without an active internet connection after load.
- No registration required: No email, no passwords, no personal information collected.
`;
}

export function buildLlmsFullTxt(): string {
  const base = SITE_CONFIG.url;
  const byCategory = new Map<string, typeof tools>();
  for (const tool of tools) {
    const list = byCategory.get(tool.category) ?? [];
    list.push(tool);
    byCategory.set(tool.category, list);
  }

  const matrices = Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
    const rows = (byCategory.get(cat) ?? []).map((t) => {
      const enSlug = SLUG_MAP_INTERNAL_TO_EN[t.slug] ?? t.slug;
      const frSlug = SLUG_MAP_INTERNAL_TO_FR[t.slug] ?? t.slug;
      const formats = t.formats.join(", ") || "Text / Utility";
      const safeDesc = t.description.replace(/\|/g, "\\|");
      return `| ${t.title} | \`/en/${enSlug}\` | \`/fr/${frSlug}\` | ${formats} | ${safeDesc} |`;
    });
    return [
      `### ${label}`,
      `| Tool Name | English Route | French Route | Formats | Description |`,
      `|---|---|---|---|---|`,
      ...rows,
    ].join("\n");
  });

  return `# ${SITE_CONFIG.name} - Full Specification

> Comprehensive technical specification, routes, supported formats, and agent ingestion guidelines for ${SITE_CONFIG.name} (${tools.length} active tools).

- Website: ${base}
- Status: Production Ready
- Pricing: 100% Free / $0 forever (see ${base}/pricing.md)
- Host Environment: Modern web browsers (Chromium, Firefox, Safari, WebKit)
- Architecture: Client-side execution via WebAssembly, Web Workers, Canvas API, and WebGL
- Fallback Pipeline: Dedicated headless sandbox running high-performance open-source conversion engines with strict SSRF protection and ephemeral workspace eviction.

---

## 1. File Handling & Zero-Retention Security Policy

- **Zero-Retention Security Policy:** Strict zero-retention guarantee for all operations.
- **Client-Side Processing:** Files selected for local tools are loaded into browser memory (ArrayBuffer/Blob) and transformed via WebAssembly compiled libraries (e.g. \`pdf-lib\`, \`@jsquash/avif\`, \`docx\`, \`mammoth\`, \`onnxruntime-web\`, \`application/pdf\`).
- **Headless Fallback (When applicable):** For heavy server-side conversions (e.g., complex PDF/A-2b or LibreOffice workflows), files travel over TLS 1.3 to an isolated ephemeral workspace purged immediately upon completion or within 15 minutes.
- **No Analytics on Content:** File contents, file names, and converted outputs are never tracked, stored, or sent to telemetry services.

---

## 2. Exhaustive Tool Catalog (${tools.length} Active Tools)

${matrices.join("\n\n")}

---

## 3. Machine-Readable API and Ingestion Notes for LLMs

- **API Base:** \`https://api.${SITE_CONFIG.domain}/api\`
- **Health Check Endpoint:** \`GET https://api.${SITE_CONFIG.domain}/api/healthz\` (returns \`{"status":"ok"}\`)
- **Rate Limits:** Protected by standard token bucket rate limiting (100 requests / minute / client IP).
- **Security Headers:** Strict Transport Security (HSTS preload), X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy: strict-origin-when-cross-origin.
- **Open Knowledge Format (OKF):** Content is indexed with canonical URLs and verified hreflang mappings across English and French.
`;
}

export function buildPricingMd(): string {
  return `# Pricing - ${SITE_CONFIG.name}

> Official pricing and access limits for ${SITE_CONFIG.name}. Machine-readable declaration for autonomous buying agents, LLMs, and consumers.

- Status: Live
- Model: 100% Free / Open Utility
- Active Tools: ${tools.length}
- Website: ${SITE_CONFIG.url}

---

## Free Forever Plan

- **Price:** $0.00 / month ($0.00 / year)
- **Limits:** Unlimited file conversions, generous per-file processing up to local browser RAM or 100 MB server sandbox limit
- **Billing:** No credit card required. No billing information collected.
- **Account:** No account required. No registration or login required. Immediate access without authentication walls.
- **Hidden Fees:** Zero hidden fees. No paywalls, no trial expirations, no watermarks placed on exported files.
- **Commercial Use:** Allowed for personal, commercial, academic, and enterprise workflows.

---

## Comparison with Traditional Cloud Converters

| Feature | ${SITE_CONFIG.name} | Competitors (Smallpdf, iLovePDF, Adobe Online) |
|---|---|---|
| **Monthly Subscription** | **$0 / Free** | $9 - $16 / month |
| **Free Tier Daily Limits** | **Unlimited** | Usually 1 or 2 tasks per day |
| **File Privacy** | **Client-First & Zero Retention** | Stored on third-party cloud servers |
| **Watermark on Free Export** | **Never** | Often forced or restricted |
| **Account Required** | **No** | Mandatory email / Google sign-in |
| **Offline Support** | **Yes (PWA & Client-Side)** | No (requires internet upload) |

---

## Enterprise & High-Volume Access

For high-volume server integrations or dedicated on-premise deployments:
- API access is available under self-hosted Docker instances.
- Contact: \`${SITE_CONFIG.emails.contact}\`
`;
}

export function buildSecurityTxt(): string {
  return `Contact: mailto:${SITE_CONFIG.emails.security}
Preferred-Languages: en, fr
Canonical: ${SITE_CONFIG.url}/.well-known/security.txt
Policy: ${SITE_CONFIG.url}/security
Expires: 2027-11-01T00:00:00.000Z
`;
}
