import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart22: ToolSeoEntry[] = [
  {
    "internalSlug": "pdf-to-markdown",
    "slugs": {
      "en": "convert-pdf-to-markdown",
      "fr": "convertir-pdf-en-markdown"
    },
    "title": {
      "en": `PDF to Markdown Converter - Free Online MD Extraction | ${SITE_CONFIG.name}`,
      "fr": `Convertir PDF en Markdown - Extraction MD En Ligne Gratuite | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "PDF to Markdown Converter",
      "fr": "Convertisseur PDF en Markdown"
    },
    "description": {
      "en": "Convert PDF documents into structured Markdown (.md) text. Preserves headers, bold, italics, lists, and code blocks for documentation and LLMs.",
      "fr": "Convertissez vos documents PDF en Markdown (.md) structuré. Conserve les titres, listes, code et paragraphes pour vos docs et invites IA."
    },
    "keywords": {
      "en": [
        "pdf to markdown",
        "convert pdf to md",
        "pdf to markdown online free",
        "extract markdown from pdf",
        "pdf to markdown ai"
      ],
      "fr": [
        "convertir pdf en markdown",
        "pdf en md gratuit",
        "extraire markdown pdf",
        "pdf vers markdown en ligne"
      ]
    },
    "relatedTools": [
      "word-to-markdown",
      "html-to-markdown",
      "markdown-to-pdf",
      "pdf-to-text",
      "pdf-to-html"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload PDF",
          "text": "Drag and drop your PDF document into the conversion area."
        },
        {
          "name": "Structure parsing",
          "text": "The parser analyzes font sizes, weights, and layout positions to generate semantic Markdown headers and lists."
        },
        {
          "name": "Download .md",
          "text": "Copy the Markdown markup or download the formatted .md file immediately."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le PDF",
          "text": "Déposez votre document PDF dans l'espace de conversion."
        },
        {
          "name": "Analyse de structure",
          "text": "Le convertisseur analyse les tailles de police et l'alignement pour créer des titres, listes et paragraphes Markdown."
        },
        {
          "name": "Téléchargez le .md",
          "text": "Copiez le code Markdown ou téléchargez le fichier .md d'un simple clic."
        }
      ]
    },
    "about": {
      "en": `Converting PDF files to Markdown is essential for technical writers, developers feeding documents into LLM context windows, and documentation engineers using static site generators like Astro, Docusaurus, or Obsidian. ${SITE_CONFIG.shortName} PDF to Markdown parses typographical cues to produce clean, lint-free Markdown.`,
      "fr": `Convertir un PDF en Markdown est idéal pour les rédacteurs techniques, les développeurs alimentant des modèles LLM et les utilisateurs d'Obsidian ou Notion. ${SITE_CONFIG.shortName} traduit la typographie en balises Markdown propres et sans surcharge.`
    },
    "faqs": {
      "en": [
        {
          "q": "Are headings and lists converted to Markdown syntax?",
          "a": "Yes. Document titles are mapped to # and ## headings, and bullet points are translated into clean Markdown lists."
        },
        {
          "q": "Is this tool suitable for LLM and RAG pipelines?",
          "a": "Absolutely. Clean Markdown eliminates noisy formatting tokens, making it ideal for feeding into vector embeddings and LLM prompts."
        },
        {
          "q": "Is the converter free?",
          "a": "Yes, 100% free with unlimited conversions and client-side processing."
        }
      ],
      "fr": [
        {
          "q": "Les titres et listes sont-ils convertis en syntaxe Markdown ?",
          "a": "Oui. Les titres sont convertis en balises # et ## et les puces en listes ordonnées ou non ordonnées."
        },
        {
          "q": "Ce format convient-il aux flux IA et RAG ?",
          "a": "Parfaitement. Le Markdown élimine les balises superflues et optimise le nombre de tokens pour les modèles d'IA."
        },
        {
          "q": "Le convertisseur est-il gratuit ?",
          "a": "Oui, entièrement gratuit et sans limite d'utilisation."
        }
      ]
    }
  },
  {
    "internalSlug": "pdf-to-pdfa",
    "slugs": {
      "en": "convert-pdf-to-pdfa",
      "fr": "convertir-pdf-en-pdfa"
    },
    "title": {
      "en": `PDF to PDF/A Converter - ISO Standard Archival PDF | ${SITE_CONFIG.name}`,
      "fr": `Convertir PDF en PDF/A - Format d'Archivage ISO | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "PDF to PDF/A Converter",
      "fr": "Convertisseur PDF en PDF/A"
    },
    "description": {
      "en": "Convert standard PDF files into ISO 19005 compliant PDF/A format for legal compliance and long-term digital preservation. Free and secure.",
      "fr": "Convertissez des documents PDF standards en format d'archivage pérenne PDF/A (norme ISO 19005). Conforme pour les démarches légales et administratives."
    },
    "keywords": {
      "en": [
        "pdf to pdfa",
        "convert pdf to pdf/a online",
        "pdf archival format",
        "pdf/a-2b converter",
        "iso compliant pdf"
      ],
      "fr": [
        "convertir pdf en pdfa",
        "pdf en pdf/a gratuit",
        "format archivage pdf",
        "pdfa conforme iso",
        "archivage legal pdf"
      ]
    },
    "relatedTools": [
      "pdf-repair",
      "pdf-metadata",
      "pdf-compress",
      "pdf-protect",
      "word-to-pdf"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload PDF",
          "text": "Select the PDF document you need to standardize for archiving."
        },
        {
          "name": "Embed fonts & colorspaces",
          "text": "The converter verifies color profiles, embeds required font subsets, and adds PDF/A identification schema."
        },
        {
          "name": "Download PDF/A",
          "text": "Download your ISO-compliant PDF/A file, guaranteed to render identically decades from now."
        }
      ],
      "fr": [
        {
          "name": "Téléversez votre PDF",
          "text": "Sélectionnez le document PDF à convertir au format d'archivage."
        },
        {
          "name": "Intégration des polices et profils",
          "text": "L'outil incorpore les polices de caractères et associe le profil colorimétrique normalisé."
        },
        {
          "name": "Téléchargez le PDF/A",
          "text": "Récupérez votre document conforme aux normes d'archivage électronique pérenne."
        }
      ]
    },
    "about": {
      "en": `PDF/A is an ISO-standardized version of the Portable Document Format specialized for digital preservation. Unlike standard PDFs, PDF/A strictly forbids external font references, audio/video streams, and JavaScript, guaranteeing the file can be faithfully opened decades into the future. ${SITE_CONFIG.shortName} standardizes your PDF into PDF/A-2b format instantly.`,
      "fr": "Le PDF/A est une norme ISO dédiée à l'archivage électronique pérenne de documents. Il garantit qu'un document pourra être consulté exactement à l'identique dans plusieurs dizaines d'années en intégrant toutes les polices et métadonnées nécessaires."
    },
    "faqs": {
      "en": [
        {
          "q": "Why is PDF/A required by legal and government bodies?",
          "a": "Standard PDFs may reference system fonts or dynamic scripts that will break over time. PDF/A guarantees self-contained document independence."
        },
        {
          "q": "Which PDF/A standard is generated?",
          "a": `${SITE_CONFIG.shortName} targets the widely adopted PDF/A-2b standard, balancing universal device support and strict archival compliance.`
        },
        {
          "q": "Is the conversion free?",
          "a": "Yes, completely free with zero limits on document count."
        }
      ],
      "fr": [
        {
          "q": "Pourquoi le PDF/A est-il exigé par les administrations ?",
          "a": "Le PDF/A garantit qu'aucune police externe ou script dynamique ne sera manquant dans le futur. Le document est 100% autonome."
        },
        {
          "q": "Quelle version de PDF/A est produite ?",
          "a": "L'outil produit la norme PDF/A-2b, universellement reconnue par les tribunaux et archives nationales."
        },
        {
          "q": "Le service est-il gratuit ?",
          "a": "Oui, 100% gratuit et sans aucune publicité intrusive."
        }
      ]
    }
  },
  {
    "internalSlug": "odt-to-pdf",
    "slugs": {
      "en": "convert-odt-to-pdf",
      "fr": "convertir-odt-en-pdf"
    },
    "title": {
      "en": `ODT to PDF Converter - Free OpenDocument to PDF | ${SITE_CONFIG.name}`,
      "fr": `Convertir ODT en PDF - OpenDocument vers PDF Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "ODT to PDF Converter",
      "fr": "Convertisseur ODT en PDF"
    },
    "description": {
      "en": "Convert LibreOffice and OpenOffice ODT text documents into clean, universal PDF files online for free. High visual fidelity and no signup required.",
      "fr": "Convertissez vos fichiers OpenDocument ODT (LibreOffice, OpenOffice) en documents PDF de haute qualité. Gratuit, rapide et sans inscription."
    },
    "keywords": {
      "en": [
        "odt to pdf",
        "convert odt to pdf online free",
        "libreoffice to pdf",
        "opendocument text to pdf",
        "free odt converter"
      ],
      "fr": [
        "convertir odt en pdf",
        "odt en pdf gratuit",
        "libreoffice en pdf",
        "convertisseur opendocument pdf",
        "transformer odt en pdf"
      ]
    },
    "relatedTools": [
      "word-to-pdf",
      "rtf-to-pdf",
      "pdf-to-word",
      "markdown-to-pdf",
      "txt-to-pdf"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload ODT file",
          "text": "Select or drop your OpenDocument Text (.odt) file into the upload zone."
        },
        {
          "name": "Render document",
          "text": "Our rendering engine maps fonts, tables, margins, and images with high typographic fidelity."
        },
        {
          "name": "Download PDF",
          "text": "Download your publication-ready PDF document immediately."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le fichier ODT",
          "text": "Déposez votre document LibreOffice ou OpenOffice (.odt)."
        },
        {
          "name": "Conversion haute fidélité",
          "text": "Le moteur restitue fidèlement la mise en page, les polices, les tableaux et les images."
        },
        {
          "name": "Téléchargez le PDF",
          "text": "Récupérez votre document PDF prêt à être partagé ou imprimé."
        }
      ]
    },
    "about": {
      "en": "OpenDocument Text (.odt) is the standard format used by open-source suites like LibreOffice and Apache OpenOffice. Sharing .odt documents with recipients who only use Microsoft Office or mobile devices can lead to missing font issues and broken layouts. Converting ODT to PDF ensures your document renders with 100% fidelity on any screen.",
      "fr": "Le format ODT est le standard ouvert plébiscité par LibreOffice et OpenOffice. Le convertir en PDF assure une présentation rigoureuse et identique quel que soit le périphérique de votre destinataire."
    },
    "faqs": {
      "en": [
        {
          "q": "Will complex tables and images in the ODT be preserved?",
          "a": "Yes. Document structure, cell borders, embedded graphics, and headers/footers are preserved accurately in the generated PDF."
        },
        {
          "q": "Do I need LibreOffice installed on my computer?",
          "a": "No. The entire conversion is handled directly in your browser without requiring local software."
        },
        {
          "q": "Is the ODT to PDF converter free?",
          "a": `Yes, ${SITE_CONFIG.shortName} ODT to PDF converter is 100% free with no hidden paywalls.`
        }
      ],
      "fr": [
        {
          "q": "Les tableaux et images sont-ils bien conservés ?",
          "a": "Oui, la structure du document, les tableaux, les marges et les images sont fidèlement rendus dans le PDF généré."
        },
        {
          "q": "Faut-il avoir LibreOffice installé sur son ordinateur ?",
          "a": "Non. Tout le processus s'effectue directement en ligne sans aucun logiciel supplémentaire."
        },
        {
          "q": "Le convertisseur ODT en PDF est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans limitation du nombre de conversions."
        }
      ]
    }
  },
];
