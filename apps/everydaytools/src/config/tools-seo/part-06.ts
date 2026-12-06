import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart06: ToolSeoEntry[] = [
  {
    internalSlug: "currency-converter",
    slugs: { en: "currency-converter", fr: "convertisseur-devises" },
    title: { en: `Currency Converter - Live Rates, Free | ${SITE_CONFIG.name}`, fr: `Convertisseur de Devises - Taux en Direct, Gratuit | ${SITE_CONFIG.name}` },
    h1: { en: "Currency Converter", fr: "Convertisseur de Devises" },
    description: { en: "Convert between 170 currencies with live exchange rates in your browser. Free, no account. Rates cached for 1 hour from open.er-api.com.", fr: "Convertissez entre 170 devises avec des taux de change en direct dans votre navigateur. Gratuit, sans compte. Taux mis à jour toutes les heures." },
    keywords: { en: ["currency converter online free", "live exchange rate converter", "real time currency converter", "usd to eur converter", "forex calculator free", "money converter online"], fr: ["convertisseur de devises en ligne gratuit", "convertisseur taux de change", "taux de change en direct", "calculateur forex gratuit", "convertisseur monnaie en ligne", "taux de change temps réel"] },
    relatedTools: ["unit-converter", "password-generator", "qr-code-generator"],
    howItWorks: {
      en: [
        { name: "Select currencies", text: "Choose the source currency and target currency from the dropdown. 170 currencies are available." },
        { name: "Enter the amount", text: "Type the amount to convert. The result updates in real time using live exchange rates." },
        { name: "Read the result", text: "The converted amount and the current exchange rate are displayed. Rates are refreshed from open.er-api.com and cached for 1 hour." },
      ],
      fr: [
        { name: "Sélectionnez les devises", text: "Choisissez la devise source et la devise cible dans le menu déroulant. 170 devises sont disponibles." },
        { name: "Entrez le montant", text: "Tapez le montant à convertir. Le résultat se met à jour en temps réel en utilisant les taux de change en direct." },
        { name: "Lisez le résultat", text: "Le montant converti et le taux de change actuel sont affichés. Les taux sont actualisés depuis open.er-api.com et mis en cache pendant 1 heure." },
      ],
    },
    about: {
      en: `Get accurate currency conversions using live exchange rates for over 170 world currencies. ${SITE_CONFIG.shortName} provides a fast, clean interface to see exactly what your money is worth, with rates updated every hour.\n\nYour conversion happens entirely in your browser, and the latest rates are cached for your convenience. Whether you're planning a trip or checking international prices, get the information you need instantly without any tracking or registration.`,
      fr: `Obtenez des conversions de devises précises avec des taux de change en direct pour plus de 170 monnaies mondiales. ${SITE_CONFIG.shortName} offre une interface rapide et claire pour connaître la valeur de votre argent, avec des taux mis à jour toutes les heures.\n\nVotre conversion s'effectue entièrement dans votre navigateur et les derniers taux sont mis en cache. Que ce soit pour planifier un voyage ou vérifier des prix internationaux, obtenez l'information instantanément, sans suivi ni inscription.`
    },
    faqs: {
      en: [
    { q: "How often are rates updated?", a: "Rates are fetched from the API and cached in your browser for 1 hour. After 1 hour, the next conversion request fetches fresh rates. The timestamp of the last update is shown in the converter." },
    { q: "What happens if the rate API is unavailable?", a: "If the live rate fetch fails (no internet, API down, etc.), the converter falls back to a built-in static rate table. Static rates are approximate and may not reflect current market rates. The converter indicates when static fallback rates are in use." },
    { q: "Are cryptocurrency exchange rates supported?", a: "No. The converter uses open.er-api.com which covers fiat currencies only. Cryptocurrency rates change every second and require specialised APIs (CoinGecko, CryptoCompare, etc.) that are outside the scope of this tool." },
    { q: "What is a mid-market exchange rate?", a: "The mid-market rate (also called the interbank rate or spot rate) is the midpoint between the buy price and sell price of a currency. It is the rate you see on Google or financial news sites. Banks and exchange offices apply a margin on top of this rate, which is their profit." },
    { q: "Is the Currency Converter free?", a: `Yes. ${SITE_CONFIG.name} Currency Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Quelle est la précision des taux de change ?", a: "Les taux proviennent d'open.er-api.com, qui fournit des taux médians mis à jour toutes les heures. Les taux médians sont les taux de référence les plus équitables, ils représentent le milieu entre les taux d'achat et de vente." },
    { q: "À quelle fréquence les taux sont-ils mis à jour ?", a: "Les taux sont récupérés depuis l'API et mis en cache dans votre navigateur pendant 1 heure. Après 1 heure, la prochaine demande de conversion récupère des taux frais." },
    { q: "Que se passe-t-il si l'API de taux n'est pas disponible ?", a: "Si la récupération des taux en direct échoue, le convertisseur utilise une table de taux statiques intégrée. Les taux statiques sont approximatifs et peuvent ne pas refléter les taux du marché actuels." },
    { q: "Les taux de change de crypto-monnaies sont-ils supportés ?", a: "Non. Le convertisseur utilise open.er-api.com qui couvre uniquement les devises fiduciaires. Les taux des crypto-monnaies changent chaque seconde et nécessitent des API spécialisées." },
    { q: "Qu'est-ce qu'un taux de change médian ?", a: "Le taux médian (aussi appelé taux interbancaire ou taux au comptant) est le milieu entre le prix d'achat et le prix de vente d'une devise. Les banques appliquent une marge au-dessus de ce taux." },
    { q: "Le Convertisseur de Devises est-il gratuit ?", a: `Oui. Le Convertisseur de Devises d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "avif-to-jpg",
    slugs: {
      en: "convert-avif-to-jpg",
      fr: "convertir-avif-en-jpg"
    },
    title: {
      en: `AVIF to JPG Converter - Free, Online | ${SITE_CONFIG.name}`,
      fr: `Convertir AVIF en JPG - Gratuit, En Ligne | ${SITE_CONFIG.name}`
    },
    h1: {
      en: "AVIF to JPG Converter",
      fr: "Convertisseur AVIF en JPG"
    },
    description: {
      en: "Convert AVIF images to JPG format in your browser. Free, no upload, no account required. AVIF is not universally supported outside modern browsers. JPEG opens on every device, app, and platform.",
      fr: "Convertissez des images AVIF en JPG dans votre navigateur. Gratuit, sans envoi, sans compte. AVIF n'est pas universellement supporté en dehors des navigateurs modernes. JPEG s'ouvre sur tous les appareils, applications et plateformes."
    },
    keywords: {
      en: [
        "avif to jpg converter",
        "convert avif to jpg online free",
        "avif to jpg free",
        "avif jpg online",
        "free avif to jpg converter",
        "avif to jpg no upload"
      ],
      fr: [
        "convertir avif en jpg",
        "avif en jpg gratuit",
        "convertisseur avif jpg en ligne",
        "avif vers jpg sans logiciel",
        "avif jpg en ligne gratuit",
        "convertir image avif en jpg"
      ]
    },
    relatedTools: [
      "avif-to-png",
      "image-converter",
      "image-compress",
      "jpg-to-png",
      "jpg-to-webp"
    ],
    howItWorks: {
      en: [
        {
          name: "Upload your AVIF file",
          text: "Click the upload area or drag your .avif file. Multiple files are supported for batch conversion."
        },
        {
          name: "Convert automatically",
          text: `${SITE_CONFIG.shortName} converts your AVIF to JPG with instant processing and zero permanent storage.`
        },
        {
          name: "Download the JPG file",
          text: "Your JPG file downloads immediately, no quality reduction applied beyond the chosen format's own compression."
        }
      ],
      fr: [
        {
          name: "Téléversez votre fichier AVIF",
          text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .avif. Plusieurs fichiers sont supportés pour la conversion par lot."
        },
        {
          name: "Conversion automatique",
          text: `${SITE_CONFIG.shortName} convertit votre AVIF en JPG avec un traitement instantané et zéro stockage permanent.`
        },
        {
          name: "Téléchargez le fichier JPG",
          text: "Votre fichier JPG se télécharge immédiatement, sans réduction de qualité supplémentaire."
        }
      ]
    },
    about: {
      en: "AVIF is a next-generation format with superior compression (typically 50% smaller than JPEG) but with limited support in older software and non-browser apps.",
      fr: "AVIF est un format nouvelle génération avec une compression supérieure (environ 50 % plus petit que JPEG) mais avec un support limité dans les anciens logiciels."
    },
    faqs: {
      en: [
        {
          q: "Why convert AVIF to JPG?",
          a: "AVIF is not universally supported outside modern browsers. JPEG opens on every device, app, and platform."
        },
        {
          q: "Does AVIF to JPG conversion affect quality?",
          a: "JPEG is lossy, so minimal quality loss occurs. At high-quality settings the difference is imperceptible."
        },
        {
          q: "Can I convert multiple files at once?",
          a: "Yes. The tool supports batch conversion of multiple AVIF files in a single upload."
        },
        {
          q: "Is AVIF to JPG Converter free?",
          a: `Yes. ${SITE_CONFIG.shortName} AVIF to JPG Converter is completely free, with no account required and no watermarks.`
        }
      ],
      fr: [
        {
          q: "Pourquoi convertir AVIF en JPG ?",
          a: "AVIF n'est pas universellement supporté en dehors des navigateurs modernes. JPEG s'ouvre sur tous les appareils, applications et plateformes."
        },
        {
          q: "La conversion affecte-t-elle la qualité ?",
          a: "JPEG est avec perte, donc une légère perte de qualité se produit. À haute qualité, la différence est imperceptible."
        },
        {
          q: "Puis-je convertir plusieurs fichiers à la fois ?",
          a: "Oui. L'outil supporte la conversion par lot de plusieurs fichiers AVIF en un seul téléversement."
        },
        {
          q: "Le convertisseur AVIF en JPG est-il gratuit ?",
          a: `Oui. Le convertisseur AVIF en JPG d'${SITE_CONFIG.shortName} est entièrement gratuit, sans compte requis et sans filigrane.`
        }
      ]
    }
  },
  {
    internalSlug: "avif-to-png",
    slugs: {
      en: "convert-avif-to-png",
      fr: "convertir-avif-en-png"
    },
    title: {
      en: `AVIF to PNG Converter - Free, Online | ${SITE_CONFIG.name}`,
      fr: `Convertir AVIF en PNG - Gratuit, En Ligne | ${SITE_CONFIG.name}`
    },
    h1: {
      en: "AVIF to PNG Converter",
      fr: "Convertisseur AVIF en PNG"
    },
    description: {
      en: "Convert AVIF images to PNG format in your browser. Free, no upload, no account required. PNG is lossless and supports transparency, making it ideal for design work where pixel-perfect quality matters.",
      fr: "Convertissez des images AVIF en PNG dans votre navigateur. Gratuit, sans envoi, sans compte. PNG est sans perte et supporte la transparence, ce qui le rend idéal pour le travail de design où la précision au pixel compte."
    },
    keywords: {
      en: [
        "avif to png converter",
        "convert avif to png online free",
        "avif to png free",
        "avif png online",
        "free avif to png converter",
        "avif to png no upload"
      ],
      fr: [
        "convertir avif en png",
        "avif en png gratuit",
        "convertisseur avif png en ligne",
        "avif vers png sans logiciel",
        "avif png en ligne gratuit",
        "convertir image avif en png"
      ]
    },
    relatedTools: [
      "avif-to-jpg",
      "png-to-webp",
      "image-converter",
      "background-remover",
      "png-to-jpg"
    ],
    howItWorks: {
      en: [
        {
          name: "Upload your AVIF file",
          text: "Click the upload area or drag your .avif file. Multiple files are supported for batch conversion."
        },
        {
          name: "Convert automatically",
          text: `${SITE_CONFIG.shortName} converts your AVIF to PNG with instant processing and zero permanent storage.`
        },
        {
          name: "Download the PNG file",
          text: "Your PNG file downloads immediately, no quality reduction applied beyond the chosen format's own compression."
        }
      ],
      fr: [
        {
          name: "Téléversez votre fichier AVIF",
          text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .avif. Plusieurs fichiers sont supportés pour la conversion par lot."
        },
        {
          name: "Conversion automatique",
          text: `${SITE_CONFIG.shortName} convertit votre AVIF en PNG avec un traitement instantané et zéro stockage permanent.`
        },
        {
          name: "Téléchargez le fichier PNG",
          text: "Votre fichier PNG se télécharge immédiatement, sans réduction de qualité supplémentaire."
        }
      ]
    },
    about: {
      en: "AVIF is a next-generation format with superior compression (typically 50% smaller than JPEG) but with limited support in older software and non-browser apps.",
      fr: "AVIF est un format nouvelle génération avec une compression supérieure (environ 50 % plus petit que JPEG) mais avec un support limité dans les anciens logiciels."
    },
    faqs: {
      en: [
        {
          q: "Why convert AVIF to PNG?",
          a: "PNG is lossless and supports transparency, making it ideal for design work where pixel-perfect quality matters."
        },
        {
          q: "Does AVIF to PNG conversion affect quality?",
          a: "PNG output is lossless, no quality loss. File sizes will be larger than the source AVIF."
        },
        {
          q: "Can I convert multiple files at once?",
          a: "Yes. The tool supports batch conversion of multiple AVIF files in a single upload."
        },
        {
          q: "Is AVIF to PNG Converter free?",
          a: `Yes. ${SITE_CONFIG.shortName} AVIF to PNG Converter is completely free, with no account required and no watermarks.`
        }
      ],
      fr: [
        {
          q: "Pourquoi convertir AVIF en PNG ?",
          a: "PNG est sans perte et supporte la transparence, ce qui le rend idéal pour le travail de design où la précision au pixel compte."
        },
        {
          q: "La conversion affecte-t-elle la qualité ?",
          a: "La sortie PNG est sans perte, aucune perte de qualité. Les fichiers seront plus grands que l'AVIF source."
        },
        {
          q: "Puis-je convertir plusieurs fichiers à la fois ?",
          a: "Oui. L'outil supporte la conversion par lot de plusieurs fichiers AVIF en un seul téléversement."
        },
        {
          q: "Le convertisseur AVIF en PNG est-il gratuit ?",
          a: `Oui. Le convertisseur AVIF en PNG d'${SITE_CONFIG.shortName} est entièrement gratuit, sans compte requis et sans filigrane.`
        }
      ]
    }
  },
];
