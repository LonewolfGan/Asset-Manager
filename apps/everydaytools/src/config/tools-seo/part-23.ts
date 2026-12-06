import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart23: ToolSeoEntry[] = [
  {
    "internalSlug": "rtf-to-pdf",
    "slugs": {
      "en": "convert-rtf-to-pdf",
      "fr": "convertir-rtf-en-pdf"
    },
    "title": {
      "en": `RTF to PDF Converter - Free Rich Text to PDF Online | ${SITE_CONFIG.name}`,
      "fr": `Convertir RTF en PDF - Format Texte Enrichi vers PDF | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "RTF to PDF Converter",
      "fr": "Convertisseur RTF en PDF"
    },
    "description": {
      "en": "Convert Rich Text Format (.rtf) documents to crisp, printable PDF files online. Preserves font styles, colors, lists, and tables with zero software install.",
      "fr": "Convertissez des documents au format texte enrichi (.rtf) en fichiers PDF haute résolution. Préservez la mise en forme et les styles sans logiciel."
    },
    "keywords": {
      "en": [
        "rtf to pdf",
        "convert rtf to pdf online",
        "rich text format to pdf free",
        "export rtf as pdf"
      ],
      "fr": [
        "convertir rtf en pdf",
        "rtf en pdf gratuit",
        "texte enrichi vers pdf",
        "convertisseur rtf en ligne"
      ]
    },
    "relatedTools": [
      "word-to-pdf",
      "odt-to-pdf",
      "txt-to-pdf",
      "pdf-to-word",
      "pdf-compress"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload RTF file",
          "text": "Drag and drop your .rtf document into the upload dropzone."
        },
        {
          "name": "Format processing",
          "text": "The parser converts RTF control words and font tables into PDF page elements."
        },
        {
          "name": "Download PDF",
          "text": "Download your clean, formatted PDF document instantly."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le fichier RTF",
          "text": "Faites glisser votre fichier .rtf dans la zone de dépôt."
        },
        {
          "name": "Traitement de mise en page",
          "text": "L'outil traduit les codes de style RTF en objets vectoriels PDF nets."
        },
        {
          "name": "Téléchargez le PDF",
          "text": "Enregistrez votre document PDF prêt à l'impression."
        }
      ]
    },
    "about": {
      "en": "Rich Text Format (RTF) was created by Microsoft as a cross-platform document exchange format. While versatile, RTF documents often look inconsistent depending on which text editor opens them. Converting your RTF to PDF locks in the formatting permanently for seamless distribution.",
      "fr": "Le format RTF (Rich Text Format) permet d'échanger des textes formatés entre différents traitements de texte. La conversion en PDF garantit un affichage immuable et professionnel."
    },
    "faqs": {
      "en": [
        {
          "q": "Are custom fonts and font colors preserved?",
          "a": "Standard font families, weights, italics, underlines, and RGB text colors are fully retained."
        },
        {
          "q": "Is there any limit on RTF file size?",
          "a": "You can convert documents up to 50 MB with zero lag."
        },
        {
          "q": "Is the service free?",
          "a": `Yes, ${SITE_CONFIG.shortName} RTF to PDF is 100% free with no watermark.`
        }
      ],
      "fr": [
        {
          "q": "Les polices et couleurs de texte sont-elles conservées ?",
          "a": "Oui, les graisses, italiques, soulignements et palettes de couleurs sont fidèlement transposés."
        },
        {
          "q": "Y a-t-il une limite de taille ?",
          "a": "Vous pouvez traiter des fichiers jusqu'à 50 Mo sans aucun ralentissement."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, 100% gratuit et sans filigrane imposé."
        }
      ]
    }
  },
  {
    "internalSlug": "csv-editor",
    "slugs": {
      "en": "online-csv-editor",
      "fr": "editeur-csv-en-ligne"
    },
    "title": {
      "en": `Online CSV Editor - Interactive Spreadsheet & Table Tool | ${SITE_CONFIG.name}`,
      "fr": `Éditeur CSV en Ligne - Tableau Interactif et Tableur | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Online CSV Editor",
      "fr": "Éditeur CSV en ligne"
    },
    "description": {
      "en": "Edit, sort, filter, add rows and columns to CSV files in an interactive browser spreadsheet. Export cleaned data to CSV, Excel, or JSON instantly.",
      "fr": "Éditez, triez, filtrez et modifiez des fichiers CSV dans un tableur interactif direct dans votre navigateur. Exportez en CSV, Excel ou JSON."
    },
    "keywords": {
      "en": [
        "csv editor online",
        "edit csv in browser",
        "free csv table editor",
        "csv spreadsheet viewer",
        "edit csv without excel"
      ],
      "fr": [
        "editeur csv en ligne",
        "modifier csv navigateur",
        "tableur csv gratuit",
        "editer fichier csv",
        "modifier colonnes csv"
      ]
    },
    "relatedTools": [
      "csv-viewer",
      "csv-to-excel",
      "csv-to-json",
      "excel-to-csv",
      "json-formatter"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Load CSV",
          "text": "Upload an existing CSV file or start with a blank spreadsheet grid."
        },
        {
          "name": "Edit cells & structure",
          "text": "Double-click to edit cell values, insert or delete columns and rows, and sort data."
        },
        {
          "name": "Export results",
          "text": "Download your modified data formatted as CSV, XLSX, or structured JSON."
        }
      ],
      "fr": [
        {
          "name": "Chargez le CSV",
          "text": "Téléversez un fichier CSV existant ou partez d'une grille vierge."
        },
        {
          "name": "Modifiez les données",
          "text": "Double-cliquez sur les cellules, insérez ou supprimez des lignes et des colonnes."
        },
        {
          "name": "Exportez le résultat",
          "text": "Téléchargez le fichier corrigé au format CSV, Excel ou JSON."
        }
      ]
    },
    "about": {
      "en": `Editing large CSV datasets without Microsoft Excel often results in auto-formatting issues, such as stripped leading zeros or corrupted date formats. ${SITE_CONFIG.shortName} CSV Editor runs an interactive data grid with strict string typing, ensuring your identifiers and postal codes remain intact.`,
      "fr": `Éditer des fichiers CSV dans Excel entraîne souvent la corruption des zéros initiaux ou des dates. L'éditeur CSV ${SITE_CONFIG.shortName} préserve scrupuleusement le typage brut de vos données.`
    },
    "faqs": {
      "en": [
        {
          "q": "Does the editor support custom delimiters like semicolons?",
          "a": "Yes, the parser automatically detects comma, semicolon, tab, and pipe delimiters."
        },
        {
          "q": "Are my CSV datasets uploaded to a remote server?",
          "a": "No. All grid parsing, searching, and editing operations run 100% locally in your browser."
        },
        {
          "q": "Can I export my edited table directly to Excel?",
          "a": "Yes, you can export to CSV or native XLSX spreadsheet format in one click."
        }
      ],
      "fr": [
        {
          "q": "L'éditeur prend-il en charge les séparateurs points-virgules ?",
          "a": "Oui, la virgule, le point-virgule, la tabulation et le pipe sont détectés automatiquement."
        },
        {
          "q": "Mes données sont-elles envoyées sur un serveur ?",
          "a": "Non. Tout le traitement du tableau s'effectue localement dans votre navigateur."
        },
        {
          "q": "Puis-je exporter directement au format Excel ?",
          "a": "Oui, un bouton d'export direct vers le format .xlsx est inclus."
        }
      ]
    }
  },
  {
    "internalSlug": "image-upscale",
    "slugs": {
      "en": "image-upscaler",
      "fr": "agrandir-image"
    },
    "title": {
      "en": `Image Upscaler - Enlarge Images 2x & 4x Online Free | ${SITE_CONFIG.name}`,
      "fr": `Agrandir Image - Augmenter Résolution 2x et 4x Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Image Upscaler",
      "fr": "Agrandisseur d'image"
    },
    "description": {
      "en": "Enlarge photos and graphics by 2x or 4x with sharp detail preservation and unsharp masking. Free online resolution enhancement with instant download.",
      "fr": "Agrandissez vos photos et illustrations par 2 ou 4 avec préservation des contours et détails nets. Amélioration de résolution en ligne gratuite."
    },
    "keywords": {
      "en": [
        "image upscaler",
        "enlarge image online",
        "upscale photo free",
        "increase image resolution",
        "2x 4x image scale"
      ],
      "fr": [
        "agrandir image",
        "ameliorer resolution photo",
        "augmenter taille image",
        "upscale image gratuit",
        "agrandissement photo en ligne"
      ]
    },
    "relatedTools": [
      "image-resize",
      "image-compress",
      "image-crop",
      "background-remover",
      "image-filters"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload image",
          "text": "Select a JPG, PNG, or WebP photo to upscale."
        },
        {
          "name": "Select scale factor",
          "text": "Choose 2x or 4x magnification with adaptive bicubic interpolation and sharpening."
        },
        {
          "name": "Download high-res image",
          "text": "Save the crisp, higher-resolution image file directly to your device."
        }
      ],
      "fr": [
        {
          "name": "Téléversez l'image",
          "text": "Sélectionnez votre photo JPG, PNG ou WebP à agrandir."
        },
        {
          "name": "Choisissez l'échelle",
          "text": "Sélectionnez un grossissement x2 ou x4 avec accentuation adaptative des détails."
        },
        {
          "name": "Téléchargez l'image HD",
          "text": "Enregistrez votre image haute résolution directement sur votre appareil."
        }
      ]
    },
    "about": {
      "en": `Enlarging small images traditionally leads to blurriness and pixelation artifacts. ${SITE_CONFIG.shortName} Image Upscaler applies advanced multi-pass interpolation algorithms with edge sharpening to expand pixel dimensions while maintaining clean silhouettes and vibrant color contrasts.`,
      "fr": `Agrandir une image génère souvent un flou indésirable. L'agrandisseur d'image ${SITE_CONFIG.shortName} applique des algorithmes d'interpolation multi-passes avec renforcement des contours pour doubler ou quadrupler les dimensions tout en conservant la netteté.`
    },
    "faqs": {
      "en": [
        {
          "q": "What is the maximum output resolution?",
          "a": "You can upscale images up to 8000x8000 pixels depending on your device's memory."
        },
        {
          "q": "Does upscaling work best on illustrations or photos?",
          "a": "Both work well, with vector-like illustrations and high-contrast photography showing the most dramatic detail retention."
        },
        {
          "q": "Is the image upscaler free?",
          "a": "Yes, completely free with zero subscription requirements."
        }
      ],
      "fr": [
        {
          "q": "Quelle est la résolution maximale acceptée ?",
          "a": "Vous pouvez produire des images jusqu'à 8000x8000 pixels selon la mémoire de votre appareil."
        },
        {
          "q": "L'agrandissement est-il plus efficace sur les photos ou les dessins ?",
          "a": "Les deux donnent d'excellents résultats, avec un rendu particulièrement remarquable sur les graphismes et logos."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans limitation."
        }
      ]
    }
  },
];
