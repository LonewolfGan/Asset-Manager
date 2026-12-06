import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart30: ToolSeoEntry[] = [
  {
    "internalSlug": "pdf-to-odt",
    "slugs": {
      "en": "convert-pdf-to-odt",
      "fr": "convertir-pdf-en-odt"
    },
    "title": {
      "en": `PDF to ODT Converter - Convert PDF to OpenDocument Free | ${SITE_CONFIG.name}`,
      "fr": `Convertir PDF en ODT - Convertisseur PDF vers OpenDocument Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "PDF to ODT Converter",
      "fr": "Convertisseur PDF en ODT"
    },
    "description": {
      "en": "Convert PDF documents into editable OpenDocument Text (.odt) files for LibreOffice and OpenOffice. Free, fast, and secure document conversion.",
      "fr": "Convertissez vos documents PDF en fichiers texte OpenDocument (.odt) pour LibreOffice et OpenOffice. Gratuit, rapide et respectueux de vos données."
    },
    "keywords": {
      "en": [
        "pdf to odt",
        "convert pdf to odt",
        "pdf to opendocument text",
        "pdf to libreoffice",
        "free pdf to odt converter"
      ],
      "fr": [
        "convertir pdf en odt",
        "pdf en odt gratuit",
        "pdf vers libreoffice",
        "convertisseur pdf opendocument",
        "transformer pdf en odt"
      ]
    },
    "relatedTools": [
      "odt-to-pdf",
      "pdf-to-word",
      "pdf-to-rtf",
      "word-to-pdf",
      "pdf-compress"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload PDF",
          "text": "Select or drop your PDF document into the converter."
        },
        {
          "name": "Convert to ODF standard",
          "text": "The system reconstructs paragraphs and document styles into native OpenDocument format."
        },
        {
          "name": "Download ODT",
          "text": "Download your .odt document ready to open and edit in LibreOffice Writer or OpenOffice."
        }
      ],
      "fr": [
        {
          "name": "Déposez le PDF",
          "text": "Sélectionnez ou glissez votre document PDF dans l'atelier."
        },
        {
          "name": "Conversion standard ODF",
          "text": "Le système extrait les paragraphes et les styles pour les structurer au format OpenDocument."
        },
        {
          "name": "Téléchargez le fichier ODT",
          "text": "Récupérez votre fichier .odt prêt à être ouvert et modifié dans LibreOffice ou OpenOffice."
        }
      ]
    },
    "about": {
      "en": "Convert PDF files into native OpenDocument Text (ODT) files used by LibreOffice Writer, Apache OpenOffice, and modern office suites. Perfect for open-source workflows, institutional archiving, and vendor-neutral document editing.",
      "fr": "Convertissez vos documents PDF en fichiers texte OpenDocument (ODT), le standard ouvert utilisé par LibreOffice Writer et Apache OpenOffice. Idéal pour les environnements open source, les administrations et l'édition de documents pérenne sans dépendance logicielle propriétaire."
    },
    "faqs": {
      "en": [
        {
          "q": "What software opens ODT files?",
          "a": "LibreOffice Writer, Apache OpenOffice, Google Docs, and Microsoft Word can all open and edit ODT documents natively."
        },
        {
          "q": "Is the OpenDocument standard preserved accurately?",
          "a": "Yes, files conform to ISO/IEC 26300 standards for open document architectures."
        },
        {
          "q": "Are tables and font styles preserved?",
          "a": "Text layout, font weights, and data tables are translated into editable ODT elements."
        },
        {
          "q": "Is the tool free to use?",
          "a": "Yes, completely free with zero restrictions and no sign-up required."
        }
      ],
      "fr": [
        {
          "q": "Quels logiciels peuvent ouvrir un fichier ODT ?",
          "a": "LibreOffice Writer, OpenOffice, Google Docs ainsi que Microsoft Word prennent en charge nativement les fichiers ODT."
        },
        {
          "q": "La conformité avec la norme OpenDocument est-elle respectée ?",
          "a": "Oui, les fichiers générés respectent rigoureusement les normes internationales ISO/CEI 26300."
        },
        {
          "q": "Les tableaux et les polices sont-ils préservés ?",
          "a": "La mise en page du texte, les graisses et les tableaux sont convertis en composants ODT modifiables."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit, sans inscription ni limite d'usage."
        }
      ]
    }
  },
  {
    "internalSlug": "pdf-to-rtf",
    "slugs": {
      "en": "convert-pdf-to-rtf",
      "fr": "convertir-pdf-en-rtf"
    },
    "title": {
      "en": `PDF to RTF Converter - Convert PDF to Rich Text Free | ${SITE_CONFIG.name}`,
      "fr": `Convertir PDF en RTF - Convertisseur PDF vers Texte Enrichi Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "PDF to RTF Converter",
      "fr": "Convertisseur PDF en RTF"
    },
    "description": {
      "en": "Convert PDF documents into Rich Text Format (.rtf) files. Universal compatibility with WordPad, TextEdit, and all word processors.",
      "fr": "Convertissez vos fichiers PDF en format texte enrichi (.rtf) universellement lisible dans WordPad, TextEdit et tous les logiciels de traitement de texte."
    },
    "keywords": {
      "en": [
        "pdf to rtf",
        "convert pdf to rtf",
        "pdf to rich text format",
        "pdf to rtf converter free",
        "extract rtf from pdf"
      ],
      "fr": [
        "convertir pdf en rtf",
        "pdf en rtf gratuit",
        "texte enrichi vers pdf",
        "convertisseur pdf rtf",
        "transformer pdf en rtf"
      ]
    },
    "relatedTools": [
      "rtf-to-pdf",
      "pdf-to-word",
      "pdf-to-odt",
      "pdf-to-text",
      "pdf-compress"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload PDF",
          "text": "Drag and drop your PDF file into the dropzone."
        },
        {
          "name": "Extract rich text",
          "text": "The parser extracts formatted text and styling into standard RTF control structures."
        },
        {
          "name": "Download RTF",
          "text": "Download your lightweight .rtf document ready for immediate editing."
        }
      ],
      "fr": [
        {
          "name": "Sélectionnez le PDF",
          "text": "Déposez votre document PDF dans l'espace de conversion."
        },
        {
          "name": "Extraction du texte enrichi",
          "text": "Le moteur transpose les styles et paragraphes dans la syntaxe RTF universelle."
        },
        {
          "name": "Téléchargez le fichier RTF",
          "text": "Récupérez votre fichier .rtf léger et prêt à l'emploi."
        }
      ]
    },
    "about": {
      "en": "Convert PDF documents into lightweight Rich Text Format (RTF) files. RTF provides universal compatibility across legacy operating systems, embedded text editors, WordPad, macOS TextEdit, and specialized word processors without formatting bloat.",
      "fr": "Convertissez vos PDF en fichiers au format texte enrichi (RTF) légers et universels. Le format RTF est lisible nativement sur tous les systèmes d'exploitation (Windows WordPad, macOS TextEdit, Linux) et dans tous les traitements de texte sans lourdeur technique."
    },
    "faqs": {
      "en": [
        {
          "q": "Why convert to RTF instead of DOCX?",
          "a": "RTF is an open, cross-platform format that opens instantly in lightweight editors like WordPad and TextEdit without needing Microsoft Office."
        },
        {
          "q": "Does RTF keep bold, italic, and font sizes?",
          "a": "Yes, standard typographic hierarchy including weights, colors, and paragraph alignment is preserved."
        },
        {
          "q": "Is the file size smaller than DOCX?",
          "a": "RTF files for text-heavy documents are often compact and load very quickly in minimal environments."
        },
        {
          "q": "Is my document secure?",
          "a": "Yes, your files are processed securely in private sandboxes and deleted immediately after download."
        }
      ],
      "fr": [
        {
          "q": "Pourquoi choisir le format RTF plutôt que DOCX ?",
          "a": "Le RTF est un standard universel léger qui s'ouvre sans délai dans WordPad ou TextEdit sans nécessiter l'installation de Microsoft Office."
        },
        {
          "q": "Le format RTF conserve-t-il le gras et l'italique ?",
          "a": "Oui, les attributs typographiques de base comme le gras, l'italique et les alignements sont conservés."
        },
        {
          "q": "Le fichier RTF est-il léger ?",
          "a": "Oui, pour les documents à dominante textuelle, le format RTF produit des fichiers compacts et très rapides à ouvrir."
        },
        {
          "q": "Mes données sont-elles protégées ?",
          "a": "Oui, les fichiers sont traités dans des environnements isolés et purgés aussitôt après le téléchargement."
        }
      ]
    }
  },
];
