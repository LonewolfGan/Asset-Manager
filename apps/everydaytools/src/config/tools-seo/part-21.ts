import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart21: ToolSeoEntry[] = [
  {
    "internalSlug": "pdf-repair",
    "slugs": {
      "en": "repair-pdf",
      "fr": "reparer-pdf"
    },
    "title": {
      "en": `Repair PDF - Fix Broken & Corrupted PDF Online Free | ${SITE_CONFIG.name}`,
      "fr": `Réparer PDF - Réparer Fichier PDF Corrompu Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Repair PDF",
      "fr": "Réparer un PDF"
    },
    "description": {
      "en": "Fix and recover corrupted, unreadable, or damaged PDF documents online for free. Rebuild cross-reference tables and recover document pages securely.",
      "fr": "Réparez et récupérez des documents PDF endommagés, illisibles ou corrompus en ligne gratuitement. Reconstruisez la table d'index et restaurez vos pages."
    },
    "keywords": {
      "en": [
        "repair pdf",
        "fix corrupted pdf",
        "recover broken pdf",
        "repair pdf file online",
        "pdf recovery tool free",
        "fix damaged pdf"
      ],
      "fr": [
        "reparer pdf",
        "reparer pdf corrompu",
        "recuperer pdf endommage",
        "reparer fichier pdf",
        "outil reparation pdf gratuit"
      ]
    },
    "relatedTools": [
      "pdf-unlock",
      "pdf-compress",
      "pdf-merge",
      "pdf-split",
      "pdf-to-word"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload broken PDF",
          "text": "Select or drop the corrupted or unreadable PDF document into the repair workspace."
        },
        {
          "name": "Rebuild & recover",
          "text": "The repair engine parses raw byte streams, reconstructs xref tables, and restores readable page streams."
        },
        {
          "name": "Download repaired PDF",
          "text": "Download your recovered PDF document immediately with restored layout and text."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le PDF endommagé",
          "text": "Sélectionnez ou déposez votre document PDF corrompu ou illisible dans l'espace de réparation."
        },
        {
          "name": "Reconstruction et récupération",
          "text": "Le moteur d'analyse examine les flux d'octets, reconstruit les tables d'index xref et restaure les pages lisibles."
        },
        {
          "name": "Téléchargez le PDF réparé",
          "text": "Téléchargez immédiatement votre document PDF remis en état avec son texte et sa mise en page."
        }
      ]
    },
    "about": {
      "en": `${SITE_CONFIG.shortName} PDF Repair analyzes damaged PDF files at the binary level. When a PDF cannot be opened due to an incomplete download, improper file transfer, or corrupted xref tables, our recovery engine reconstructs internal object pointers and rebuilds valid document headers and footers.\n\nAll operations are performed securely in memory with immediate deletion. No registration or software installation required.`,
      "fr": `L'outil de réparation PDF d'${SITE_CONFIG.shortName} inspecte les fichiers PDF endommagés au niveau binaire. Lorsqu'un PDF refuse de s'ouvrir suite à un téléchargement incomplet ou une corruption de table xref, notre moteur reconstruit les pointeurs d'objets internes et génère un document sain.\n\nToutes les opérations s'effectuent de façon sécurisée en mémoire. Sans inscription ni installation de logiciel.`
    },
    "faqs": {
      "en": [
        {
          "q": "Can all corrupted PDF files be repaired?",
          "a": "Most PDF files suffering from broken xref tables, truncated EOF markers, or minor stream corruptions can be fully recovered. However, files that are severely overwritten with zero bytes or encrypted with unknown passwords cannot be restored."
        },
        {
          "q": "Are my documents secure during the repair process?",
          "a": "Yes. Files are processed securely in temporary memory with zero persistent storage and deleted immediately once the repair completes."
        },
        {
          "q": "Is this PDF repair tool completely free?",
          "a": `Yes. ${SITE_CONFIG.shortName} PDF Repair is 100% free without file quantity limits or subscriptions.`
        }
      ],
      "fr": [
        {
          "q": "Tous les fichiers PDF corrompus peuvent-ils être réparés ?",
          "a": "La plupart des fichiers souffrant de tables d'index rompues, de marqueurs de fin de fichier tronqués ou de flux d'objets altérés sont récupérés avec succès. En revanche, les fichiers massivement écrasés de zéros ou chiffrés sans mot de passe ne peuvent être restaurés."
        },
        {
          "q": "Mes documents sont-ils sécurisés pendant la réparation ?",
          "a": "Oui. Les fichiers sont traités dans une mémoire temporaire sécurisée et effacés immédiatement après traitement."
        },
        {
          "q": "L'outil de réparation PDF est-il gratuit ?",
          "a": "Oui. L'outil est 100% gratuit, sans abonnement ni filigrane ajouté à vos documents."
        }
      ]
    }
  },
  {
    "internalSlug": "pdf-metadata",
    "slugs": {
      "en": "edit-pdf-metadata",
      "fr": "modifier-metadonnees-pdf"
    },
    "title": {
      "en": `Edit PDF Metadata Online - View & Modify PDF Properties | ${SITE_CONFIG.name}`,
      "fr": `Modifier Métadonnées PDF - Voir et Éditer Propriétés PDF | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Edit PDF Metadata",
      "fr": "Modifier les métadonnées PDF"
    },
    "description": {
      "en": "Inspect and edit PDF document properties online. Update Title, Author, Subject, Keywords, Creator, and Creation Date without quality loss.",
      "fr": "Inspectez et modifiez les propriétés d'un document PDF en ligne. Mettez à jour le titre, l'auteur, le sujet, les mots-clés et l'application créatrice."
    },
    "keywords": {
      "en": [
        "edit pdf metadata",
        "pdf metadata editor",
        "change pdf author",
        "remove pdf metadata",
        "pdf properties editor online"
      ],
      "fr": [
        "modifier metadonnees pdf",
        "editeur metadonnees pdf",
        "changer auteur pdf",
        "supprimer metadonnees pdf",
        "proprietes pdf"
      ]
    },
    "relatedTools": [
      "metadata-cleaner",
      "pdf-protect",
      "pdf-to-pdfa",
      "pdf-repair",
      "pdf-page-numbers"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload PDF",
          "text": "Select or drop your PDF document to load its existing metadata tags instantly."
        },
        {
          "name": "Modify properties",
          "text": "Edit title, author, subject, keywords, and creation attributes in the structured fields."
        },
        {
          "name": "Save updated PDF",
          "text": "Download your new PDF with updated metadata embedded directly into the document catalog."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le PDF",
          "text": "Sélectionnez ou glissez votre PDF pour charger instantanément ses métadonnées actuelles."
        },
        {
          "name": "Modifiez les propriétés",
          "text": "Ajustez le titre, l'auteur, le sujet, les mots-clés et les dates de création."
        },
        {
          "name": "Enregistrez le PDF",
          "text": "Téléchargez le document avec ses nouvelles métadonnées intégrées sans réencodage visuel."
        }
      ]
    },
    "about": {
      "en": `PDF metadata contains crucial document cataloging details like authorship, software producer, and indexing keywords. ${SITE_CONFIG.shortName} PDF Metadata Editor gives you full command over these embedded attributes. Clean confidential information before publication or enrich document tags for SEO and document indexing systems.`,
      "fr": `Les métadonnées PDF renferment des informations essentielles sur l'auteur, le logiciel utilisé et les mots-clés de classification. L'éditeur de métadonnées PDF d'${SITE_CONFIG.shortName} vous permet de corriger ou nettoyer ces attributs avant diffusion publique en quelques clics.`
    },
    "faqs": {
      "en": [
        {
          "q": "Does editing metadata modify the visual contents of the PDF?",
          "a": "No. Only the document dictionary and XML catalog headers are updated. All page layouts, fonts, and graphics remain byte-for-byte untouched."
        },
        {
          "q": "Can I delete all metadata for privacy?",
          "a": "Yes. Simply clear the fields to strip document authorship and creator software traces."
        },
        {
          "q": "Is the tool free to use?",
          "a": `Yes, ${SITE_CONFIG.shortName} PDF Metadata Editor is completely free and works directly in your browser.`
        }
      ],
      "fr": [
        {
          "q": "La modification des métadonnées altère-t-elle le contenu visuel ?",
          "a": "Non. Seuls les en-têtes du dictionnaire et le catalogue XML sont mis à jour. Le rendu visuel des pages reste strictement identique."
        },
        {
          "q": "Puis-je effacer toutes les métadonnées pour des raisons de confidentialité ?",
          "a": "Oui. Videz simplement les champs pour effacer le nom de l'auteur et les traces du logiciel d'origine."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": `Oui, l'éditeur de métadonnées PDF ${SITE_CONFIG.shortName} est entièrement gratuit et sans inscription.`
        }
      ]
    }
  },
  {
    "internalSlug": "pdf-ocr",
    "slugs": {
      "en": "pdf-ocr",
      "fr": "pdf-ocr"
    },
    "title": {
      "en": `PDF OCR - Recognize & Extract Text from Scanned PDF | ${SITE_CONFIG.name}`,
      "fr": `PDF OCR - Reconnaissance de Texte sur PDF Numérisé | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "PDF OCR Text Recognition",
      "fr": "OCR PDF: Reconnaissance de texte"
    },
    "description": {
      "en": "Extract editable text from scanned PDFs and document images with browser-based optical character recognition (OCR). High accuracy and privacy.",
      "fr": "Extrayez du texte modifiable depuis des PDF numérisés et documents scannés grâce à l'OCR intégré dans votre navigateur. Rapide et confidentiel."
    },
    "keywords": {
      "en": [
        "pdf ocr",
        "ocr pdf online free",
        "extract text from scanned pdf",
        "convert scanned pdf to text",
        "tesseract pdf ocr"
      ],
      "fr": [
        "ocr pdf",
        "ocr pdf en ligne gratuit",
        "extraire texte pdf scanne",
        "reconnaitre texte pdf",
        "convertir scan pdf en texte"
      ]
    },
    "relatedTools": [
      "ocr",
      "pdf-to-text",
      "pdf-to-word",
      "pdf-to-markdown",
      "pdf-repair"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Upload scanned PDF",
          "text": "Select your scanned PDF or picture document."
        },
        {
          "name": "OCR Processing",
          "text": "Tesseract optical character recognition scans pages and extracts characters in reading order."
        },
        {
          "name": "Copy or download",
          "text": "Copy the extracted text or download it as a plain text or structured file."
        }
      ],
      "fr": [
        {
          "name": "Téléversez le PDF scanné",
          "text": "Sélectionnez votre PDF numérisé ou document image."
        },
        {
          "name": "Reconnaissance OCR",
          "text": "Le moteur Tesseract analyse les caractères et détecte le texte selon l'ordre de lecture."
        },
        {
          "name": "Copiez ou téléchargez",
          "text": "Copiez le texte reconnu ou téléchargez-le directement en fichier texte propre."
        }
      ]
    },
    "about": {
      "en": `Scanned documents and physical paper PDFs do not contain a native selectable text layer. ${SITE_CONFIG.shortName} PDF OCR uses optical character recognition algorithms directly in the browser to analyze pixel patterns, identify characters across multiple languages, and output digital text ready to search, edit, or archive.`,
      "fr": `Les documents numérisés et scans papier ne disposent pas de couche de texte sélectionnable. L'outil PDF OCR d'${SITE_CONFIG.shortName} utilise la reconnaissance optique de caractères directement dans le navigateur pour convertir les images de documents en texte numérique éditable.`
    },
    "faqs": {
      "en": [
        {
          "q": "What languages are supported for OCR?",
          "a": "English, French, Spanish, German, Italian, Portuguese, and many more are supported by our multi-language OCR recognition model."
        },
        {
          "q": "Are my scanned documents uploaded to external servers?",
          "a": "No. The OCR neural model executes locally in your browser memory, guaranteeing total document privacy."
        },
        {
          "q": "How accurate is the character recognition?",
          "a": "Recognition accuracy exceeds 98% on clear, high-resolution scans with 300 DPI. Slightly skewed or low-contrast scans may require minor post-editing."
        }
      ],
      "fr": [
        {
          "q": "Quelles langues sont prises en charge par l'OCR ?",
          "a": "Le français, l'anglais, l'espagnol, l'allemand, l'italien, le portugais et d'autres langues sont supportés."
        },
        {
          "q": "Mes documents scannés sont-ils envoyés sur un serveur ?",
          "a": "Non. Le moteur OCR s'exécute localement dans votre navigateur, garantissant une confidentialité totale."
        },
        {
          "q": "Quelle est la précision de la reconnaissance de caractères ?",
          "a": "La précision dépasse 98% sur les documents numérisés nets à 300 DPI."
        }
      ]
    }
  },
];
