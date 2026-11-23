# Recherche d'Architecture : Purificateur de Texte IA & Stéganographie (2026)

## 1. Contexte & Enjeux de Confidentialité Textuelle

À l'ère des modèles de langage de grande taille (LLMs), les textes générés par IA contiennent fréquemment des signatures spécifiques :
1. **Marqueurs Stéganographiques Invisibles (Watermarking)** : Insertion de glyphes Unicode de largeur nulle (*zero-width spaces*, *zero-width non-joiners*, *word joiners*, marques d'orientation bidirectionnelle) encodant des bits d'identification ou des empreintes d'origine du générateur ou du prompt.
2. **Surreprésentation des Tirets Cadratins (Em-Dashes `—` / En-Dashes `–`)** : Les LLMs recourent de manière disproportionnée aux tirets cadratins pour structurer des incises, rompant le rythme de lecture naturel et créant une signature stylistique immédiate.
3. **Clichés Rhétoriques & Tics de Langage LLM** : Vocabulaire récurrent et formules ampoulées ("delve into", "tapestry of", "testament to", "crucial", "beacon of", "in conclusion", "furthermore" en anglais ; "en conclusion", "il est important de noter", "force est de constater", "de surcroît" en français).
4. **Symboles Décoratifs & Puces Stylisées** : Étoiles, puces emoji, guillemets courbes asymétriques injectés par les systèmes de formatage Markdown des assistants.
5. **Espaces et Retours Ligne Inconsistants** : Espaces doubles, sauts de lignes triples consécutifs.

## 2. Inventaire des Caractères Invisibles & Normalisation Unicode

| CodePoint | Nom Unicode | Rôle / Utilisation en Stéganographie | Traitement |
|---|---|---|---|
| `U+200B` | Zero Width Space (ZWSP) | Espace invisible utilisé pour séparer des tokens sans impact visuel | Suppression |
| `U+200C` | Zero Width Non-Joiner (ZWNJ) | Empêche la ligature de glyphes, souvent injecté en alternance de bits | Suppression |
| `U+200D` | Zero Width Joiner (ZWJ) | Force la ligature ou la fusion d'emojis | Suppression |
| `U+2060` | Word Joiner | Empêche le retour à la ligne sans afficher d'espace | Suppression |
| `U+FEFF` | Zero Width No-Break Space (BOM) | Marque d'ordre des octets souvent résiduelle dans les transferts UTF-8 | Suppression |
| `U+00AD` | Soft Hyphen | Césure conditionnelle invisible sauf en fin de ligne | Suppression |
| `U+200E` | Left-to-Right Mark (LRM) | Marqueur de directionnalité bidirectionnelle | Suppression |
| `U+200F` | Right-to-Left Mark (RLM) | Marqueur de directionnalité bidirectionnelle | Suppression |
| `U+202A`..`U+202E` | Directional Formatting Embeds | Contrôle d'imbrication d'écriture bidi | Suppression |
| `U+180E` | Mongolian Vowel Separator | Historiquement utilisé comme caractère invisible | Suppression |

## 3. Stratégie d'Exécution Hybride In-Browser / Backend

- **Frontière In-Browser (100% Client-Side - Voie Royale)** :
  - La manipulation de texte pur (Regex Unicode, remplacement de chaînes, comptage typographique) s'exécute en < 5 ms directement dans le navigateur.
  - **Avantages majeurs** : Confidentialité absolue (aucun texte confidentiel ou prompt n'est transmis sur le réseau), fonctionnement 100% hors-ligne (Offline-First), charge nulle pour le serveur.
  - Export instantané via le SSOT `@/lib/download` (`downloadText`).
- **Frontière Serveur Dédié (Express 5 `POST /text/scrub`)** :
  - La route `POST /text/scrub` de l'API Server (`apps/api-server/src/routes/text.ts`) permet un traitement centralisé avec le dictionnaire étendu de clichés `REPLACEMENT_MAP` et une limite stricte de 100 000 caractères.
  - Le moteur client `aiTextScrubberEngine` privilégie le traitement client local, mais conserve la capacité d'interroger le serveur ou de basculer en cas de volumétrie spécifique ou d'options avancées.

## 4. Assainissement Strict des Erreurs

- Zéro fuite de chemins système (`/home/`, `/tmp/`, `node_modules`).
- Zéro fuite de traces de pile internes V8 ou Express.
- Messages d'erreur humains et bilingues (FR/EN) :
  - FR : "Texte source manquant", "Fichier trop volumineux (max 5 Mo)", "Échec du nettoyage du texte".
  - EN : "Source text is missing", "File too large (max 5MB)", "Failed to scrub text".
