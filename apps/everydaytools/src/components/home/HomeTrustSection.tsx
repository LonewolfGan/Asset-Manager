import React from "react";
import { Link } from "wouter";
import {
  Zap,
  Cpu,
  ShieldCheck,
  Timer,
  KeyRound,
  FileCode,
  ArrowRight,
} from "lucide-react";
import { useLocale } from "@/hooks/use-locale";
import { getLocalizedTrustPath } from "@/lib/localized-routes";

const ICONS = [Zap, Cpu, ShieldCheck, Timer, KeyRound, FileCode];

export function HomeTrustSection() {
  const { t, locale } = useLocale();
  const contactPath = getLocalizedTrustPath("contact", locale);
  const items = t.home.trust.items ?? [];

  return (
    <section
      aria-labelledby="trust-architecture-heading"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 md:py-32"
    >
      {/* 1. Centered Monumental Header (Matching Lyra reference) */}
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-18">
        <h2
          id="trust-architecture-heading"
          className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.15]"
        >
          {t.home.trust.heading}
        </h2>
        <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          {t.home.trust.subheading}
        </p>
      </div>

      {/* 2. Connected 3x2 Architecture Matrix Grid (Zero Radius, Pure Sharp Right Angles) */}
      <div className="w-full border border-zinc-200/90 dark:border-white/10 bg-zinc-200/80 dark:bg-white/10 p-[1px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px]">
        {items.map((item, index) => {
          const Icon = ICONS[index] ?? Zap;
          return (
            <div
              key={item.title}
              className="bg-zinc-50/95 dark:bg-zinc-950 p-8 sm:p-10 flex flex-col justify-start"
            >
              <div className="flex items-center gap-3 mb-3">
                <Icon
                  className="w-5 h-5 text-foreground shrink-0 stroke-[1.5]"
                  aria-hidden="true"
                />
                <h3 className="text-base sm:text-lg font-medium text-foreground tracking-tight">
                  {item.title}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3. Large Sculpted CTA Card — Machined bezel & high contrast in both light & dark mode */}
      <div className="mt-20 sm:mt-28 w-full rounded-2xl sm:rounded-3xl relative overflow-hidden bg-zinc-50/95 dark:bg-zinc-900/70 border border-zinc-200/90 dark:border-white/15 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06),inset_0_1px_1px_rgba(255,255,255,1)] dark:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)] p-10 sm:p-14 lg:p-20 backdrop-blur-sm">
        {/* Layer 1: Left Topological Ribbon Artifact — Inked in light, illuminated in dark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -bottom-20 sm:-bottom-28 w-[380px] sm:w-[500px] h-[380px] sm:h-[500px] select-none -rotate-12 mix-blend-multiply dark:mix-blend-screen opacity-90"
        >
          <div className="w-full h-full bg-zinc-800/[0.09] dark:bg-white/[0.14] [mask-image:url(/images/cta/ribbon.svg)] [mask-size:contain] [mask-repeat:no-repeat] [mask-position:center]" />
        </div>

        {/* Layer 2: Right Topological Vortex Artifact — Inked in light, illuminated in dark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 sm:-top-28 w-[400px] sm:w-[520px] h-[400px] sm:h-[520px] select-none rotate-12 mix-blend-multiply dark:mix-blend-screen opacity-95"
        >
          <div className="w-full h-full bg-zinc-900/[0.11] dark:bg-white/[0.16] [mask-image:url(/images/cta/vortex.svg)] [mask-size:contain] [mask-repeat:no-repeat] [mask-position:center]" />
        </div>

        {/* Layer 3: Central Minimalist Tension Structure (Subtle atmospheric depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] select-none mix-blend-multiply dark:mix-blend-screen opacity-70"
        >
          <div className="w-full h-full bg-zinc-700/[0.05] dark:bg-zinc-200/[0.08] [mask-image:url(/images/cta/structure.svg)] [mask-size:contain] [mask-repeat:no-repeat] [mask-position:center]" />
        </div>

        {/* Interactive & Accessible Content Layer */}
        <div className="text-center max-w-2xl mx-auto relative z-10">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-4">
            {t.home.trust.ctaHeading}
          </h3>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 leading-relaxed">
            {t.home.trust.ctaSubheading}
          </p>
          <Link
            to={contactPath}
            className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-foreground text-background font-medium text-sm transition-transform duration-160 ease-out active:scale-[0.98] hover:opacity-90 cursor-pointer select-none group shadow-xs"
          >
            <span>{t.home.trust.ctaButton}</span>
            <span className="w-7 h-7 rounded-full bg-background/15 dark:bg-background/20 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="w-3.5 h-3.5 text-background" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
