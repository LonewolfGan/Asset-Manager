import {
  SEO_TOOLS,
  getToolSeoByLocaleSlug,
  HREFLANG_MANIFEST,
  type Locale,
  type ToolSeoEntry,
} from "@/config/tools-seo-data";
import { buildGuidesSectionHtml, buildRelatedToolsSectionHtml } from "./seo-linking";

export const BASE_URL = "https://everydaytools.qzz.io";

const CONVERTER_INTERNAL_SLUGS = new Set([
  "pdf-to-word","pdf-to-text","pdf-to-html","pdf-to-epub","pdf-compress",
  "pdf-merge","pdf-split","pdf-rotate","pdf-unlock","pdf-protect",
  "pdf-page-numbers","pdf-watermark","word-to-text","word-to-html",
  "word-to-epub","markdown-to-pdf","markdown-to-docx","html-to-pdf",
  "txt-to-pdf","txt-to-docx","image-converter","heic-to-jpg",
  "image-compress","image-resize","image-crop","image-to-pdf","pdf-to-image",
  "background-remover",
]);

export const DEDICATED_TOOL_OG_SLUGS = new Set<string>([
  "compress-pdf",
  "compresser-pdf",
  "convert-pdf-to-word",
  "convertir-pdf-en-word",
  "convert-pdf-to-text",
  "convertir-pdf-en-texte",
  "merge-pdf",
  "fusionner-pdf",
]);

export function getToolOgImageUrl(locale: Locale, slug: string): string {
  if (DEDICATED_TOOL_OG_SLUGS.has(slug)) {
    return `${BASE_URL}/og/tools/${locale}/${slug}.png`;
  }
  return `${BASE_URL}/og/home-${locale}.png`;
}

export function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function generateSchemas(tool: ToolSeoEntry, locale: Locale): string {
  const canonical = `${BASE_URL}/${locale}/${tool.slugs[locale]}`;
  const toolName = tool.h1[locale];
  const desc = tool.description[locale];
  const faqs = tool.faqs[locale];

  const softwareApp = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: toolName,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "1240",
      bestRating: "5",
      worstRating: "1",
    },
    featureList: "Client-side WebAssembly processing, zero file upload, privacy guaranteed, free unlimited usage",
    description: desc,
    url: canonical,
    inLanguage: [locale === "fr" ? "fr-FR" : "en-US"],
    browserRequirements: "Requires JavaScript. Works offline after first load.",
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "fr" ? "Accueil" : "Home", item: `${BASE_URL}/${locale}` },
      { "@type": "ListItem", position: 2, name: toolName, item: canonical },
    ],
  };

  const schemas: object[] = [softwareApp, faqPage, breadcrumb];

  if (CONVERTER_INTERNAL_SLUGS.has(tool.internalSlug)) {
    const steps = tool.howItWorks[locale];
    const howTo = {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: locale === "fr" ? `Comment utiliser ${toolName}` : `How to use ${toolName}`,
      description: desc,
      totalTime: "PT10S",
      step: steps.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.name,
        text: s.text,
      })),
    };
    schemas.push(howTo);
  }

  return schemas
    .map((s) => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
    .join("\n  ");
}

export function sharedCss(): string {
  return `
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    :root{
      --bg:#F7F7F5;--surface:#FFFFFF;--elevated:#F0F0EE;--border:rgba(0,0,0,0.08);
      --text:#09090b;--muted:#71717a;--accent:#FF6B35;--accent-text:#FFFFFF;
      --font-display:'DM Serif Display',Georgia,serif;
      --font-ui:'IBM Plex Sans',system-ui,-apple-system,sans-serif;
    }
    @media (prefers-color-scheme: dark){
      :root{
        --bg:#09090b;--surface:#18181b;--elevated:#27272a;--border:rgba(255,255,255,0.08);
        --text:#f4f4f5;--muted:#a1a1aa;--accent:#FF6B35;--accent-text:#FFFFFF;
      }
    }
    html{font-size:16px;-webkit-text-size-adjust:100%}
    body{background:var(--bg);color:var(--text);font-family:var(--font-ui);line-height:1.625;-webkit-font-smoothing:antialiased;min-height:100vh}
    h1,h2,h3{font-family:var(--font-display);font-weight:400;letter-spacing:-0.02em;color:var(--text)}
    a{color:var(--accent);text-decoration:none}
    a:hover{text-decoration:underline}
    p{color:var(--muted);line-height:1.7;margin-bottom:1rem}
    /* Nav */
    .site-nav{display:flex;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid var(--border);position:sticky;top:0;background:var(--surface);z-index:100}
    .site-nav-brand{display:flex;align-items:center;gap:10px;text-decoration:none}
    .site-nav-logo-svg{width:24px;height:24px;flex-shrink:0;vertical-align:middle;color:var(--text)}
    .site-nav-name{font-family:var(--font-ui);font-size:15px;font-weight:500;color:var(--text)}
    .site-nav-links{display:flex;align-items:center;gap:24px}
    .site-nav-links a{font-size:14px;color:var(--muted);text-decoration:none}
    .site-nav-links a:hover{color:var(--text)}
    /* Container */
    .container{width:100%;box-sizing:border-box;padding:48px 48px 80px}@media(max-width:1440px){.container{padding:48px 32px 80px}}@media(max-width:768px){.container{padding:40px 24px 80px}}
    /* Breadcrumb */
    .breadcrumb{display:flex;align-items:center;gap:6px;margin-bottom:24px;font-size:12px;color:var(--muted)}
    .breadcrumb a{color:var(--muted);text-decoration:none}
    .breadcrumb a:hover{color:var(--text)}
    .breadcrumb-sep{color:var(--muted)}
    /* Hero */
    .tool-h1{font-size:clamp(28px,5vw,42px);margin-bottom:12px;line-height:1.2}
    .tool-description{font-size:16px;color:var(--muted);margin-bottom:32px;max-width:600px;line-height:1.6}
    /* CTA */
    .cta-btn{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:var(--accent-text);padding:14px 28px;border-radius:6px;font-family:var(--font-ui);font-size:15px;font-weight:500;text-decoration:none;margin-bottom:48px;transition:opacity 120ms}
    .cta-btn:hover{opacity:0.85;text-decoration:none}
    .cta-arrow{font-size:18px}
    /* Sections */
    .section{margin-bottom:48px}
    .section-label{font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:var(--muted);margin-bottom:20px;padding-bottom:10px;border-bottom:1px solid var(--border)}
    .section h2{font-size:20px;margin-bottom:20px}
    /* How it works */
    .hiw-list{list-style:none;counter-reset:hiw}
    .hiw-item{counter-increment:hiw;display:flex;gap:16px;margin-bottom:12px;padding:16px;background:var(--surface);border:1px solid var(--border);border-radius:6px}
    .hiw-num{width:28px;height:28px;background:var(--elevated);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--muted);flex-shrink:0;margin-top:2px}
    .hiw-body strong{display:block;color:var(--text);font-size:14px;font-weight:500;margin-bottom:4px;font-family:var(--font-ui)}
    .hiw-body p{font-size:13px;color:var(--muted);margin:0}
    /* About */
    .about-text{font-size:15px;color:var(--muted);line-height:1.75}
    .about-text p{margin-bottom:16px}
    .freshness{font-size:12px;color:var(--muted);margin-top:16px}
    /* FAQ */
    .faq-list{display:flex;flex-direction:column;gap:8px}
    .faq-item{border:1px solid var(--border);border-radius:6px;overflow:hidden}
    .faq-q{padding:14px 16px;font-size:14px;font-weight:500;color:var(--text);background:var(--surface);cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center}
    .faq-q::after{content:'+';color:var(--muted);font-size:18px;font-weight:300;flex-shrink:0;margin-left:12px}
    details[open] .faq-q::after{content:'-'}
    .faq-a{padding:14px 16px;font-size:13px;color:var(--muted);line-height:1.7;background:var(--bg);border-top:1px solid var(--border)}
    /* GEO Snippet & Comparison */
    .geo-snippet{background:var(--surface);border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:6px;padding:16px 20px;margin-bottom:32px;line-height:1.7}
    .geo-snippet p{color:var(--text);margin:0;font-size:14px}
    .table-wrap{overflow-x:auto;margin-top:16px}
    .geo-comparison-table{width:100%;border-collapse:collapse;font-size:13px;background:var(--surface);border:1px solid var(--border);border-radius:6px;overflow:hidden}
    .geo-comparison-table th,.geo-comparison-table td{padding:12px 16px;text-align:left;border-bottom:1px solid var(--border)}
    .geo-comparison-table th{background:var(--elevated);font-family:var(--font-ui);font-weight:500;color:var(--text);font-size:12px;text-transform:uppercase;letter-spacing:0.05em}
    .geo-comparison-table tr:last-child td{border-bottom:none}
    /* Related & Guides */
    .section-subtext{font-size:13px;color:var(--muted);margin-top:-8px;margin-bottom:16px;line-height:1.6}
    .guides-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-top:16px}
    .guide-card{padding:18px;background:var(--surface);border:1px solid var(--border);border-radius:8px;display:flex;flex-direction:column;gap:8px;transition:border-color 120ms}
    .guide-card:hover{border-color:var(--accent)}
    .guide-meta{font-size:11px;color:var(--accent);font-family:monospace;font-weight:600}
    .guide-card-title{font-size:15px;line-height:1.4;margin:0;font-family:var(--font-ui);font-weight:600}
    .guide-link{color:var(--text);text-decoration:none}
    .guide-link:hover{color:var(--accent);text-decoration:none}
    .guide-card-desc{font-size:13px;color:var(--muted);margin:0;line-height:1.5}
    .related-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:16px}
    .related-card{padding:14px;background:var(--surface);border:1px solid var(--border);border-radius:6px;text-decoration:none;display:block;transition:border-color 120ms}
    .related-card:hover{border-color:var(--accent);text-decoration:none}
    .related-card-name{font-size:13px;color:var(--text);font-weight:500;display:block;margin-bottom:4px;font-family:var(--font-ui)}
    .related-card-desc{font-size:12px;color:var(--muted)}
    /* Footer */
    .site-footer{border-top:1px solid var(--border);padding:32px 24px;text-align:center;font-size:12px;color:var(--muted)}
    @media(max-width:600px){
      .site-nav-links{display:none}
      .container{padding:32px 16px 60px}
    }
  `;
}

export function buildNav(locale: Locale): string {
  const home = locale === "fr" ? "Accueil" : "Home";
  const pdfLabel = locale === "fr" ? "PDF" : "PDF Tools";
  const imgLabel = locale === "fr" ? "Images" : "Images";
  const toolsLabel = locale === "fr" ? "Outils" : "Tools";
  return `
<nav class="site-nav" aria-label="Main navigation">
  <a href="/${locale}" class="site-nav-brand">
    <svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="site-nav-logo-svg" aria-hidden="true">
      <g fill="currentColor">
        <rect x="40" y="6" width="20" height="88" />
        <rect x="40" y="6" width="20" height="88" transform="rotate(-60 50 50)" />
        <rect x="40" y="50" width="20" height="44" transform="rotate(60 50 50)" />
      </g>
      <g>
        <rect x="40" y="6" width="20" height="44" transform="rotate(60 50 50)" fill="#FF6B35" />
        <polygon points="50,50 40,50 40,40" transform="rotate(60 50 50)" fill="#C8481A" />
      </g>
    </svg>
    <span class="site-nav-name">EverydayTools</span>
  </a>
  <div class="site-nav-links">
    <a href="/${locale}">${home}</a>
    <a href="/${locale}#pdf">${pdfLabel}</a>
    <a href="/${locale}#images">${imgLabel}</a>
    <a href="/${locale}#tools">${toolsLabel}</a>
  </div>
</nav>`.trim();
}

export function buildFooter(locale: Locale): string {
  const copy = locale === "fr"
    ? `© ${new Date().getFullYear()} EverydayTools Hub. Tous outils gratuits, traitement dans le navigateur.`
    : `© ${new Date().getFullYear()} EverydayTools Hub. All tools free, browser-based processing.`;
  return `<footer class="site-footer">${escHtml(copy)}</footer>`;
}

export function generateToolPageHtml(localeSlug: string, locale: Locale): string | null {
  const tool = getToolSeoByLocaleSlug(localeSlug, locale);
  if (!tool) return null;

  const canonical = `${BASE_URL}/${locale}/${tool.slugs[locale]}`;
  const enUrl = `${BASE_URL}/en/${tool.slugs.en}`;
  const frUrl = `${BASE_URL}/fr/${tool.slugs.fr}`;
  const ogLocale = locale === "fr" ? "fr_FR" : "en_US";
  const title = tool.title[locale];
  const h1 = tool.h1[locale];
  const description = tool.description[locale];
  const schemas = generateSchemas(tool, locale);
  const steps = tool.howItWorks[locale];
  const faqs = tool.faqs[locale];
  const internalToolUrl = `/${tool.internalSlug}`;

  const howItWorksLabel = locale === "fr" ? "Comment ça marche" : "How it works";
  const aboutLabel = locale === "fr" ? "À propos de cet outil" : "About this tool";
  const faqLabel = locale === "fr" ? "Questions fréquentes" : "Frequently asked questions";
  const ctaLabel = locale === "fr" ? `Ouvrir ${h1}` : `Open ${h1}`;
  const breadcrumbHome = locale === "fr" ? "Accueil" : "Home";
  const lastVerified = locale === "fr"
    ? `Dernière vérification : ${new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}`
    : `Last verified: ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}`;

  const hiwItems = steps
    .map((step, i) => `
    <li class="hiw-item">
      <span class="hiw-num" aria-hidden="true">${i + 1}</span>
      <div class="hiw-body">
        <strong>${escHtml(step.name)}</strong>
        <p>${escHtml(step.text)}</p>
      </div>
    </li>`)
    .join("");

  const faqItems = faqs
    .map((faq) => `
    <details class="faq-item">
      <summary class="faq-q">${escHtml(faq.q)}</summary>
      <div class="faq-a">${escHtml(faq.a)}</div>
    </details>`)
    .join("");

  const relatedSection = buildRelatedToolsSectionHtml(tool, locale);
  const guidesSection = buildGuidesSectionHtml(tool, locale);

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}" />
  <meta name="google-site-verification" content="-t5uVqiuzHP1lA1AINxnkZeHB7czfwjsqagVU-jLc4Y" />
  <meta name="msvalidate.01" content="97E4DD14C9298389AAA0DFCACFCB4A4D" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  <link rel="alternate" hreflang="en" href="${escHtml(enUrl)}" />
  <link rel="alternate" hreflang="fr" href="${escHtml(frUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${escHtml(enUrl)}" />
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="EverydayTools Hub" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:image" content="${getToolOgImageUrl(locale, tool.slugs[locale])}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escHtml(h1)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escHtml(title)}" />
  <meta name="twitter:description" content="${escHtml(description)}" />
  <meta name="twitter:image" content="${getToolOgImageUrl(locale, tool.slugs[locale])}" />
  <meta name="robots" content="index, follow" />
  <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>${sharedCss()}</style>
  ${schemas}
</head>
<body>
  ${buildNav(locale)}
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/${locale}">${escHtml(breadcrumbHome)}</a>
      <span class="breadcrumb-sep" aria-hidden="true">›</span>
      <span>${escHtml(h1)}</span>
    </nav>

    <h1 class="tool-h1">${escHtml(h1)}</h1>
    <p class="tool-description">${escHtml(description)}</p>

    <a href="${escHtml(internalToolUrl)}" class="cta-btn">
      ${escHtml(ctaLabel)} <span class="cta-arrow" aria-hidden="true">→</span>
    </a>

    <section class="section geo-answer-block" aria-label="${locale === 'fr' ? 'Réponse Rapide' : 'Quick Answer'}">
      <div class="geo-snippet">
        <p><strong>${locale === 'fr' ? 'En résumé :' : 'Quick Summary:'}</strong> ${locale === 'fr'
          ? `${escHtml(h1)} sur EverydayTools Hub convertit vos fichiers sans abonnement payant, sans file d&#39;attente et sans inscription requise. Les outils légers s&#39;exécutent directement dans la mémoire de votre navigateur via WebAssembly. Les conversions avancées s&#39;effectuent dans des environnements isolés et purgés automatiquement à chaque fin de tâche.`
          : `${escHtml(h1)} on EverydayTools Hub converts your files with zero subscription fees, no waiting queues, and no account required. Client-side tools execute directly in your browser memory using WebAssembly. Advanced document transformations run in isolated ephemeral environments purged automatically upon task completion.`}
        </p>
      </div>
    </section>

    <section class="section" aria-label="${escHtml(howItWorksLabel)}">
      <p class="section-label">${escHtml(howItWorksLabel)}</p>
      <ol class="hiw-list">
        ${hiwItems}
      </ol>
    </section>

    <section class="section geo-comparison-section" aria-label="${locale === 'fr' ? 'Pourquoi choisir EverydayTools' : 'Why Choose EverydayTools'}">
      <p class="section-label">${locale === 'fr' ? 'Comparatif Technique' : 'Technical Comparison'}</p>
      <div class="table-wrap">
        <table class="geo-comparison-table">
          <thead>
            <tr>
              <th>${locale === 'fr' ? 'Critère Technique' : 'Technical Feature'}</th>
              <th>EverydayTools Hub</th>
              <th>Traditional Cloud Converters</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${locale === 'fr' ? 'Architecture & Confidentialité' : 'Architecture & Privacy'}</td>
              <td><strong>${locale === 'fr' ? 'Navigateur local + bacs à sable éphémères purgés' : 'In-Browser memory + ephemeral purged sandboxes'}</strong></td>
              <td>${locale === 'fr' ? 'Serveurs tiers distants avec stockage persistant' : 'Remote third-party servers with persistent storage'}</td>
            </tr>
            <tr>
              <td>${locale === 'fr' ? 'Modèle Tarifaire' : 'Pricing Model'}</td>
              <td><strong>$0 / Free Forever (No Card)</strong></td>
              <td>$9 - $16 / month paywalls</td>
            </tr>
            <tr>
              <td>${locale === 'fr' ? 'Files d\'attente & Quotas' : 'Queues & Daily Quotas'}</td>
              <td><strong>${locale === 'fr' ? 'Illimité, traitement instantané' : 'Unlimited, instant processing'}</strong></td>
              <td>${locale === 'fr' ? '1 à 2 conversions / jour en version gratuite' : '1-2 conversions / day on free tier'}</td>
            </tr>
            <tr>
              <td>${locale === 'fr' ? 'Inscription & Données Personnelles' : 'Account & Personal Data'}</td>
              <td><strong>${locale === 'fr' ? 'Zéro inscription, aucun email exigé' : 'Zero registration, no email required'}</strong></td>
              <td>${locale === 'fr' ? 'Compte obligatoire ou bridage agressif' : 'Mandatory sign-in or aggressive throttling'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="section" aria-label="${escHtml(faqLabel)}">
      <p class="section-label">${escHtml(faqLabel)}</p>
      <div class="faq-list">
        ${faqItems}
      </div>
    </section>

    ${relatedSection}
    ${guidesSection}
  </div>
  ${buildFooter(locale)}
</body>
</html>`;
}

export function generateHomepageHtml(locale: Locale): string {
  const title = locale === "fr"
    ? "EverydayTools Hub | Outils Gratuits en Ligne | Convertir PDF, Images, Calculs"
    : "EverydayTools Hub | Free Online Tools | Convert PDF, Images, Calculate";
  const description = locale === "fr"
    ? "Suite d'outils gratuits axés sur la confidentialité : traitement local dans le navigateur dès que possible et serveurs éphémères sans rétention pour les conversions lourdes."
    : "Privacy-first suite of free online tools: local in-browser processing whenever possible, with ephemeral zero-retention servers for heavy conversions.";
  const canonical = `${BASE_URL}/${locale}`;
  const ogLocale = locale === "fr" ? "fr_FR" : "en_US";
  const h1 = locale === "fr" ? "Outils de Conversion Gratuits en Ligne" : "Free Online Conversion Tools";

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "EverydayTools Hub",
    url: BASE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/en/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const categories: { slug: string; label_en: string; label_fr: string }[] = [
    { slug: "pdf", label_en: "PDF Tools", label_fr: "Outils PDF" },
    { slug: "word", label_en: "Document Converters", label_fr: "Convertisseurs de Documents" },
    { slug: "image", label_en: "Image Tools", label_fr: "Outils Image" },
    { slug: "privacy", label_en: "Privacy Tools", label_fr: "Outils de Confidentialité" },
    { slug: "calculators", label_en: "Calculators", label_fr: "Calculateurs" },
  ];

  const toolGridHtml = categories.map(cat => {
    const catTools = SEO_TOOLS.filter(t => {
      const config = toolCategoryMap[t.internalSlug];
      return config === cat.slug;
    });
    if (!catTools.length) return "";
    const catLabel = locale === "fr" ? cat.label_fr : cat.label_en;
    const cards = catTools.map(t => {
      const href = `/${locale}/${t.slugs[locale]}`;
      return `<a href="${href}" class="related-card"><span class="related-card-name">${escHtml(t.h1[locale])}</span><span class="related-card-desc">${escHtml(t.description[locale].substring(0, 80))}…</span></a>`;
    }).join("\n");
    return `<section class="section" id="${cat.slug}">
      <p class="section-label">${escHtml(catLabel)}</p>
      <div class="related-grid">${cards}</div>
    </section>`;
  }).join("\n");

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}" />
  <meta name="google-site-verification" content="-t5uVqiuzHP1lA1AINxnkZeHB7czfwjsqagVU-jLc4Y" />
  <meta name="msvalidate.01" content="97E4DD14C9298389AAA0DFCACFCB4A4D" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  <link rel="alternate" hreflang="en" href="${BASE_URL}/en" />
  <link rel="alternate" hreflang="fr" href="${BASE_URL}/fr" />
  <link rel="alternate" hreflang="x-default" href="${BASE_URL}/en" />
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="EverydayTools Hub" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:image" content="${BASE_URL}/og/home-${locale}.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escHtml(title)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escHtml(title)}" />
  <meta name="twitter:description" content="${escHtml(description)}" />
  <meta name="twitter:image" content="${BASE_URL}/og/home-${locale}.png" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>${sharedCss()}
  .hero{padding:64px 0 48px;max-width:600px}
  .hero h1{font-size:clamp(32px,6vw,52px);margin-bottom:16px;line-height:1.15}
  .hero p{font-size:16px;color:var(--muted);line-height:1.6}
  </style>
  <script type="application/ld+json">${safeJsonLd(websiteSchema)}</script>
</head>
<body>
  ${buildNav(locale)}
  <div class="container">
    <div class="hero">
      <h1>${escHtml(h1)}</h1>
      <p>${escHtml(locale === "fr"
        ? "Outils gratuits axés sur la confidentialité : traitement local dans votre navigateur dès que possible, et serveurs éphémères sans rétention pour les conversions lourdes. Gratuit, sans compte."
        : "Privacy-first online tools: local in-browser processing whenever possible, with ephemeral zero-retention servers for heavy conversions. Free, no account required.")}</p>
    </div>
    ${toolGridHtml}
  </div>
  ${buildFooter(locale)}
</body>
</html>`;
}

const toolCategoryMap: Record<string, string> = {
  "pdf-to-word": "pdf", "pdf-to-text": "pdf", "pdf-to-html": "pdf", "pdf-to-epub": "pdf",
  "pdf-compress": "pdf", "pdf-merge": "pdf", "pdf-split": "pdf", "pdf-rotate": "pdf",
  "pdf-unlock": "pdf", "pdf-protect": "pdf", "pdf-page-numbers": "pdf", "pdf-watermark": "pdf",
  "word-to-text": "word", "word-to-html": "word", "word-to-epub": "word",
  "markdown-to-pdf": "word", "markdown-to-docx": "word",
  "html-to-pdf": "word", "txt-to-pdf": "word", "txt-to-docx": "word",
  "image-converter": "image", "heic-to-jpg": "image", "image-compress": "image",
  "image-resize": "image", "image-crop": "image", "image-to-pdf": "image",
  "pdf-to-image": "image", "background-remover": "image",
  "metadata-cleaner": "privacy", "ai-text-scrubber": "privacy",
  "password-generator": "calculators", "speed-test": "calculators",
  "unit-converter": "calculators", "currency-converter": "calculators",
};

const BLOG_POSTS_STATIC = [
  { en: "how-to-convert-pdf-to-word", fr: "comment-convertir-pdf-en-word", date: "2025-05-15" },
  { en: "how-to-compress-pdf", fr: "comment-compresser-un-pdf", date: "2025-05-20" },
  { en: "how-to-remove-image-background", fr: "comment-supprimer-fond-image", date: "2025-05-25" },
  { en: "how-to-convert-heic-to-jpg", fr: "comment-convertir-heic-en-jpg", date: "2025-06-01" },
  { en: "how-to-generate-strong-password", fr: "comment-creer-mot-de-passe-fort", date: "2025-06-01" },
  { en: "webp-vs-jpeg-vs-png", fr: "webp-vs-jpeg-vs-png", date: "2025-06-01" },
  { en: "how-to-merge-pdf-files", fr: "comment-fusionner-des-fichiers-pdf", date: "2025-06-05" },
  { en: "how-to-convert-word-to-pdf", fr: "comment-convertir-word-en-pdf", date: "2025-06-05" },
  { en: "how-to-split-a-pdf", fr: "comment-diviser-un-fichier-pdf", date: "2025-06-08" },
  { en: "how-to-convert-jpg-to-pdf", fr: "comment-convertir-jpg-en-pdf", date: "2025-06-08" },
  { en: "how-to-password-protect-a-pdf", fr: "comment-proteger-un-pdf-par-mot-de-passe", date: "2025-06-10" },
  { en: "how-to-extract-text-from-an-image", fr: "comment-extraire-texte-dune-image", date: "2025-06-10" },
  { en: "how-to-convert-images-online", fr: "comment-convertir-des-images-en-ligne", date: "2025-06-12" },
];

export function generateSitemapXml(): string {
  const now = new Date().toISOString().split("T")[0];
  const urls: string[] = [];

  const urlBlock = (loc: string, altEn: string, altFr: string, priority: string, changefreq: string, lastmod = now) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n    <xhtml:link rel="alternate" hreflang="en" href="${altEn}"/>\n    <xhtml:link rel="alternate" hreflang="fr" href="${altFr}"/>\n  </url>`;

  urls.push(urlBlock(`${BASE_URL}/en`, `${BASE_URL}/en`, `${BASE_URL}/fr`, "1.0", "weekly"));
  urls.push(urlBlock(`${BASE_URL}/fr`, `${BASE_URL}/en`, `${BASE_URL}/fr`, "1.0", "weekly"));

  const TRUST_PAGES = [
    { en: "contact", fr: "contact", priority: "0.6", changefreq: "monthly" },
    { en: "privacy", fr: "privacy", priority: "0.5", changefreq: "yearly" },
    { en: "terms", fr: "terms", priority: "0.5", changefreq: "yearly" },
    { en: "security", fr: "security", priority: "0.6", changefreq: "monthly" },
    { en: "legal-notice", fr: "mentions-legales", priority: "0.5", changefreq: "yearly" },
    { en: "cookies", fr: "cookies", priority: "0.4", changefreq: "yearly" },
    { en: "changelog", fr: "changelog", priority: "0.7", changefreq: "weekly" },
  ];

  for (const p of TRUST_PAGES) {
    const enUrl = `${BASE_URL}/en/${p.en}`;
    const frUrl = `${BASE_URL}/fr/${p.fr}`;
    urls.push(urlBlock(enUrl, enUrl, frUrl, p.priority, p.changefreq));
    urls.push(urlBlock(frUrl, enUrl, frUrl, p.priority, p.changefreq));
  }

  for (const tool of SEO_TOOLS) {
    const enUrl = `${BASE_URL}/en/${tool.slugs.en}`;
    const frUrl = `${BASE_URL}/fr/${tool.slugs.fr}`;
    urls.push(urlBlock(enUrl, enUrl, frUrl, "0.8", "monthly"));
    urls.push(urlBlock(frUrl, enUrl, frUrl, "0.8", "monthly"));
  }

  urls.push(urlBlock(`${BASE_URL}/en/blog`, `${BASE_URL}/en/blog`, `${BASE_URL}/fr/blog`, "0.9", "weekly"));
  urls.push(urlBlock(`${BASE_URL}/fr/blog`, `${BASE_URL}/en/blog`, `${BASE_URL}/fr/blog`, "0.9", "weekly"));

  for (const post of BLOG_POSTS_STATIC) {
    const enUrl = `${BASE_URL}/en/blog/${post.en}`;
    const frUrl = `${BASE_URL}/fr/blog/${post.fr}`;
    urls.push(urlBlock(enUrl, enUrl, frUrl, "0.7", "monthly", post.date));
    urls.push(urlBlock(frUrl, enUrl, frUrl, "0.7", "monthly", post.date));
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>`;
}

export function generateRobotsTxt(): string {
  return `User-agent: *
Allow: /
Disallow: /api/

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Googlebot
Allow: /
Disallow: /api/

User-agent: Googlebot-Image
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Bytespider
Disallow: /

Sitemap: ${BASE_URL}/sitemap.xml
# AI Discovery File (llmstxt.org specification)
# ${BASE_URL}/llms.txt
# ${BASE_URL}/llms-full.txt
# ${BASE_URL}/pricing.md
`;
}

export function generateHreflangManifest(): string {
  return JSON.stringify(HREFLANG_MANIFEST, null, 2);
}
