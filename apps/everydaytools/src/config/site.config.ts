export interface SiteConfig {
  name: string;
  shortName: string;
  domain: string;
  url: string;
  emails: {
    contact: string;
    legal: string;
    privacy: string;
    security: string;
  };
  social: {
    kofiUrl: string;
  };
  analytics: {
    plausibleDomain: string;
  };
}

function readEnv(key: string): string | undefined {
  const viteVal =
    typeof import.meta !== "undefined" ? import.meta.env?.[key] : undefined;
  const nodeVal =
    typeof process !== "undefined" ? process.env?.[key] : undefined;
  const val = viteVal || nodeVal;
  return val && val.trim().length > 0 ? val.trim() : undefined;
}

const DEFAULT_DOMAIN = "everydaytools.qzz.io";
const siteUrl = readEnv("VITE_SITE_URL") || `https://${DEFAULT_DOMAIN}`;
const derivedDomain = (() => {
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return DEFAULT_DOMAIN;
  }
})();

export const SITE_CONFIG: SiteConfig = {
  name: readEnv("VITE_SITE_NAME") || "EverydayTools Hub",
  shortName: readEnv("VITE_SITE_SHORT_NAME") || "EverydayTools",
  domain: derivedDomain,
  url: siteUrl.replace(/\/+$/, ""),
  emails: {
    contact: readEnv("VITE_CONTACT_EMAIL") || `contact@${derivedDomain}`,
    legal: readEnv("VITE_LEGAL_EMAIL") || `legal@${derivedDomain}`,
    privacy: readEnv("VITE_PRIVACY_EMAIL") || `privacy@${derivedDomain}`,
    security: readEnv("VITE_SECURITY_EMAIL") || `security@${derivedDomain}`,
  },
  social: {
    kofiUrl: readEnv("VITE_KOFI_URL") || "https://ko-fi.com/everydaytools",
  },
  analytics: {
    plausibleDomain: readEnv("VITE_PLAUSIBLE_DOMAIN") || derivedDomain,
  },
};
