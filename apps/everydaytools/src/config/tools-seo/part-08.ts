import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart08: ToolSeoEntry[] = [
  {
    internalSlug: "gif-to-png",
    slugs: {
      en: "convert-gif-to-png",
      fr: "convertir-gif-en-png"
    },
    title: {
      en: `GIF to PNG Converter - Free, Online | ${SITE_CONFIG.name}`,
      fr: `Convertir GIF en PNG - Gratuit, En Ligne | ${SITE_CONFIG.name}`
    },
    h1: {
      en: "GIF to PNG Converter",
      fr: "Convertisseur GIF en PNG"
    },
    description: {
      en: "Convert GIF images to PNG format in your browser. Free, no upload, no account required. PNG is a lossless format with full 24-bit color, making it far superior to GIF for static images where quality matters.",
      fr: "Convertissez des images GIF en PNG dans votre navigateur. Gratuit, sans envoi, sans compte. PNG est sans perte avec 24 bits de couleur, le rendant bien supérieur à GIF pour les images statiques où la qualité compte."
    },
    keywords: {
      en: [
        "gif to png converter",
        "convert gif to png online free",
        "gif to png free",
        "gif png online",
        "free gif to png converter",
        "gif to png no upload"
      ],
      fr: [
        "convertir gif en png",
        "gif en png gratuit",
        "convertisseur gif png en ligne",
        "gif vers png sans logiciel",
        "gif png en ligne gratuit",
        "convertir image gif en png"
      ]
    },
    relatedTools: [
      "gif-to-webp",
      "png-to-webp",
      "image-converter",
      "image-compress",
      "png-to-jpg"
    ],
    howItWorks: {
      en: [
        {
          name: "Upload your GIF file",
          text: "Click the upload area or drag your .gif file. Multiple files are supported for batch conversion."
        },
        {
          name: "Convert automatically",
          text: `${SITE_CONFIG.shortName} converts your GIF to PNG with instant processing and zero permanent storage.`
        },
        {
          name: "Download the PNG file",
          text: "Your PNG file downloads immediately, no quality reduction applied beyond the chosen format's own compression."
        }
      ],
      fr: [
        {
          name: "Téléversez votre fichier GIF",
          text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .gif. Plusieurs fichiers sont supportés pour la conversion par lot."
        },
        {
          name: "Conversion automatique",
          text: `${SITE_CONFIG.shortName} convertit votre GIF en PNG avec un traitement instantané et zéro stockage permanent.`
        },
        {
          name: "Téléchargez le fichier PNG",
          text: "Votre fichier PNG se télécharge immédiatement, sans réduction de qualité supplémentaire."
        }
      ]
    },
    about: {
      en: "GIF is a format limited to 256 colors per frame, best known for its animation support. GIF's color restriction makes it a poor choice for photos.",
      fr: "GIF est un format limité à 256 couleurs par image, surtout connu pour le support de l'animation. La restriction de couleurs de GIF en fait un mauvais choix pour les photos."
    },
    faqs: {
      en: [
        {
          q: "Why convert GIF to PNG?",
          a: "PNG is a lossless format with full 24-bit color, making it far superior to GIF for static images where quality matters."
        },
        {
          q: "Does GIF to PNG conversion affect quality?",
          a: "PNG is lossless. Converting a GIF to PNG will improve color quality (24-bit vs. 256 colors) and is lossless from the PNG side."
        },
        {
          q: "Can I convert multiple files at once?",
          a: "Yes. The tool supports batch conversion of multiple GIF files in a single upload."
        },
        {
          q: "Is GIF to PNG Converter free?",
          a: `Yes. ${SITE_CONFIG.shortName} GIF to PNG Converter is completely free, with no account required and no watermarks.`
        }
      ],
      fr: [
        {
          q: "Pourquoi convertir GIF en PNG ?",
          a: "PNG est sans perte avec 24 bits de couleur, le rendant bien supérieur à GIF pour les images statiques où la qualité compte."
        },
        {
          q: "La conversion affecte-t-elle la qualité ?",
          a: "PNG est sans perte. La conversion d'un GIF en PNG améliore la qualité des couleurs (24 bits vs. 256 couleurs)."
        },
        {
          q: "Puis-je convertir plusieurs fichiers à la fois ?",
          a: "Oui. L'outil supporte la conversion par lot de plusieurs fichiers GIF en un seul téléversement."
        },
        {
          q: "Le convertisseur GIF en PNG est-il gratuit ?",
          a: `Oui. Le convertisseur GIF en PNG d'${SITE_CONFIG.shortName} est entièrement gratuit, sans compte requis et sans filigrane.`
        }
      ]
    }
  },
  {
    internalSlug: "gif-to-webp",
    slugs: {
      en: "convert-gif-to-webp",
      fr: "convertir-gif-en-webp"
    },
    title: {
      en: `GIF to WebP Converter - Free, Online | ${SITE_CONFIG.name}`,
      fr: `Convertir GIF en WebP - Gratuit, En Ligne | ${SITE_CONFIG.name}`
    },
    h1: {
      en: "GIF to WebP Converter",
      fr: "Convertisseur GIF en WebP"
    },
    description: {
      en: "Convert GIF images to WebP format in your browser. Free, no upload, no account required. WebP supports animation just like GIF, but with dramatically better compression, typically 50–80% smaller. Ideal for web use.",
      fr: "Convertissez des images GIF en WebP dans votre navigateur. Gratuit, sans envoi, sans compte. WebP supporte l'animation comme GIF, mais avec une compression nettement meilleure, typiquement 50 à 80 % plus petite. Idéal pour le web."
    },
    keywords: {
      en: [
        "gif to webp converter",
        "convert gif to webp online free",
        "gif to webp free",
        "gif webp online",
        "free gif to webp converter",
        "gif to webp no upload"
      ],
      fr: [
        "convertir gif en webp",
        "gif en webp gratuit",
        "convertisseur gif webp en ligne",
        "gif vers webp sans logiciel",
        "gif webp en ligne gratuit",
        "convertir image gif en webp"
      ]
    },
    relatedTools: [
      "gif-to-png",
      "png-to-webp",
      "image-converter",
      "image-compress",
      "jpg-to-webp"
    ],
    howItWorks: {
      en: [
        {
          name: "Upload your GIF file",
          text: "Click the upload area or drag your .gif file. Multiple files are supported for batch conversion."
        },
        {
          name: "Convert automatically",
          text: `${SITE_CONFIG.shortName} converts your GIF to WebP with instant processing and zero permanent storage.`
        },
        {
          name: "Download the WebP file",
          text: "Your WebP file downloads immediately, no quality reduction applied beyond the chosen format's own compression."
        }
      ],
      fr: [
        {
          name: "Téléversez votre fichier GIF",
          text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .gif. Plusieurs fichiers sont supportés pour la conversion par lot."
        },
        {
          name: "Conversion automatique",
          text: `${SITE_CONFIG.shortName} convertit votre GIF en WebP avec un traitement instantané et zéro stockage permanent.`
        },
        {
          name: "Téléchargez le fichier WebP",
          text: "Votre fichier WebP se télécharge immédiatement, sans réduction de qualité supplémentaire."
        }
      ]
    },
    about: {
      en: "GIF is a format limited to 256 colors per frame, best known for its animation support. GIF's color restriction makes it a poor choice for photos.",
      fr: "GIF est un format limité à 256 couleurs par image, surtout connu pour le support de l'animation. La restriction de couleurs de GIF en fait un mauvais choix pour les photos."
    },
    faqs: {
      en: [
        {
          q: "Why convert GIF to WebP?",
          a: "WebP supports animation just like GIF, but with dramatically better compression, typically 50–80% smaller. Ideal for web use."
        },
        {
          q: "Does GIF to WebP conversion affect quality?",
          a: "Animated WebP files are significantly smaller than animated GIFs. Static frames also compress better with WebP."
        },
        {
          q: "Can I convert multiple files at once?",
          a: "Yes. The tool supports batch conversion of multiple GIF files in a single upload."
        },
        {
          q: "Is GIF to WebP Converter free?",
          a: `Yes. ${SITE_CONFIG.shortName} GIF to WebP Converter is completely free, with no account required and no watermarks.`
        }
      ],
      fr: [
        {
          q: "Pourquoi convertir GIF en WebP ?",
          a: "WebP supporte l'animation comme GIF, mais avec une compression nettement meilleure, typiquement 50 à 80 % plus petite. Idéal pour le web."
        },
        {
          q: "La conversion affecte-t-elle la qualité ?",
          a: "Les WebP animés sont nettement plus petits que les GIF animés. Les images statiques se compriment aussi mieux avec WebP."
        },
        {
          q: "Puis-je convertir plusieurs fichiers à la fois ?",
          a: "Oui. L'outil supporte la conversion par lot de plusieurs fichiers GIF en un seul téléversement."
        },
        {
          q: "Le convertisseur GIF en WebP est-il gratuit ?",
          a: `Oui. Le convertisseur GIF en WebP d'${SITE_CONFIG.shortName} est entièrement gratuit, sans compte requis et sans filigrane.`
        }
      ]
    }
  },
];
