import { describe, it, expect } from "vitest";
import { generateOgSvg, renderOgPng } from "../../../src/lib/og/og-svg-template";
import type { OgCardData } from "../../../src/lib/og/og-types";

// Comprehensive unicode emoji detector including extended pictographs and regional flags
const EMOJI_REGEX = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE00}-\u{FE0F}\u{200D}]/u;

describe("OG Image SVG & PNG Generation Engine", () => {
  const toolData: OgCardData = {
    type: "tool",
    title: "Convert PDF to EPUB",
    category: "PDF ENGINE",
    description: "Convert PDF documents to responsive e-book EPUB format locally in browser memory.",
    badges: ["ZERO CLOUD UPLOAD", "100% IN-BROWSER WEBASSEMBLY", "LOCAL MEMORY ONLY"],
    locale: "en",
  };

  const blogData: OgCardData = {
    type: "blog",
    title: "Why In-Browser PDF Processing Protects Your Sensitive Business Data",
    category: "TECHNICAL GUIDE",
    description: "An architectural deep-dive into client-side WebAssembly sandboxing vs cloud conversions.",
    readTimeMinutes: 5,
    badges: ["CLIENT-SIDE PRIVACY", "WEBASSEMBLY SANDBOX", "SECURITY AUDIT"],
    locale: "en",
  };

  it("generates an SVG with exact 1200x630 dimensions and Linear-style dark aesthetic", () => {
    const svg = generateOgSvg(toolData);

    expect(svg).toContain('width="1200"');
    expect(svg).toContain('height="630"');
    expect(svg).toContain('viewBox="0 0 1200 630"');
    // Dark palette
    expect(svg).toContain('#09090b'); // Base background
    expect(svg).toContain('#FF6B35'); // Radix Orange brand accent
  });

  it("renders the official EverydayTools 3-bar brand logo and domain indicator", () => {
    const svg = generateOgSvg(toolData);

    expect(svg).toContain("EverydayTools");
    expect(svg).toContain("everydaytools.qzz.io");
    // 3-bar brand mark bars
    expect(svg).toContain('fill="#FF6B35"');
    expect(svg).toContain('fill="#FFFFFF"');
  });

  it("strictly prohibits ANY emoji characters in the generated SVG including flags and pictographs", () => {
    const toolSvg = generateOgSvg(toolData);
    const blogSvg = generateOgSvg(blogData);
    const withFlags = generateOgSvg({
      ...toolData,
      title: "Convert PDF 🇫🇷 to EPUB 🚀 with Zero Upload 🔥",
      badges: ["100% PRIVATE 🛡️", "LOCAL WEBASSEMBLY ⚡"],
    });

    expect(EMOJI_REGEX.test(toolSvg)).toBe(false);
    expect(EMOJI_REGEX.test(blogSvg)).toBe(false);
    expect(EMOJI_REGEX.test(withFlags)).toBe(false);
    expect(withFlags).not.toContain("🇫🇷");
    expect(withFlags).not.toContain("🚀");
    expect(withFlags).not.toContain("🔥");
  });

  it("adds ellipsis to titles that wrap beyond 2 lines without corrupting XML entities", () => {
    const longTitleSvg = generateOgSvg({
      ...toolData,
      title: "This is an extremely long and elaborate tool title with special & characters that will definitely span across more than two lines in our visual layout engine to verify the truncation behavior & precision",
    });

    expect(longTitleSvg).toContain("…");
    expect(longTitleSvg).not.toContain("&amp…");
  });

  it("renders clean editorial subtitle and technical proof footer without colored dots", () => {
    const svg = generateOgSvg(blogData);

    expect(svg).toContain("TECHNICAL GUIDE");
    expect(svg).toContain("An architectural deep-dive");
    expect(svg).toContain("CLIENT-SIDE PRIVACY");
    // Strictly zero colored circle dots
    expect(svg).not.toContain('<circle cx="4"');
  });

  it("compiles SVG to a valid PNG buffer using resvg", async () => {
    const svg = generateOgSvg(toolData);
    const pngBuffer = await renderOgPng(svg);

    expect(pngBuffer).toBeInstanceOf(Buffer);
    expect(pngBuffer.length).toBeGreaterThan(5000);
    // PNG signature: 0x89 0x50 0x4E 0x47
    expect(pngBuffer[0]).toBe(0x89);
    expect(pngBuffer[1]).toBe(0x50);
    expect(pngBuffer[2]).toBe(0x4e);
    expect(pngBuffer[3]).toBe(0x47);
  }, 15000);
});
