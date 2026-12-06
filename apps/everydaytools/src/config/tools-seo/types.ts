export type Locale = "en" | "fr";

export interface HowItWorksStep {
  name: string;
  text: string;
}

export interface FaqEntry {
  q: string;
  a: string;
}

export interface ToolSeoEntry {
  internalSlug: string;
  slugs: { en: string; fr: string };
  title: { en: string; fr: string };
  h1: { en: string; fr: string };
  description: { en: string; fr: string };
  keywords: { en: string[]; fr: string[] };
  relatedTools: string[];
  howItWorks: { en: HowItWorksStep[]; fr: HowItWorksStep[] };
  about: { en: string; fr: string };
  faqs: { en: FaqEntry[]; fr: FaqEntry[] };
}
