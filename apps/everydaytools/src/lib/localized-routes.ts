import { SLUG_MAP_INTERNAL_TO_EN, SLUG_MAP_INTERNAL_TO_FR } from "@/config/tools-seo-data";

export type AppLocale = "EN" | "FR" | "en" | "fr";

export type TrustPageKey =
  | "contact"
  | "changelog"
  | "legal-notice"
  | "privacy"
  | "terms"
  | "cookies"
  | "security";

function normalizeLocale(locale: AppLocale): "en" | "fr" {
  return locale === "FR" || locale === "fr" ? "fr" : "en";
}

export function getLocalizedHomePath(locale: AppLocale): string {
  return `/${normalizeLocale(locale)}`;
}

export function getLocalizedBlogIndexPath(locale: AppLocale): string {
  return `/${normalizeLocale(locale)}/blog`;
}

export function getLocalizedToolPath(internalSlug: string, locale: AppLocale): string {
  const cleanSlug = internalSlug.replace(/^\//, "");
  const loc = normalizeLocale(locale);
  const seoSlug = loc === "fr" ? SLUG_MAP_INTERNAL_TO_FR[cleanSlug] : SLUG_MAP_INTERNAL_TO_EN[cleanSlug];
  return seoSlug ? `/${loc}/${seoSlug}` : `/${cleanSlug}`;
}

export function getLocalizedTrustPath(key: TrustPageKey, locale: AppLocale): string {
  const loc = normalizeLocale(locale);
  if (key === "legal-notice" && loc === "fr") {
    return "/fr/mentions-legales";
  }
  return `/${loc}/${key}`;
}
