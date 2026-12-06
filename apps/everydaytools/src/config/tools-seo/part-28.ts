import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart28: ToolSeoEntry[] = [
  {
    "internalSlug": "speed-test",
    "slugs": {
      "en": "internet-speed-test",
      "fr": "test-debit-internet"
    },
    "title": {
      "en": `Internet Speed Test - Check Download Speed & Latency Ping | ${SITE_CONFIG.name}`,
      "fr": `Test de Débit Internet - Mesurer Vitesse et Ping en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Internet Speed & Ping Test",
      "fr": "Test de débit internet et latence"
    },
    "description": {
      "en": "Test your internet download bandwidth, upload capability, and network latency ping in real time. Free browser-based network diagnostic tool.",
      "fr": "Mesurez la vitesse de votre connexion internet, votre débit descendant et votre temps de latence (ping) en temps réel. Gratuit et sans flash."
    },
    "keywords": {
      "en": [
        "internet speed test",
        "check download speed",
        "test network ping",
        "bandwidth test online",
        "wifi speed test"
      ],
      "fr": [
        "test debit internet",
        "speed test en ligne",
        "mesurer vitesse wifi",
        "tester ping connexion",
        "testeur bande passante"
      ]
    },
    "relatedTools": [
      "checksum",
      "hash-generator",
      "password-generator"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Start test",
          "text": "Click the Start button to initiate network payload transfers."
        },
        {
          "name": "Measure transfer rate",
          "text": "The diagnostic tool measures multi-stream download throughput and response time."
        },
        {
          "name": "Review connection results",
          "text": "Inspect your bandwidth in Mbps and network latency in milliseconds."
        }
      ],
      "fr": [
        {
          "name": "Lancez le test",
          "text": "Cliquez sur Démarrer pour lancer les transferts de données sécurisés."
        },
        {
          "name": "Mesure de la vitesse",
          "text": "L'outil évalue le débit descendant et la latence moyenne de votre connexion."
        },
        {
          "name": "Consultez le résultat",
          "text": "Visualisez votre débit en Mbps et le ping en millisecondes."
        }
      ]
    },
    "about": {
      "en": `Experiencing choppy video calls or slow downloads? ${SITE_CONFIG.shortName} Internet Speed Test streams calibrated binary payloads to measure your real-world connection bandwidth and ping responsiveness without requiring heavy app installs.`,
      "fr": `Problème de saccades en streaming ou lenteur de téléchargement ? Le test de débit ${SITE_CONFIG.shortName} évalue la réactivité et la vitesse réelle de votre accès internet en direct dans le navigateur.`
    },
    "faqs": {
      "en": [
        {
          "q": "What is a good ping for gaming and video calls?",
          "a": "A ping under 30 ms is considered excellent; between 30 and 60 ms is good for normal browsing and HD video streaming."
        },
        {
          "q": "Why can speed test results vary across tries?",
          "a": "Network traffic, local Wi-Fi interference, and other devices on your home network can cause minor variations."
        },
        {
          "q": "Is the speed test free?",
          "a": "Yes, 100% free with zero advertisements."
        }
      ],
      "fr": [
        {
          "q": "Quel est le bon niveau de ping ?",
          "a": "Un ping inférieur à 30 ms est optimal pour les jeux en ligne et la visioconférence."
        },
        {
          "q": "Pourquoi les résultats peuvent-ils varier ?",
          "a": "L'encombrement du réseau Wi-Fi et les téléchargements simultanés sur votre box peuvent faire varier la mesure."
        },
        {
          "q": "Le test est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans publicité."
        }
      ]
    }
  },
  {
    "internalSlug": "markdown-preview",
    "slugs": {
      "en": "markdown-live-editor",
      "fr": "editeur-markdown-en-ligne"
    },
    "title": {
      "en": `Markdown Live Editor - Real-Time Split Screen Preview & Export | ${SITE_CONFIG.name}`,
      "fr": `Éditeur Markdown en Ligne - Prévisualisation en Direct et Export | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Markdown Live Editor & Preview",
      "fr": "Éditeur Markdown en direct"
    },
    "description": {
      "en": "Write Markdown with real-time split-screen preview. Supports GitHub Flavored Markdown, tables, code blocks, task lists, and instant HTML export.",
      "fr": "Rédigez en Markdown avec prévisualisation immédiate côte à côte. Prise en charge des tableaux, listes de tâches, blocs de code et export HTML."
    },
    "keywords": {
      "en": [
        "markdown preview",
        "online markdown editor",
        "github flavored markdown live",
        "markdown to html preview",
        "markdown live editor"
      ],
      "fr": [
        "editeur markdown en ligne",
        "previsualiser markdown",
        "markdown vers html direct",
        "editer markdown navigateur",
        "editeur gfm en direct"
      ]
    },
    "relatedTools": [
      "markdown-to-pdf",
      "markdown-to-docx",
      "html-to-markdown",
      "word-to-markdown",
      "pdf-to-markdown"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Type or paste Markdown",
          "text": "Write your Markdown content in the interactive code editor."
        },
        {
          "name": "Live rendering",
          "text": "Watch formatted headings, syntax-highlighted code, and tables render instantaneously."
        },
        {
          "name": "Export HTML or .md",
          "text": "Copy the compiled HTML markup or download your finished Markdown document."
        }
      ],
      "fr": [
        {
          "name": "Rédigez en Markdown",
          "text": "Tapez ou collez votre texte Markdown dans l'éditeur interactif."
        },
        {
          "name": "Rendu instantané",
          "text": "Visualisez en direct les titres, tableaux, listes et blocs de code formatés."
        },
        {
          "name": "Exportez en HTML ou .md",
          "text": "Copiez le code HTML généré ou téléchargez le fichier .md finalisé."
        }
      ]
    },
    "about": {
      "en": `Markdown is the language of technical documentation, README files, and modern notes. ${SITE_CONFIG.shortName} Markdown Live Editor offers a responsive, split-screen writing environment with GitHub Flavored Markdown (GFM) support, perfect for drafting articles and polishing documentation.`,
      "fr": `Le Markdown est le format de prédilection des développeurs, rédacteurs et créateurs de contenu. L'éditeur Markdown ${SITE_CONFIG.shortName} offre un environnement fluide avec aperçu en temps réel et support complet du standard GFM.`
    },
    "faqs": {
      "en": [
        {
          "q": "Does the editor support GitHub Flavored Markdown (tables, strikethrough)?",
          "a": "Yes. GFM syntax including tables, checkboxes, strikethrough, and code fences is fully supported."
        },
        {
          "q": "Can I export compiled HTML?",
          "a": "Yes, you can copy clean HTML markup ready to paste into any web CMS with one click."
        },
        {
          "q": "Is the markdown editor free?",
          "a": "Yes, 100% free with local processing and zero telemetry."
        }
      ],
      "fr": [
        {
          "q": "Le standard GitHub Flavored Markdown est-il supporté ?",
          "a": "Oui, les tableaux, cases à cocher, texte barré et blocs de code sont fidèlement restitués."
        },
        {
          "q": "Peut-on exporter le résultat en HTML ?",
          "a": "Oui, vous pouvez copier le code HTML compilé prêt pour votre site web ou CMS."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans inscription."
        }
      ]
    }
  },
  {
    "internalSlug": "html-to-word",
    "slugs": {
      "en": "convert-html-to-word",
      "fr": "convertir-html-en-word"
    },
    "title": {
      "en": `HTML to Word Converter - Convert HTML to DOCX Free | ${SITE_CONFIG.name}`,
      "fr": `Convertir HTML en Word - Convertisseur HTML vers DOCX Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "HTML to Word Converter",
      "fr": "Convertisseur HTML en Word"
    },
    "description": {
      "en": "Convert HTML files and web snippets into clean, editable Microsoft Word (DOCX) documents online. Fast, secure, and preserves headings, tables, and formatting.",
      "fr": "Convertissez vos fichiers et balises HTML en documents Microsoft Word (.docx) éditables. Rapide, sécurisé et préserve titres, tableaux et styles."
    },
    "keywords": {
      "en": [
        "html to word",
        "convert html to docx",
        "html to docx converter",
        "web page to word document",
        "html to docx free"
      ],
      "fr": [
        "convertir html en word",
        "html vers docx",
        "convertisseur html word gratuit",
        "transformer page web en word",
        "html en docx"
      ]
    },
    "relatedTools": [
      "word-to-html",
      "word-to-pdf",
      "html-to-pdf",
      "markdown-to-docx",
      "txt-to-docx"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload HTML file",
          "text": "Select or drag your .html or .htm file into the conversion workspace."
        },
        {
          "name": "Process & structure",
          "text": "HTML semantic tags, paragraphs, and tables are converted into native Microsoft Word DOCX styles."
        },
        {
          "name": "Download DOCX",
          "text": "Click Download Word Document to save your formatted .docx file instantly."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le fichier HTML",
          "text": "Sélectionnez ou glissez-déposez votre fichier .html ou .htm dans l'atelier."
        },
        {
          "name": "Structuration et mise en page",
          "text": "Les balises HTML sémantiques, paragraphes et tableaux sont transposés en styles Word natifs."
        },
        {
          "name": "Téléchargez le DOCX",
          "text": "Cliquez sur Télécharger le document Word pour récupérer votre fichier .docx instantanément."
        }
      ]
    },
    "about": {
      "en": `Convert HTML web pages and code snippets into fully editable Microsoft Word DOCX documents with complete formatting fidelity. Whether you are archiving web content, compiling reports from CMS exports, or transforming documentation into deliverable Office files, ${SITE_CONFIG.shortName} provides instant, secure conversion without server-side tracking.`,
      "fr": `Convertissez des pages web et fragments de code HTML en documents Microsoft Word (.docx) entièrement modifiables avec une fidélité de mise en page maximale. Que ce soit pour archiver du contenu web, compiler des rapports depuis un CMS ou transformer de la documentation en fichiers Office, ${SITE_CONFIG.shortName} garantit une conversion rapide et confidentielle.`
    },
    "faqs": {
      "en": [
        {
          "q": "How does HTML to Word handle CSS styles and layout?",
          "a": "Semantic HTML tags (headings, lists, blockquotes, tables, bold, italics) and inline styles are mapped to native Word styles. Complex flexbox or grid layouts are converted into clean sequential documents."
        },
        {
          "q": "Can I convert HTML files containing images?",
          "a": "Yes, standard image tags (PNG, JPEG, WebP) embedded in the HTML are processed and included within the generated DOCX document."
        },
        {
          "q": "Is my uploaded HTML kept private?",
          "a": "Absolutely. All conversions run through isolated, temporary sandboxes that are immediately purged after your download completes."
        },
        {
          "q": "Is HTML to Word completely free to use?",
          "a": `Yes, ${SITE_CONFIG.name} offers unrestricted, free conversions with no registration or credit card required.`
        }
      ],
      "fr": [
        {
          "q": "Comment la mise en page HTML et le CSS sont-ils gérés ?",
          "a": "Les balises sémantiques (titres, listes, citations, tableaux, gras, italique) sont automatiquement associées aux styles Word natifs correspondants."
        },
        {
          "q": "Les images intégrées dans le fichier HTML sont-elles conservées ?",
          "a": "Oui, les images standards (PNG, JPEG, WebP) référencées ou encapsulées dans le code HTML sont incorporées dans le document DOCX final."
        },
        {
          "q": "Mes fichiers HTML restent-ils confidentiels ?",
          "a": "Absolument. Les fichiers sont traités dans des environnements éphémères isolés et supprimés automatiquement dès le téléchargement."
        },
        {
          "q": "Le convertisseur HTML en Word est-il gratuit ?",
          "a": "Oui, l'outil est 100% gratuit, sans inscription, sans publicité intrusive et sans filigrane."
        }
      ]
    }
  },
];
