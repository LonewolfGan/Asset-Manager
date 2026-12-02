import sanitizeHtml from "sanitize-html";
import { isIPv4, isIPv6 } from "node:net";

const RASTER_DATA_URI_RE = /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

function isPrivateOrReservedIpv4(oct1: number, oct2: number, oct3: number): boolean {
  if (oct1 === 0) return true; // 0.0.0.0/8 ("this" network)
  if (oct1 === 10) return true; // 10.0.0.0/8
  if (oct1 === 100 && oct2 >= 64 && oct2 <= 127) return true; // 100.64.0.0/10 CGNAT
  if (oct1 === 127) return true; // 127.0.0.0/8 loopback
  if (oct1 === 169 && oct2 === 254) return true; // 169.254.0.0/16 link-local / IMDS
  if (oct1 === 172 && oct2 >= 16 && oct2 <= 31) return true; // 172.16.0.0/12
  if (oct1 === 192 && oct2 === 0 && oct3 === 0) return true; // 192.0.0.0/24
  if (oct1 === 192 && oct2 === 0 && oct3 === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (oct1 === 192 && oct2 === 168) return true; // 192.168.0.0/16
  if (oct1 === 198 && (oct2 === 18 || oct2 === 19)) return true; // 198.18.0.0/15 benchmarking
  if (oct1 === 198 && oct2 === 51 && oct3 === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (oct1 === 203 && oct2 === 0 && oct3 === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (oct1 >= 224) return true; // Multicast & reserved (224.0.0.0/4+)
  return false;
}

/**
 * Returns true if a URL hostname resolves to a loopback, private, link-local,
 * cloud metadata, or internal single-label Docker/service address.
 */
export function isBlockedHost(rawHost: string): boolean {
  const h = rawHost.toLowerCase().trim().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!h) return true;

  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h === "localhost.localdomain" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".localdomain") ||
    h === "metadata" ||
    h === "metadata.google.internal"
  ) {
    return true;
  }

  if (isIPv4(h)) {
    const parts = h.split(".").map((n) => parseInt(n, 10));
    return isPrivateOrReservedIpv4(parts[0]!, parts[1]!, parts[2]!);
  }

  if (isIPv6(h) || h.includes(":")) {
    const bare = h.split("%")[0] ?? h;
    if (bare === "::" || bare === "::1" || bare === "0:0:0:0:0:0:0:1" || bare === "0:0:0:0:0:0:0:0") {
      return true;
    }
    if (
      bare.startsWith("fe80:") ||
      bare.startsWith("fe9") ||
      bare.startsWith("fea") ||
      bare.startsWith("feb") ||
      bare.startsWith("fc") ||
      bare.startsWith("fd") ||
      bare.startsWith("ff")
    ) {
      return true;
    }
    // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
    if (bare.startsWith("::ffff:") || bare.startsWith("0:0:0:0:0:ffff:")) {
      return true;
    }
    return false;
  }

  // Block single-label hostnames (e.g. Docker Compose service names: redis, gotenberg, api-server)
  if (!h.includes(".")) {
    return true;
  }

  return false;
}

/**
 * Checks whether an HTTP(S) or relative URL is safe against SSRF and dangerous schemes.
 */
export function isBlockedExternalUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("file:") ||
    lower.startsWith("//")
  ) {
    return true;
  }

  if (lower.startsWith("data:")) {
    return !RASTER_DATA_URI_RE.test(trimmed);
  }

  // Relative paths without scheme (e.g. "img.png", "/assets/logo.png")
  if (!trimmed.includes(":")) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return true;
    }
    return isBlockedHost(parsed.hostname);
  } catch {
    return true;
  }
}

/**
 * Strips @import, expression(), and unsafe url(...) references from CSS text
 * so Chromium cannot perform SSRF or script execution via stylesheets.
 */
export function sanitizeCssText(css: string): string {
  if (!css || typeof css !== "string") return "";

  return css
    .replace(/<\/\s*style/gi, "")
    .replace(/@import\b[^;]*(;|$)/gi, "")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/-moz-binding\s*:[^;]*(;|$)/gi, "")
    .replace(/behavior\s*:[^;]*(;|$)/gi, "")
    .replace(/url\s*\(\s*(['"]?)([^)'"]*)\1\s*\)/gi, (_full, _quote, inner: string) => {
      const target = inner.trim();
      if (!target || isBlockedExternalUrl(target)) {
        return "none";
      }
      return `url("${target.replace(/"/g, "")}")`;
    });
}

const COMMON_ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "p", "a", "ul", "ol",
  "nl", "li", "b", "i", "strong", "em", "u", "strike", "code", "hr", "br",
  "div", "section", "header", "footer", "main", "article", "aside", "nav",
  "table", "thead", "caption", "tbody", "tfoot", "tr", "th", "td", "col", "colgroup",
  "pre", "span", "img", "del", "ins", "s", "sub", "sup", "details", "summary",
  "figure", "figcaption", "dd", "dl", "dt", "kbd", "mark", "q", "samp", "small",
];

function sanitizeSrcAndHrefTransformers(): sanitizeHtml.IOptions["transformTags"] {
  return {
    img: (tagName, attribs) => {
      const src = (attribs.src || "").trim();
      if (!src) {
        return { tagName, attribs: { ...attribs, src: "" } };
      }
      if (src.toLowerCase().startsWith("data:")) {
        if (!RASTER_DATA_URI_RE.test(src)) {
          return { tagName, attribs: { ...attribs, src: "" } };
        }
        return { tagName, attribs };
      }
      if (isBlockedExternalUrl(src)) {
        return { tagName, attribs: { ...attribs, src: "#blocked-internal-address" } };
      }
      return { tagName, attribs };
    },
    a: (tagName, attribs) => {
      const href = (attribs.href || "").trim();
      const lower = href.toLowerCase();
      if (
        lower.startsWith("javascript:") ||
        lower.startsWith("vbscript:") ||
        lower.startsWith("file:") ||
        lower.startsWith("data:")
      ) {
        return { tagName, attribs: { ...attribs, href: "#unsafe-protocol:" } };
      }
      return { tagName, attribs };
    },
    "*": (tagName, attribs) => {
      if (attribs.style) {
        return {
          tagName,
          attribs: { ...attribs, style: sanitizeCssText(attribs.style) },
        };
      }
      return { tagName, attribs };
    },
  };
}

/**
 * Strict sanitizer for Markdown-generated HTML (strips <style> and dangerous tags/URLs).
 */
export function sanitizeMarkdownHtml(html: string): string {
  if (!html || typeof html !== "string") return "";

  return sanitizeHtml(html, {
    allowedTags: COMMON_ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "name", "target", "title", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      table: ["border", "cellpadding", "cellspacing"],
      th: ["colspan", "rowspan", "align"],
      td: ["colspan", "rowspan", "align"],
      div: ["class"],
      span: ["class"],
      code: ["class"],
      pre: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
      a: ["http", "https", "mailto"],
    },
    transformTags: sanitizeSrcAndHrefTransformers(),
  });
}

/**
 * Sanitizes arbitrary user HTML for Gotenberg Chromium PDF rendering.
 * Preserves safe layout tags and sanitized <style> blocks while neutralizing
 * scripts, iframes, event handlers, dangerous URI schemes, and SSRF vectors.
 */
export function sanitizeHtmlForPdf(html: string): { styles: string; body: string } {
  if (!html || typeof html !== "string") return { styles: "", body: "" };

  const extractedStyles: string[] = [];
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let match: RegExpExecArray | null;
  while ((match = styleRegex.exec(html)) !== null) {
    const cleanedCss = sanitizeCssText(match[1] ?? "").trim();
    if (cleanedCss) {
      extractedStyles.push(`<style>${cleanedCss}</style>`);
    }
  }

  const sanitizedBody = sanitizeHtml(html, {
    allowedTags: COMMON_ALLOWED_TAGS,
    allowedAttributes: {
      "*": ["class", "id", "style", "title", "dir", "lang"],
      a: ["href", "name", "target", "rel", "class", "id", "style"],
      img: ["src", "alt", "title", "width", "height", "class", "id", "style"],
      table: ["border", "cellpadding", "cellspacing", "width", "class", "id", "style"],
      th: ["colspan", "rowspan", "align", "valign", "width", "class", "id", "style"],
      td: ["colspan", "rowspan", "align", "valign", "width", "class", "id", "style"],
      col: ["span", "width", "style"],
      colgroup: ["span", "width", "style"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
      a: ["http", "https", "mailto"],
    },
    transformTags: sanitizeSrcAndHrefTransformers(),
  });

  return {
    styles: extractedStyles.join("\n"),
    body: sanitizedBody,
  };
}
