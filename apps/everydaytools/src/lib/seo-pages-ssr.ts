import { BLOG_POSTS } from "../config/blog-data";
import { type Locale } from "../config/tools-seo-data";
import { sharedCss, buildNav, buildFooter, escHtml, safeJsonLd, BASE_URL } from "./seo-ssr";

export interface TrustPageSpec {
  key: string;
  enSlug: string;
  frSlug: string;
  title: { en: string; fr: string };
  description: { en: string; fr: string };
  h1: { en: string; fr: string };
  summary: { en: string; fr: string };
}

export const TRUST_PAGE_SPECS: TrustPageSpec[] = [
  {
    key: "contact",
    enSlug: "contact",
    frSlug: "contact",
    title: { en: "Contact | EverydayTools Hub", fr: "Contact | EverydayTools Hub" },
    description: {
      en: "Contact the EverydayTools Hub team for bug reports, privacy questions, or tool requests.",
      fr: "Contacter l'équipe EverydayTools Hub pour signaler un bug, poser une question ou suggérer un outil.",
    },
    h1: { en: "Contact EverydayTools Hub", fr: "Contacter EverydayTools Hub" },
    summary: {
      en: "Reach out for bug reports, feature requests, or security and GDPR questions.",
      fr: "Écrivez-nous pour signaler un bug, demander un outil ou poser une question sécurité et RGPD.",
    },
  },
  {
    key: "privacy",
    enSlug: "privacy",
    frSlug: "privacy",
    title: { en: "Privacy Policy | EverydayTools Hub", fr: "Politique de confidentialité | EverydayTools Hub" },
    description: {
      en: "Privacy Policy and GDPR commitments for EverydayTools Hub: browser-local first and zero permanent file retention.",
      fr: "Politique de confidentialité et engagements RGPD EverydayTools Hub : traitement local prioritaire et zéro stockage permanent.",
    },
    h1: { en: "Privacy Policy", fr: "Politique de confidentialité" },
    summary: {
      en: "Most tools run locally in your browser. Heavy server conversions execute in ephemeral sandboxes purged automatically after processing.",
      fr: "La majorité des outils tourne en local dans votre navigateur. Les traitements serveur lourds sont exécutés en bac à sable éphémère sans rétention.",
    },
  },
  {
    key: "terms",
    enSlug: "terms",
    frSlug: "terms",
    title: { en: "Terms of Service | EverydayTools Hub", fr: "Conditions d'utilisation | EverydayTools Hub" },
    description: {
      en: "Terms of Service for using EverydayTools Hub's 114 free file, image, and developer utilities.",
      fr: "Conditions générales d'utilisation des 114 outils gratuits EverydayTools Hub.",
    },
    h1: { en: "Terms of Service", fr: "Conditions d'utilisation" },
    summary: {
      en: "Free access terms, acceptable use guidelines, and ephemeral file handling guarantees.",
      fr: "Conditions d'accès gratuit, règles d'utilisation acceptable et garanties de traitement éphémère.",
    },
  },
  {
    key: "security",
    enSlug: "security",
    frSlug: "security",
    title: { en: "Security & Disclosure | EverydayTools Hub", fr: "Sécurité & Signalement | EverydayTools Hub" },
    description: {
      en: "Security practices, sandbox isolation, and responsible vulnerability disclosure at EverydayTools Hub.",
      fr: "Pratiques de sécurité, isolation des conteneurs et signalement responsable sur EverydayTools Hub.",
    },
    h1: { en: "Security & Responsible Disclosure", fr: "Sécurité & Signalement Responsable" },
    summary: {
      en: "Strict CSP, isolated temporary sandboxes, HTTPS enforcement, and clear vulnerability reporting instructions.",
      fr: "Politique CSP stricte, isolation temporaire des traitements serveur, chiffrement HTTPS et procédure de signalement.",
    },
  },
  {
    key: "legal-notice",
    enSlug: "legal-notice",
    frSlug: "mentions-legales",
    title: { en: "Legal Notice | EverydayTools Hub", fr: "Mentions légales | EverydayTools Hub" },
    description: {
      en: "Statutory legal notice, publisher details, and hosting infrastructure for EverydayTools Hub.",
      fr: "Mentions légales obligatoires, éditeur et hébergeur du service EverydayTools Hub.",
    },
    h1: { en: "Legal Notice", fr: "Mentions légales" },
    summary: {
      en: "Publisher identification, contact details, and cloud hosting provider disclosures.",
      fr: "Identification de l'éditeur, coordonnées de contact et informations d'hébergement.",
    },
  },
  {
    key: "cookies",
    enSlug: "cookies",
    frSlug: "cookies",
    title: { en: "Cookie & Tracker Policy | EverydayTools Hub", fr: "Politique des cookies et traceurs | EverydayTools Hub" },
    description: {
      en: "Transparent inventory of localStorage keys and privacy-first analytics used by EverydayTools Hub.",
      fr: "Inventaire transparent du stockage local (thème, langue, consentement) et mesure d'audience respectueuse sur EverydayTools Hub.",
    },
    h1: { en: "Cookie & Tracker Policy", fr: "Politique des cookies et traceurs" },
    summary: {
      en: "Zero third-party ad cookies. Only essential local preferences for theme, language, and consent state.",
      fr: "Aucun traceur publicitaire tiers. Uniquement des préférences locales de thème, langue et consentement.",
    },
  },
  {
    key: "changelog",
    enSlug: "changelog",
    frSlug: "changelog",
    title: { en: "Changelog | EverydayTools Hub", fr: "Mises à jour | EverydayTools Hub" },
    description: {
      en: "Release history and product updates for EverydayTools Hub: new tools, performance upgrades, and privacy enhancements.",
      fr: "Historique des versions et mises à jour d'EverydayTools Hub : nouveaux outils, gains de rapidité et confidentialité.",
    },
    h1: { en: "Changelog & Releases", fr: "Mises à jour & Nouveautés" },
    summary: {
      en: "Follow every release from v2.0.0 to v2.5.0 across 114 tools, hybrid AI cutout, OCR improvements, and SSG indexing.",
      fr: "Suivez toutes les versions de la v2.0.0 à la v2.5.0 : 114 outils actifs, détourage IA hybride, OCR multilingue et indexation complète.",
    },
  },
];

export function generateTrustPageHtml(spec: TrustPageSpec, locale: Locale): string {
  const slug = locale === "fr" ? spec.frSlug : spec.enSlug;
  const canonical = `${BASE_URL}/${locale}/${slug}`;
  const enUrl = `${BASE_URL}/en/${spec.enSlug}`;
  const frUrl = `${BASE_URL}/fr/${spec.frSlug}`;
  const ogLocale = locale === "fr" ? "fr_FR" : "en_US";

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(spec.title[locale])}</title>
  <meta name="description" content="${escHtml(spec.description[locale])}" />
  <link rel="canonical" href="${escHtml(canonical)}" data-rh="true" />
  <link rel="alternate" hreflang="en" href="${escHtml(enUrl)}" data-rh="true" />
  <link rel="alternate" hreflang="fr" href="${escHtml(frUrl)}" data-rh="true" />
  <link rel="alternate" hreflang="x-default" href="${escHtml(enUrl)}" data-rh="true" />
  <meta property="og:title" content="${escHtml(spec.title[locale])}" />
  <meta property="og:description" content="${escHtml(spec.description[locale])}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="EverydayTools Hub" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:image" content="${BASE_URL}/og/home-${locale}.png" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>${sharedCss()}</style>
</head>
<body>
  ${buildNav(locale)}
  <div class="container">
    <main style="padding:48px 0;max-width:760px">
      <h1>${escHtml(spec.h1[locale])}</h1>
      <p style="margin-top:16px;color:var(--muted)">${escHtml(spec.summary[locale])}</p>
    </main>
  </div>
  ${buildFooter(locale)}
</body>
</html>`;
}

export function generateBlogIndexHtml(locale: Locale): string {
  const canonical = `${BASE_URL}/${locale}/blog`;
  const enUrl = `${BASE_URL}/en/blog`;
  const frUrl = `${BASE_URL}/fr/blog`;
  const ogLocale = locale === "fr" ? "fr_FR" : "en_US";
  const title = locale === "fr" ? "Blog & Guides Pratiques | EverydayTools Hub" : "Blog & Practical Guides | EverydayTools Hub";
  const description = locale === "fr"
    ? "Guides pratiques gratuits pour convertir, compresser, sécuriser et optimiser vos fichiers et images en ligne."
    : "Practical guides and tutorials to convert, compress, secure, and optimize documents, images, and code online.";

  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: title,
    description,
    url: canonical,
  };

  const linksHtml = BLOG_POSTS.map((post) => {
    const href = `/${locale}/blog/${post.slug[locale]}`;
    return `<a href="${href}" class="related-card"><span class="related-card-name">${escHtml(post.title[locale])}</span><span class="related-card-desc">${escHtml(post.description[locale].slice(0, 90))}…</span></a>`;
  }).join("\n");

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}" />
  <link rel="canonical" href="${escHtml(canonical)}" data-rh="true" />
  <link rel="alternate" hreflang="en" href="${escHtml(enUrl)}" data-rh="true" />
  <link rel="alternate" hreflang="fr" href="${escHtml(frUrl)}" data-rh="true" />
  <link rel="alternate" hreflang="x-default" href="${escHtml(enUrl)}" data-rh="true" />
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="EverydayTools Hub" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:image" content="${BASE_URL}/og/home-${locale}.png" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>${sharedCss()}</style>
  <script type="application/ld+json">${safeJsonLd(schema)}</script>
</head>
<body>
  ${buildNav(locale)}
  <div class="container">
    <section class="section">
      <h1>${escHtml(title)}</h1>
      <p style="margin:12px 0 24px;color:var(--muted)">${escHtml(description)}</p>
      <div class="related-grid">${linksHtml}</div>
    </section>
  </div>
  ${buildFooter(locale)}
</body>
</html>`;
}
