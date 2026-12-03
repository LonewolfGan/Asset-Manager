import { describe, it, expect } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { LocaleContext } from "@/contexts/locale-context";
import { TRANSLATIONS } from "@/i18n/translations";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HomeTrustSection } from "@/components/home/HomeTrustSection";

describe("HomeTrustSection Component Suite", () => {
  const renderSectionHtml = (locale: "EN" | "FR" = "EN") => {
    const isFr = locale === "FR";
    return renderToString(
      <HelmetProvider>
        <LocaleContext.Provider
          value={{
            locale,
            isFr,
            t: TRANSLATIONS[locale],
            setLocale: () => {},
          }}
        >
          <TooltipProvider>
            <HomeTrustSection />
          </TooltipProvider>
        </LocaleContext.Provider>
      </HelmetProvider>
    );
  };

  it("renders the architecture heading and subtitle centered cleanly without decorative badge", () => {
    const html = renderSectionHtml("EN");
    expect(html).toContain("Privacy by Design &amp; Architecture");
    expect(html).toContain("EverydayTools is engineered around in-browser execution");
    // Ensure no cheap floating badge pill above the title
    expect(html).not.toContain("CADRE LÉGAL");
    expect(html).not.toContain("TRUST &amp; ARCHITECTURE");
  });

  it("renders the 6 connected architecture matrix cells matching the Swiss grid design", () => {
    const html = renderSectionHtml("EN");
    // Matrix container check
    expect(html).toContain("grid-cols-1");
    expect(html).toContain("lg:grid-cols-3");

    // All 6 items present
    expect(html).toContain("In-Browser Execution");
    expect(html).toContain("Ephemeral Sandboxes");
    expect(html).toContain("Zero Tracking");
    expect(html).toContain("15-Minute Eviction");
    expect(html).toContain("No Account Required");
    expect(html).toContain("Open Standards");
  });

  it("renders French localized copy for all 6 cells when FR locale is active", () => {
    const html = renderSectionHtml("FR");
    expect(html).toContain("L&#x27;architecture conçue pour votre confidentialité");
    expect(html).toContain("Traitement local prioritaire");
    expect(html).toContain("Bacs à sable isolés");
    expect(html).toContain("Confidentialité absolue");
    expect(html).toContain("Purge sous 15 minutes");
    expect(html).toContain("Zéro compte requis");
    expect(html).toContain("Standards ouverts");
    expect(html).toContain("Écrivez-nous");
    expect(html).toContain('href="/fr/contact"');
  });

  it("renders the monumental centered CTA card with tactile button and background artifacts", () => {
    const html = renderSectionHtml("EN");
    expect(html).toContain("Missing a tool or a specific format?");
    expect(html).toContain("Get in touch");
    expect(html).toContain('href="/en/contact"');
    expect(html).toContain("rounded-full");
    expect(html).toContain("active:scale-[0.98]");
    // Background topological artifacts
    expect(html).toContain("ribbon.svg");
    expect(html).toContain("vortex.svg");
  });

  it("strictly enforces Anti-Slop: zero border-t divider, zero colored icon boxes, zero card-in-card", () => {
    const html = renderSectionHtml("EN");
    // No dividing border-t line cutting the canvas
    expect(html).not.toContain("border-t");
    // No colored icon backgrounds (emerald/blue/purple boxes)
    expect(html).not.toContain("bg-emerald-500");
    expect(html).not.toContain("bg-blue-500");
    expect(html).not.toContain("bg-purple-500");
    expect(html).not.toContain("bg-orange-500");
    // No fake neon or halo glow
    expect(html).not.toContain("border-beam");
    expect(html).not.toContain("magic-card");
  });
});
