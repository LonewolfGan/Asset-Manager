import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart26: ToolSeoEntry[] = [
  {
    "internalSlug": "regex-tester",
    "slugs": {
      "en": "regex-tester",
      "fr": "testeur-regex"
    },
    "title": {
      "en": `Regex Tester & Debugger - Real-Time Regular Expressions | ${SITE_CONFIG.name}`,
      "fr": `Testeur Regex en Ligne - Expressions Régulières en Temps Réel | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Regex Tester & Debugger",
      "fr": "Testeur d'expressions régulières (Regex)"
    },
    "description": {
      "en": "Test regular expressions with real-time matching, capture group breakdowns, and string replacement in your browser. Supports global, multiline, and unicode flags.",
      "fr": "Testez vos expressions régulières en temps réel avec extraction des groupes de capture et outil de remplacement. Prise en charge de tous les drapeaux."
    },
    "keywords": {
      "en": [
        "regex tester",
        "regular expression online",
        "regex debugger",
        "javascript regex match",
        "regex capture groups"
      ],
      "fr": [
        "testeur regex",
        "tester expression reguliere",
        "debug regex en ligne",
        "groupes de capture regex",
        "remplacement regex"
      ]
    },
    "relatedTools": [
      "diff-checker",
      "js-formatter",
      "word-counter",
      "jwt-decoder",
      "url-encoder"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Write regex pattern",
          "text": "Enter your regular expression and select flags (g, i, m, s, u)."
        },
        {
          "name": "Supply test text",
          "text": "Paste test strings to see matches highlighted in real time."
        },
        {
          "name": "Inspect matches & groups",
          "text": "Review exact match indices, capture groups, and test replacement patterns."
        }
      ],
      "fr": [
        {
          "name": "Saisissez le motif regex",
          "text": "Entrez votre expression régulière et choisissez vos indicateurs (g, i, m, s, u)."
        },
        {
          "name": "Fournissez le texte test",
          "text": "Collez vos chaînes pour voir les correspondances surlignées en temps réel."
        },
        {
          "name": "Examinez les groupes",
          "text": "Consultez les index de capture et testez les règles de substitution."
        }
      ]
    },
    "about": {
      "en": `Regular expressions are powerful but notoriously tricky to write without instant feedback. ${SITE_CONFIG.shortName} Regex Tester runs regular expressions against your test strings instantly in your browser, color-coding distinct capture groups and displaying detailed match metadata.`,
      "fr": `Les expressions régulières nécessitent un retour visuel direct pour être maîtrisées. Le testeur Regex ${SITE_CONFIG.shortName} surligne instantanément les correspondances et détaille chaque groupe de capture.`
    },
    "faqs": {
      "en": [
        {
          "q": "Which regex engine is used?",
          "a": "It uses the native JavaScript ECMAScript RegExp engine with full support for modern named capture groups and lookbehind assertions."
        },
        {
          "q": "Can I test substitution and string replacement?",
          "a": "Yes, a dedicated replacement panel lets you test $1, $2, and named group substitutions."
        },
        {
          "q": "Is the regex tester free?",
          "a": "Yes, 100% free with client-side execution."
        }
      ],
      "fr": [
        {
          "q": "Quel moteur regex est utilisé ?",
          "a": "Le moteur natif ECMAScript du navigateur, avec prise en charge des lookbehinds et des groupes nommés."
        },
        {
          "q": "Peut-on tester le remplacement de texte ?",
          "a": "Oui, un panneau de substitution permet d'utiliser $1, $2 et les variables nommées."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, gratuit sans aucune restriction."
        }
      ]
    }
  },
  {
    "internalSlug": "jwt-decoder",
    "slugs": {
      "en": "jwt-decoder",
      "fr": "decodeur-jwt"
    },
    "title": {
      "en": `JWT Decoder - Inspect JSON Web Tokens Online Securely | ${SITE_CONFIG.name}`,
      "fr": `Décodeur JWT - Décoder et Inspecter Tokens JWT en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "JWT Token Decoder",
      "fr": "Décodeur de token JWT"
    },
    "description": {
      "en": "Decode JSON Web Tokens (JWT) online without sending your token to any server. Inspect header, payload claims, and expiration timestamps securely.",
      "fr": "Décodez vos JSON Web Tokens (JWT) en toute sécurité sans envoyer vos jetons sur un serveur. Examinez en-têtes, claims et dates d'expiration."
    },
    "keywords": {
      "en": [
        "jwt decoder",
        "decode jwt online",
        "inspect json web token",
        "jwt expiration checker",
        "client side jwt decoder"
      ],
      "fr": [
        "decodeur jwt",
        "decoder token jwt",
        "verifier expiration jwt",
        "inspecter jeton jwt",
        "decodeur token en ligne"
      ]
    },
    "relatedTools": [
      "base64",
      "hash-generator",
      "json-formatter",
      "uuid-generator",
      "password-generator"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Paste JWT",
          "text": "Paste your encoded token (eyJh...)."
        },
        {
          "name": "Instant client decoding",
          "text": "The token is decoded locally using Base64URL decoding in your browser."
        },
        {
          "name": "Review claims & expiry",
          "text": "Inspect header algorithms, payload subject, issuer, and human-readable expiration time."
        }
      ],
      "fr": [
        {
          "name": "Collez le jeton JWT",
          "text": "Insérez votre token encodé (eyJh...)."
        },
        {
          "name": "Décodage local instantané",
          "text": "Le jeton est décodé directement dans votre navigateur via Base64URL."
        },
        {
          "name": "Consultez les informations",
          "text": "Vérifiez l'algorithme, les permissions de l'utilisateur et l'heure d'expiration exacte."
        }
      ]
    },
    "about": {
      "en": `Security tokens should never be submitted to third-party web servers where they could be logged or leaked. ${SITE_CONFIG.shortName} JWT Decoder executes 100% locally in your browser memory. Inspect authentication tokens, OAuth claims, and token lifespans with complete confidentiality.`,
      "fr": `Les jetons d'authentification ne doivent jamais transiter sur des serveurs distants. Le décodeur JWT ${SITE_CONFIG.shortName} fonctionne intégralement en mémoire dans votre navigateur pour une confidentialité totale.`
    },
    "faqs": {
      "en": [
        {
          "q": "Is my JWT sent to a backend server?",
          "a": "No. The decoding is performed purely on the client side using JavaScript's native Base64URL decoding."
        },
        {
          "q": "Does the tool check if the token is expired?",
          "a": "Yes. It parses the exp claim and displays whether the token is currently active or expired, along with exact countdown details."
        },
        {
          "q": "Can this tool modify or sign JWTs?",
          "a": "This tool focuses purely on secure decoding and claim inspection."
        }
      ],
      "fr": [
        {
          "q": "Mon jeton JWT est-il envoyé sur un serveur ?",
          "a": "Non. Le décodage s'effectue à 100% côté client dans votre navigateur."
        },
        {
          "q": "L'outil vérifie-t-il si le jeton est expiré ?",
          "a": "Oui, il analyse la propriété exp et indique si le jeton est encore valide avec l'heure exacte."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, entièrement gratuit et sans inscription."
        }
      ]
    }
  },
  {
    "internalSlug": "hash-generator",
    "slugs": {
      "en": "hash-generator",
      "fr": "generateur-de-hash"
    },
    "title": {
      "en": `Hash Generator - SHA-256, SHA-512, SHA-384, SHA-1 Online | ${SITE_CONFIG.name}`,
      "fr": `Générateur de Hash - SHA-256, SHA-512, SHA-1 en Ligne | ${SITE_CONFIG.name}`
    },
    "h1": {
      "en": "Cryptographic Hash Generator",
      "fr": "Générateur de hash cryptographique"
    },
    "description": {
      "en": "Compute SHA-256, SHA-512, SHA-384, and SHA-1 cryptographic hashes simultaneously in your browser using native SubtleCrypto. Fast, private, and secure.",
      "fr": "Calculez simultanément les empreintes SHA-256, SHA-512, SHA-384 et SHA-1 dans votre navigateur avec l'API native SubtleCrypto. Rapide et privé."
    },
    "keywords": {
      "en": [
        "hash generator",
        "sha256 generator online",
        "sha512 calculator",
        "cryptographic checksum",
        "generate sha1 hash"
      ],
      "fr": [
        "generateur de hash",
        "calculer sha256 en ligne",
        "empreinte sha512",
        "generateur sha1 gratuit",
        "somme de controle hash"
      ]
    },
    "relatedTools": [
      "checksum",
      "uuid-generator",
      "jwt-decoder",
      "base64",
      "password-generator"
    ],
    "howItWorks": {
      "en": [
        {
          "name": "Enter input text",
          "text": "Type or paste any text or string to hash."
        },
        {
          "name": "Cryptographic calculation",
          "text": "The browser's hardware-accelerated Web Cryptography API computes message digests in parallel."
        },
        {
          "name": "Copy hash",
          "text": "One-click copy any hexadecimal hash output (SHA-256, SHA-512, etc.)."
        }
      ],
      "fr": [
        {
          "name": "Saisissez le texte",
          "text": "Tapez ou collez le texte ou la chaîne dont vous souhaitez calculer l'empreinte."
        },
        {
          "name": "Calcul cryptographique",
          "text": "L'API Web Crypto du navigateur calcule les condensats en parallèle avec accélération matérielle."
        },
        {
          "name": "Copiez le résultat",
          "text": "Copiez l'empreinte hexadécimale de votre choix (SHA-256, SHA-512, etc.) en un clic."
        }
      ]
    },
    "about": {
      "en": `Cryptographic hash functions produce fixed-length hexadecimal digests from arbitrary inputs. They are foundational for password storage, data integrity verification, and digital signatures. ${SITE_CONFIG.shortName} Hash Generator uses the Web Cryptography API (SubtleCrypto) to calculate hashes securely on your own hardware.`,
      "fr": `Les fonctions de hachage cryptographique créent une empreinte numérique unique et irréversible à partir de n'importe quel texte. ${SITE_CONFIG.shortName} utilise l'API Web Cryptography native pour garantir des calculs instantanés et privés.`
    },
    "faqs": {
      "en": [
        {
          "q": "Is SHA-256 still considered secure?",
          "a": "Yes. SHA-256 is part of the SHA-2 family and is universally recommended for signatures, blockchain verification, and data integrity."
        },
        {
          "q": "Can a hash be reversed to recover the original text?",
          "a": "No. Cryptographic hash functions are one-way mathematical operations; they cannot be decrypted."
        },
        {
          "q": "Is the hash generator free?",
          "a": "Yes, completely free with zero limits."
        }
      ],
      "fr": [
        {
          "q": "Le SHA-256 est-il toujours considéré comme sécurisé ?",
          "a": "Oui, le SHA-256 est le standard mondial recommandé pour l'intégrité des données et les signatures."
        },
        {
          "q": "Peut-on inverser un hash pour retrouver le texte initial ?",
          "a": "Non, le hachage est une opération mathématique unidirectionnelle et irréversible."
        },
        {
          "q": "L'outil est-il gratuit ?",
          "a": "Oui, 100% gratuit et sans transmission de données."
        }
      ]
    }
  },
];
