import type { OgCardData } from "./og-types";
import { SITE_CONFIG } from "../../config/site.config";

// Unicode property escape regex matching all emojis, flags, keycaps, and pictographs
const EMOJI_REGEX = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE00}-\u{FE0F}\u{200D}]/gu;

function sanitize(str: string): string {
  return str
    .replace(EMOJI_REGEX, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .trim();
}

function wrapLines(text: string, maxChars = 34): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) {
      cur = (cur + " " + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function generateOgSvg(data: OgCardData): string {
  const category = sanitize(data.category.toUpperCase());
  const rawTitle = data.title.replace(EMOJI_REGEX, "").trim();
  const rawDesc = (data.description || "").replace(EMOJI_REGEX, "").trim();

  // Clamp title to 2 lines max with ellipsis
  const titleLines = wrapLines(rawTitle, 34);
  const clampedTitle = titleLines.slice(0, 2);
  if (titleLines.length > 2) {
    clampedTitle[1] = clampedTitle[1].replace(/[.,:;]?$/, "…");
  }

  // Clamp description to 2 lines max with ellipsis
  const descLines = wrapLines(rawDesc, 68);
  const clampedDesc = descLines.slice(0, 2);
  if (descLines.length > 2) {
    clampedDesc[1] = clampedDesc[1].replace(/[.,:;]?$/, "…");
  }

  const titleTspans = clampedTitle
    .map(sanitize)
    .map((l, i) => `<tspan x="84" dy="${i === 0 ? 0 : 66}">${l}</tspan>`)
    .join("");

  const descTspans = clampedDesc
    .map(sanitize)
    .map((l, i) => `<tspan x="84" dy="${i === 0 ? 0 : 34}">${l}</tspan>`)
    .join("");

  const proofs = data.badges.map(sanitize).slice(0, 4);
  const proofText = proofs.join("   ·   ");
  const descY = clampedTitle.length === 1 ? 365 : 435;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <!-- Subtle high-end ambient top lighting -->
    <radialGradient id="topGlow" cx="50%" cy="0%" r="65%">
      <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.14"/>
      <stop offset="50%" stop-color="#09090b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="borderGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF6B35" stop-opacity="0.45"/>
      <stop offset="30%" stop-color="#27272a" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#18181b" stop-opacity="0.25"/>
    </linearGradient>
  </defs>

  <!-- Surface 0: Pure Deep OLED Canvas -->
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="630" fill="url(#topGlow)"/>

  <!-- Surface 1: Precision Machined Plate -->
  <rect x="40" y="40" width="1120" height="550" rx="20" fill="#0c0c0e" stroke="url(#borderGlow)" stroke-width="1.2"/>
  <rect x="41" y="41" width="1118" height="548" rx="19" fill="none" stroke="white" stroke-opacity="0.04" stroke-width="1"/>

  <!-- Corner Precision Technical Ticks (L-brackets) -->
  <path d="M56 68 L56 56 L68 56" fill="none" stroke="#FF6B35" stroke-width="1.5" stroke-opacity="0.9"/>
  <path d="M1144 68 L1144 56 L1132 56" fill="none" stroke="#27272a" stroke-width="1.5"/>
  <path d="M56 562 L56 574 L68 574" fill="none" stroke="#27272a" stroke-width="1.5"/>
  <path d="M1144 562 L1144 574 L1132 574" fill="none" stroke="#27272a" stroke-width="1.5"/>

  <!-- Header: Official EverydayTools Brand Bar -->
  <g transform="translate(84, 84)">
    <!-- Exact Official EverydayTools 3-Bar Brand Tile -->
    <rect width="36" height="36" rx="7" fill="#18181b" stroke="#27272a" stroke-width="1"/>
    <rect x="8" y="9" width="20" height="4" rx="1.5" fill="#FF6B35"/>
    <rect x="8" y="16" width="15" height="4" rx="1.5" fill="#FFFFFF"/>
    <rect x="8" y="23" width="20" height="4" rx="1.5" fill="#FFFFFF"/>

    <!-- Brand Typography -->
    <text x="48" y="25" fill="#FAFAFA" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif" font-size="20" font-weight="600" letter-spacing="-0.02em">${SITE_CONFIG.shortName}</text>

    <!-- Subdued Domain Indicator -->
    <text x="1032" y="24" fill="#52525b" font-family="monospace" font-size="13" font-weight="500" letter-spacing="0.05em" text-anchor="end">${SITE_CONFIG.domain}</text>
  </g>

  <!-- Hairline Separator under Header -->
  <line x1="84" y1="140" x2="1116" y2="140" stroke="#1f1f23" stroke-width="1"/>

  <!-- Category Eyebrow -->
  <text x="84" y="200" fill="#FF6B35" font-family="monospace" font-size="13" font-weight="600" letter-spacing="0.16em">${category}</text>

  <!-- Massive Bold Swiss H1 Heading -->
  <text x="84" y="275" fill="#FFFFFF" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif" font-size="58" font-weight="700" letter-spacing="-0.035em">
    ${titleTspans}
  </text>

  <!-- Clean Editorial Subtitle -->
  <text x="84" y="${descY}" fill="#a1a1aa" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif" font-size="21" font-weight="400">
    ${descTspans}
  </text>

  <!-- Bottom Proof Bar -->
  <line x1="84" y1="495" x2="1116" y2="495" stroke="#1f1f23" stroke-width="1"/>

  <text x="84" y="538" fill="#71717a" font-family="monospace" font-size="13" font-weight="500" letter-spacing="0.08em">
    ${proofText}
  </text>
</svg>`;
}

let resvgModule: typeof import("@resvg/resvg-js") | null = null;
async function getResvg() {
  return (resvgModule ??= await import("@resvg/resvg-js"));
}

export async function renderOgPng(svgString: string): Promise<Buffer> {
  const { Resvg } = await getResvg();
  const resvg = new Resvg(svgString, {
    fitTo: { mode: "width", value: 1200 },
    shapeRendering: 2,
    textRendering: 1,
    imageRendering: 0,
  });
  const rendered = resvg.render();
  return rendered.asPng();
}
