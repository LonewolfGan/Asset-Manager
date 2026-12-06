import { SEO_TOOLS, type Locale, type ToolSeoEntry } from "./tools-seo";

export type { HowItWorksStep, FaqEntry, ToolSeoEntry, Locale } from "./tools-seo";
export { SEO_TOOLS };

export const SLUG_MAP_EN_TO_INTERNAL: Record<string, string> = Object.fromEntries(
  SEO_TOOLS.map((t) => [t.slugs.en, t.internalSlug])
);

export const SLUG_MAP_FR_TO_INTERNAL: Record<string, string> = Object.fromEntries(
  SEO_TOOLS.map((t) => [t.slugs.fr, t.internalSlug])
);

export const SLUG_MAP_INTERNAL_TO_EN: Record<string, string> = Object.fromEntries(
  SEO_TOOLS.map((t) => [t.internalSlug, t.slugs.en])
);

export const SLUG_MAP_INTERNAL_TO_FR: Record<string, string> = Object.fromEntries(
  SEO_TOOLS.map((t) => [t.internalSlug, t.slugs.fr])
);

export function getToolSeoByInternalSlug(internalSlug: string): ToolSeoEntry | undefined {
  return SEO_TOOLS.find((t) => t.internalSlug === internalSlug);
}

export function getToolSeoByLocaleSlug(localeSlug: string, locale: Locale): ToolSeoEntry | undefined {
  return SEO_TOOLS.find((t) => t.slugs[locale] === localeSlug);
}

export const HREFLANG_MANIFEST = SEO_TOOLS.map((t) => ({
  en: `/en/${t.slugs.en}`,
  fr: `/fr/${t.slugs.fr}`,
}));
