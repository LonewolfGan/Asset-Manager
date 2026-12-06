import React from "react";
import { useLocale } from "@/hooks/use-locale";
import { SeoHead } from "@/components/SeoHead";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";
import { getLegalNoticeFrenchSections } from "@/components/legal/LegalNoticeFrench";
import { getLegalNoticeEnglishSections } from "@/components/legal/LegalNoticeEnglish";
import { SITE_CONFIG } from "@/config/site.config";

export function LegalNotice() {
  const { isFr } = useLocale();
  const sections = isFr ? getLegalNoticeFrenchSections() : getLegalNoticeEnglishSections();
  const summaryPoints = isFr
    ? [
        `Éditeur : ${SITE_CONFIG.name}, collectif technique d'outils libres et gratuits.`,
        `Directeur de publication : Équipe de coordination ${SITE_CONFIG.name}.`,
        "Hébergeur : Oracle Cloud Infrastructure (Oracle France SAS, 92700 Colombes).",
        "Zéro conservation : suppression automatique de tous les fichiers éphémères sous 15 minutes.",
        "Protection des données : conformité RGPD intégrale, zéro revente de données.",
      ]
    : [
        `Publisher: ${SITE_CONFIG.name}, free and open-source utility collective.`,
        `Editorial Director: ${SITE_CONFIG.name} core coordination team.`,
        "Hosting Provider: Oracle Cloud Infrastructure (Oracle France SAS, 92700 Colombes).",
        "Zero permanent storage: automatic eviction of all temporary files within 15 minutes.",
        "Full GDPR compliance: zero personal data selling, zero third-party ad tracking.",
      ];

  return (
    <>
      <SeoHead
        title={isFr ? `Mentions légales | ${SITE_CONFIG.name}` : `Legal Notice | ${SITE_CONFIG.name}`}
        description={
          isFr
            ? `Mentions légales officielles et obligations LCEN pour ${SITE_CONFIG.name}.`
            : `Official statutory legal notice and host disclosure for ${SITE_CONFIG.name}.`
        }
        enPath="/en/legal-notice"
        frPath="/fr/mentions-legales"
        isFr={isFr}
      />
      <LegalPageLayout
        title={isFr ? "Mentions légales" : "Legal Notice"}
        effectiveDate={isFr ? "7 novembre 2026" : "November 7, 2026"}
        summaryTitle={isFr ? "En résumé (Obligations LCEN)" : "Summary (Statutory Disclosure)"}
        summaryPoints={summaryPoints}
        sections={sections}
        contactTitle={isFr ? "Une question d'ordre légal ou administratif ?" : "Questions regarding statutory information?"}
        contactText={
          isFr
            ? "Notre référent juridique et conformité répond à vos notifications et demandes officielles"
            : "Our legal and compliance officer is directly available for formal inquiries"
        }
        contactEmail={SITE_CONFIG.emails.legal}
        lang={isFr ? "fr" : "en"}
      />
    </>
  );
}

export default LegalNotice;
