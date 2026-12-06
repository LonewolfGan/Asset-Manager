import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart27: ToolSeoEntry[] = [
  {
    "internalSlug": "uuid-generator",
    "slugs": {
      "en": "uuid-generator",
      "fr": "generateur-uuid"
    },
    "title": {
      "en": `UUID Generator - Generate Bulk RFC 4122 v4 UUIDs Online | ${SITE_CONFIG.name}`,
      "fr": `Générateur UUID - Générer des Identifiants UUID v4 en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "UUID Generator (RFC 4122 v4)",
      "fr": "Générateur d'identifiants UUID v4"
    },
    "description": {
      "en": "Generate cryptographically secure RFC 4122 version 4 UUIDs (GUIDs) in bulk. Customize hyphens, uppercase, and batch counts. Free online developer utility.",
      "fr": "Générez des identifiants uniques universels UUID v4 (GUID) sécurisés par lots. Personnalisez la casse et les tirets. Gratuit et instantané."
    },
    "keywords": {
      "en": [
        "uuid generator",
        "generate uuid v4 online",
        "bulk guid generator",
        "crypto random uuid",
        "rfc 4122 uuid"
      ],
      "fr": [
        "generateur uuid",
        "generer uuid v4 en ligne",
        "generateur guid gratuit",
        "identifiant unique aleatoire",
        "uuid par lot"
      ]
    },
    "relatedTools": [
      "hash-generator",
      "password-generator",
      "barcode-generator",
      "jwt-decoder",
      "base64"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Choose quantity",
          "text": "Select how many UUIDs you need (from 1 to 500 at once)."
        },
        {
          "name": "Configure formatting",
          "text": "Toggle hyphens, uppercase lettering, or quote wrapping for database inserts."
        },
        {
          "name": "Copy or download",
          "text": "Copy all generated UUIDs to your clipboard or download as a text list."
        }
      ],
      "fr": [
        {
          "name": "Choisissez la quantité",
          "text": "Déterminez le nombre d'UUID à générer (de 1 à 500 identifiants simultanés)."
        },
        {
          "name": "Personnalisez le format",
          "text": "Activez ou désactivez les tirets, passez en majuscules ou ajoutez des guillemets."
        },
        {
          "name": "Copiez le résultat",
          "text": "Copiez la liste d'UUID en un clic ou exportez-la en fichier texte."
        }
      ]
    },
    "about": {
      "en": `Universally Unique Identifiers (UUIDs) provide globally unique identifiers without requiring a centralized registration authority. ${SITE_CONFIG.shortName} UUID Generator produces standard RFC 4122 v4 UUIDs using your browser's crypto.randomUUID() engine for true cryptographic randomness.`,
      "fr": `Les identifiants UUID v4 sont essentiels pour générer des clés primaires de base de données sans risque de collision. ${SITE_CONFIG.shortName} s'appuie sur la fonction native crypto.randomUUID() pour une entropie cryptographique certifiée.`
    },
    "faqs": {
      "en": [
        {
          "q": "What is the probability of two v4 UUIDs colliding?",
          "a": "Virtually zero. There are 2^122 possible UUIDs, making accidental duplication mathematically negligible across billions of generations."
        },
        {
          "q": "Are these UUIDs suitable for database primary keys?",
          "a": "Yes. RFC 4122 v4 is the industry standard for distributed database IDs and microservices."
        },
        {
          "q": "Is the generator free?",
          "a": "Yes, 100% free with unlimited batch generation."
        }
      ],
      "fr": [
        {
          "q": "Quelle est la probabilité de collision entre deux UUID v4 ?",
          "a": "Pratiquement nulle. Avec 2^122 combinaisons possibles, le risque de doublon est mathématiquement inexistant."
        },
        {
          "q": "Ces identifiants conviennent-ils pour des clés de base de données ?",
          "a": "Oui, le format UUID v4 est la référence pour les identifiants d'API et bases distribuées."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans limitation de volume."
        }
      ]
    }
  },
  {
    "internalSlug": "color-converter",
    "slugs": {
      "en": "color-converter",
      "fr": "convertisseur-de-couleur"
    },
    "title": {
      "en": `Color Converter - HEX, RGB, HSL, CMYK Online Tool | ${SITE_CONFIG.name}`,
      "fr": `Convertisseur de Couleur - HEX, RVB, HSL, CMJN en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Color Code Converter",
      "fr": "Convertisseur de codes couleur"
    },
    "description": {
      "en": "Convert color codes between HEX, RGB, HSL, and CMYK formats in real time. Features an interactive visual color picker and one-click CSS code export.",
      "fr": "Convertissez instantanément vos couleurs entre formats HEX, RVB, HSL et CMJN. Sélecteur visuel interactif et export CSS en un clic."
    },
    "keywords": {
      "en": [
        "color converter",
        "hex to rgb online",
        "rgb to cmyk",
        "hex to hsl converter",
        "css color codes"
      ],
      "fr": [
        "convertisseur de couleur",
        "hex vers rgb",
        "rgb vers cmjn",
        "hex en hsl",
        "codes couleur css"
      ]
    },
    "relatedTools": [
      "color-palette",
      "favicon-generator",
      "css-formatter",
      "image-filters",
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Input color code",
          "text": "Type any HEX, RGB, or HSL color value, or select a color with the picker."
        },
        {
          "name": "Real-time translation",
          "text": "Color values are instantly recalculated across all color spaces."
        },
        {
          "name": "Copy code",
          "text": "Copy CSS-ready color strings with a single click."
        }
      ],
      "fr": [
        {
          "name": "Saisissez votre couleur",
          "text": "Entrez une valeur HEX, RVB ou HSL, ou utilisez la pipette visuelle."
        },
        {
          "name": "Calcul instantané",
          "text": "Les équivalences sont calculées en direct dans tous les espaces colorimétriques."
        },
        {
          "name": "Copiez le code CSS",
          "text": "Récupérez la valeur formatée pour votre code CSS ou vos maquettes."
        }
      ]
    },
    "about": {
      "en": `Designers and frontend developers frequently need to translate digital screen colors (RGB/HEX) into CSS declarations (HSL) or print standards (CMYK). ${SITE_CONFIG.shortName} Color Converter delivers fast, accurate mathematical color space transformations with real-time contrast checks.`,
      "fr": `Passer du web (RVB/HEX) à l'impression (CMJN) ou manipuler des teintes en CSS (HSL) demande des conversions précises. ${SITE_CONFIG.shortName} assure des correspondances colorimétriques exactes et instantanées.`
    },
    "faqs": {
      "en": [
        {
          "q": "Why do CMYK values sometimes look slightly different on screen?",
          "a": "CMYK is a subtractive color model for physical ink printing, whereas screens use additive RGB light. Slight gamut clipping can occur."
        },
        {
          "q": "Does the converter support alpha transparency?",
          "a": "Yes. RGBA and 8-digit HEX codes with alpha channels are fully recognized."
        },
        {
          "q": "Is the color converter free?",
          "a": "Yes, free with zero restrictions."
        }
      ],
      "fr": [
        {
          "q": "Pourquoi le CMJN peut différer légèrement à l'écran ?",
          "a": "Le CMJN est un modèle soustractif pour l'encre physique, alors que l'écran émet de la lumière RVB. Des écarts de gamut mineurs peuvent survenir."
        },
        {
          "q": "La transparence alpha est-elle prise en compte ?",
          "a": "Oui, les valeurs RGBA et les codes HEX à 8 caractères sont pris en charge."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, totalement gratuit et sans publicité."
        }
      ]
    }
  },
  {
    "internalSlug": "color-palette",
    "slugs": {
      "en": "color-palette-generator",
      "fr": "generateur-palette-couleur"
    },
    "title": {
      "en": `Color Palette Generator - Harmonic Color Schemes Online | ${SITE_CONFIG.name}`,
      "fr": `Générateur de Palette de Couleurs - Harmonies et Nuances | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Color Palette Generator",
      "fr": "Générateur de palette de couleurs"
    },
    "description": {
      "en": "Generate harmonious color schemes online. Explore complementary, analogous, triadic, and monochromatic palettes with export to CSS, HEX, and Tailwind.",
      "fr": "Créez des palettes de couleurs harmonieuses en ligne. Explorez les combinaisons complémentaires, analogues, triadiques et exportez en CSS ou Tailwind."
    },
    "keywords": {
      "en": [
        "color palette generator",
        "harmonic color scheme",
        "complementary colors online",
        "tailwind color palette",
        "palette maker"
      ],
      "fr": [
        "generateur palette couleur",
        "creer palette couleur",
        "harmonie des couleurs",
        "palette tailwind css",
        "nuancier en ligne"
      ]
    },
    "relatedTools": [
      "color-converter",
      "css-formatter",
      "favicon-generator",
      "image-filters",
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Pick a base color",
          "text": "Select a starting dominant color or randomize to discover fresh inspirations."
        },
        {
          "name": "Choose harmony rule",
          "text": "Select complementary, triadic, tetradic, analogous, or monochromatic harmonies."
        },
        {
          "name": "Export palette",
          "text": "Copy CSS variables, Tailwind tokens, or HEX arrays instantly."
        }
      ],
      "fr": [
        {
          "name": "Choisissez une couleur de base",
          "text": "Sélectionnez votre teinte dominante ou tirez une couleur au hasard."
        },
        {
          "name": "Sélectionnez l'harmonie",
          "text": "Optez pour une règle complémentaire, analogue, triadique ou monochrome."
        },
        {
          "name": "Exportez la palette",
          "text": "Copiez les variables CSS, le code Tailwind ou les codes HEX d'un clic."
        }
      ]
    },
    "about": {
      "en": `Creating a balanced, accessible visual identity begins with calibrated color harmony. ${SITE_CONFIG.shortName} Color Palette Generator calculates geometric angles on the color wheel to assemble cohesive color sets optimized for UI design, brand identities, and presentations.`,
      "fr": "Une identité visuelle équilibrée repose sur des harmonies colorimétriques cohérentes. Notre générateur calcule les angles du cercle chromatique pour produire des jeux de nuances prêts pour vos interfaces et chartes graphiques."
    },
    "faqs": {
      "en": [
        {
          "q": "What color harmony types are available?",
          "a": "Complementary, Analogous, Triadic, Tetradic, Monochromatic, and Split-Complementary schemes are supported."
        },
        {
          "q": "Can I lock individual colors while randomizing others?",
          "a": "Yes, you can lock favorite swatches to experiment with surrounding shades."
        },
        {
          "q": "Is the palette generator free to use?",
          "a": "Yes, 100% free with unlimited exports."
        }
      ],
      "fr": [
        {
          "q": "Quelles règles d'harmonie sont proposées ?",
          "a": "Les harmonies complémentaires, analogues, triadiques, tétradiques et monochromes sont disponibles."
        },
        {
          "q": "Peut-on verrouiller certaines teintes lors de la génération ?",
          "a": "Oui, vous pouvez figer les nuances qui vous plaisent et renouveler les autres."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, entièrement gratuit et libre d'accès."
        }
      ]
    }
  },
];
