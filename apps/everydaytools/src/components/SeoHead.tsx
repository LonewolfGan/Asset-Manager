import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { SITE_CONFIG } from "@/config/site.config";

export interface SeoHeadProps {
  title: string;
  description: string;
  enPath: string;
  frPath: string;
  isFr: boolean;
  robots?: string;
  children?: ReactNode;
}

export function SeoHead({
  title,
  description,
  enPath,
  frPath,
  isFr,
  robots = "index, follow",
  children,
}: SeoHeadProps) {
  const enUrl = `${SITE_CONFIG.url}${enPath}`;
  const frUrl = `${SITE_CONFIG.url}${frPath}`;
  const canonical = isFr ? frUrl : enUrl;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {robots && <meta name="robots" content={robots} />}
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      <link rel="alternate" hrefLang="fr" href={frUrl} />
      <link rel="alternate" hrefLang="x-default" href={enUrl} />
      {children}
    </Helmet>
  );
}
