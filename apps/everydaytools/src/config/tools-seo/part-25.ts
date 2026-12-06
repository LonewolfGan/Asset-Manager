import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart25: ToolSeoEntry[] = [
  {
    "internalSlug": "js-formatter",
    "slugs": {
      "en": "js-beautifier",
      "fr": "formateur-javascript"
    },
    "title": {
      "en": `JavaScript & TypeScript Beautifier - Format JS Online Free | ${SITE_CONFIG.name}`,
      "fr": `Formateur JavaScript et TypeScript - Embellisseur JS Gratuit | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "JavaScript & TypeScript Beautifier",
      "fr": "Formateur JavaScript et TypeScript"
    },
    "description": {
      "en": "Format and indent JavaScript and TypeScript code with standard 2-space or 4-space rules. De-obfuscate compressed code and fix messy indentation online.",
      "fr": "Formatez et indentez votre code JavaScript et TypeScript. Décompressez du code minifié et retrouvez une structure claire et lisible."
    },
    "keywords": {
      "en": [
        "js beautifier",
        "javascript formatter online",
        "format typescript free",
        "deobfuscate javascript",
        "pretty print js"
      ],
      "fr": [
        "formateur javascript",
        "rendre js lisible",
        "formater code typescript",
        "deobfusquer javascript",
        "beautifier js en ligne"
      ]
    },
    "relatedTools": [
      "json-formatter",
      "css-formatter",
      "html-formatter",
      "diff-checker",
      "regex-tester"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Paste JS/TS code",
          "text": "Paste your minified or unformatted JavaScript or TypeScript snippet."
        },
        {
          "name": "Configure indentation",
          "text": "Select your preferred indent size (2 spaces, 4 spaces, or tabs)."
        },
        {
          "name": "Get formatted code",
          "text": "Copy clean, readable code with consistent braces and syntax highlighting."
        }
      ],
      "fr": [
        {
          "name": "Collez votre code",
          "text": "Insérez votre script JavaScript ou TypeScript minifié ou désorganisé."
        },
        {
          "name": "Choisissez l'indentation",
          "text": "Sélectionnez l'espacement souhaité (2 espaces, 4 espaces ou tabulations)."
        },
        {
          "name": "Récupérez le code propre",
          "text": "Copiez le code nettoyé avec coloration syntaxique immédiate."
        }
      ]
    },
    "about": {
      "en": `Troubleshooting compressed production scripts or inspecting bundle outputs requires de-minifying code into readable blocks. ${SITE_CONFIG.shortName} JS Formatter reconstructs control flow indentation, cleans up chained promises, and organizes complex object literals.`,
      "fr": `Analyser un script de production minifié nécessite de le décompresser sous forme lisible. L'embellisseur JS ${SITE_CONFIG.shortName} rétablit les retours à la ligne et l'alignement des blocs de code.`
    },
    "faqs": {
      "en": [
        {
          "q": "Does the beautifier support modern ES6+ and TypeScript syntax?",
          "a": "Yes, optional chaining, nullish coalescing, arrow functions, async/await, and TS types are fully supported."
        },
        {
          "q": "Is my code executed or sent to a server?",
          "a": "No. The formatting parser runs strictly as a text transformation engine inside your browser."
        },
        {
          "q": "Is the tool free?",
          "a": "Yes, free forever with no account required."
        }
      ],
      "fr": [
        {
          "q": "Le formateur supporte-t-il la syntaxe ES6+ et TypeScript ?",
          "a": "Oui, les fonctions fléchées, le chaînage optionnel, les imports et les types TypeScript sont reconnus."
        },
        {
          "q": "Mon code est-il exécuté ou envoyé sur un serveur ?",
          "a": "Non. Le traitement s'effectue purement comme une transformation textuelle dans votre navigateur."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans limitation."
        }
      ]
    }
  },
  {
    "internalSlug": "json-diff",
    "slugs": {
      "en": "json-diff",
      "fr": "comparateur-json"
    },
    "title": {
      "en": `JSON Diff - Compare JSON Payloads Side-by-Side | ${SITE_CONFIG.name}`,
      "fr": `Comparateur JSON Diff - Comparer Deux Objets JSON en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "JSON Diff Tool",
      "fr": "Comparateur de JSON (Diff)"
    },
    "description": {
      "en": "Compare two JSON payloads side-by-side. Highlights additions, deletions, and modified properties with deep structural analysis and error checking.",
      "fr": "Comparez deux fichiers ou objets JSON côte à côte. Visualisez les ajouts, suppressions et modifications de valeurs avec comparaison sémantique."
    },
    "keywords": {
      "en": [
        "json diff",
        "compare json online",
        "json diff checker",
        "semantic json compare",
        "diff two json payloads"
      ],
      "fr": [
        "comparateur json",
        "comparer deux json",
        "diff json en ligne",
        "trouver differences json",
        "verifier differences payload"
      ]
    },
    "relatedTools": [
      "diff-checker",
      "json-formatter",
      "jwt-decoder",
      "js-formatter",
      "base64"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Paste original & modified JSON",
          "text": "Enter your base JSON payload on the left and the new payload on the right."
        },
        {
          "name": "Semantic analysis",
          "text": "The parser canonicalizes keys and performs a recursive structural comparison."
        },
        {
          "name": "Inspect highlighted differences",
          "text": "Added properties appear in green, deletions in red, and mutated values in yellow."
        }
      ],
      "fr": [
        {
          "name": "Collez les deux JSON",
          "text": "Insérez le JSON original à gauche et le nouveau payload à droite."
        },
        {
          "name": "Analyse sémantique",
          "text": "Le moteur compare la structure arborescente et les clés de manière récursive."
        },
        {
          "name": "Visualisez les écarts",
          "text": "Les ajouts apparaissent en vert, les suppressions en rouge et les modifications en jaune."
        }
      ]
    },
    "about": {
      "en": `API regressions and configuration drifts often boil down to subtle JSON discrepancies. Standard line-by-line diff tools fail when key order changes. ${SITE_CONFIG.shortName} JSON Diff parses JSON into semantic objects and compares properties deeply, ignoring whitespace and arbitrary key sorting.`,
      "fr": `Comparer des réponses d'API ou des fichiers de configuration nécessite un outil intelligent. Contrairement aux comparateurs de texte bruts, ${SITE_CONFIG.shortName} JSON Diff compare les objets sémantiquement sans être perturbé par l'ordre des clés.`
    },
    "faqs": {
      "en": [
        {
          "q": "Does the tool ignore key order differences?",
          "a": "Yes. In semantic mode, { a: 1, b: 2 } and { b: 2, a: 1 } are recognized as identical objects."
        },
        {
          "q": "What happens if one of the JSON inputs has invalid syntax?",
          "a": "The parser highlights the exact line and character where JSON parsing failed so you can fix it."
        },
        {
          "q": "Is the tool secure for sensitive production payloads?",
          "a": "Yes, all parsing runs entirely on your device with no telemetry."
        }
      ],
      "fr": [
        {
          "q": "L'ordre des clés influence-t-il la comparaison ?",
          "a": "Non. Le comparateur traite les objets de manière sémantique indépendamment de l'ordre d'écriture des clés."
        },
        {
          "q": "Que se passe-t-il si un JSON est invalide ?",
          "a": "L'outil indique précisément la ligne et la colonne de l'erreur de syntaxe pour correction rapide."
        },
        {
          "q": "L'outil est-il sécurisé pour des données sensibles d'API ?",
          "a": "Oui, tout s'exécute localement dans votre navigateur sans aucune transmission réseau."
        }
      ]
    }
  },
  {
    "internalSlug": "diff-checker",
    "slugs": {
      "en": "text-diff-checker",
      "fr": "comparateur-de-texte"
    },
    "title": {
      "en": `Text Diff Checker - Compare Text & Code Differences Online | ${SITE_CONFIG.name}`,
      "fr": `Comparateur de Texte Diff - Trouver les Différences en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Text Diff Checker",
      "fr": "Comparateur de texte et code"
    },
    "description": {
      "en": "Compare two text snippets, documents, or code files side-by-side. Highlights added, removed, and modified lines with word-level accuracy.",
      "fr": "Comparez deux textes ou fichiers de code côte à côte. Détectez instantanément les ajouts, suppressions et modifications mot à mot."
    },
    "keywords": {
      "en": [
        "diff checker",
        "text compare online",
        "code diff tool",
        "compare two files",
        "word level diff"
      ],
      "fr": [
        "comparateur de texte",
        "trouver differences texte",
        "comparer deux fichiers",
        "diff code en ligne",
        "comparer deux versions"
      ]
    },
    "relatedTools": [
      "json-diff",
      "regex-tester",
      "word-counter",
      "markdown-preview",
      "js-formatter"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Input two texts",
          "text": "Paste the original text on the left and the modified version on the right."
        },
        {
          "name": "Compute diff",
          "text": "The Myers diff algorithm calculates minimal character and word change sets."
        },
        {
          "name": "Review changes",
          "text": "Inspect changes with colored side-by-side or inline view options."
        }
      ],
      "fr": [
        {
          "name": "Collez les deux versions",
          "text": "Placez le texte original à gauche et la version modifiée à droite."
        },
        {
          "name": "Calcul des différences",
          "text": "L'algorithme de diff identifie les variations exactes au niveau de la ligne et du mot."
        },
        {
          "name": "Inspectez les écarts",
          "text": "Visualisez les écarts sur deux colonnes ou en vue unifiée avec codes couleur."
        }
      ]
    },
    "about": {
      "en": `Whether proofreading contract clauses, comparing configuration revisions, or checking code snippets before submitting a pull request, ${SITE_CONFIG.shortName} Text Diff provides instantaneous visual feedback. Highlights exact word alterations within modified lines.`,
      "fr": `Qu'il s'agisse de comparer deux versions d'un contrat, de vérifier un fichier de configuration ou d'examiner des modifications de code, le comparateur de texte ${SITE_CONFIG.shortName} surligne précisément les mots ajoutés ou supprimés.`
    },
    "faqs": {
      "en": [
        {
          "q": "Can I view differences inline as well as side-by-side?",
          "a": "Yes, you can toggle between split dual-pane view and unified inline git-style view."
        },
        {
          "q": "Does the diff checker detect whitespace changes?",
          "a": "You can toggle whether trailing whitespace and line-break changes should be highlighted or ignored."
        },
        {
          "q": "Is the diff checker free?",
          "a": "Yes, completely free with no usage limits."
        }
      ],
      "fr": [
        {
          "q": "Peut-on afficher les différences en vue unifiée ?",
          "a": "Oui, vous pouvez alterner entre la vue côte à côte et la vue unifiée style Git."
        },
        {
          "q": "L'outil prend-il en compte les espaces invisibles ?",
          "a": "Vous pouvez choisir d'ignorer ou de mettre en évidence les espaces et sauts de ligne."
        },
        {
          "q": "Le comparateur est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans limitation de taille."
        }
      ]
    }
  },
];
