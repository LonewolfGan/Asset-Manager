# État de l'Art 2026 : Encodage et Décodage Base64 In-Browser

## 1. Contexte & Spécifications Standards
Base64 est un schéma d'encodage binaire-vers-texte normalisé par la **RFC 4648** :
- **Alphabet Standard (RFC 4648 §4)** : Utilise `A-Z`, `a-z`, `0-9`, `+`, `/` avec remplissage pad `=`.
- **Alphabet URL & Filename Safe (RFC 4648 §5)** : Remplace `+` par `-` et `/` par `_`, avec omission fréquente du padding `=` pour intégration dans les jetons JWT, URL query parameters et slugs.
- **Data URIs (RFC 2397)** : Préfixe normalisé `data:[<mediatype>][;base64],<data>` pour l'embarquement direct de ressources (images, polices, fichiers multimédias).

## 2. Intégrité Typographique & UTF-8 Moderne
Les fonctions historiques `btoa()` et `atob()` opèrent exclusivement sur des chaînes binaires 8 bits (Latin-1). Tout caractère Unicode hors de la plage `0x00-0xFF` (emojis, alphabets non-latins, ponctuation spéciale) déclenche une exception `InvalidCharacterError`.
- **Approche moderne 2026** : Utilisation conjointe de l'API standard `TextEncoder` (encodage UTF-8 natif en `Uint8Array`) et `TextDecoder('utf-8', { fatal: true })` (reconstruction stricte avec détection d'erreurs d'encodage).
- Décodage résilient : normalisation préalable des chaînes (suppression des espaces/retours à la ligne `[\r\n\s]+`, conversion `-`/`_` vers `+`/`/`, rééquilibrage du padding modulo 4).

## 3. Plafonds Mémoire V8 & Stabilité du Navigateur
L'encodage Base64 entraîne une expansion mathématique de 33% du volume de données (4 octets de sortie pour 3 octets d'entrée).
- **Plafond Fichier (50 Mo)** : `MAX_BASE64_FILE_BYTES = 50 * 1024 * 1024`. Un fichier binaire de 50 Mo produit une chaîne Base64 d'environ 66,7 Mo, ce qui garantit la fluidité des contrôles DOM et prévient les crashs d'allocation de chaîne (`RangeError: Invalid string length`).
- **Plafond Texte (100M caractères)** : `MAX_BASE64_TEXT_CHARS = 100 * 1024 * 1024`. Empêche le verrouillage du thread principal lors de décodages massifs non maîtrisés.

## 4. Détection Binaire Haute Fidélité (Magic Bytes)
Détection instantanée in-browser sans dépendance externe via inspection des 32 premiers octets décodés :
- **PNG** : `89 50 4E 47` (`\x89PNG`)
- **JPEG** : `FF D8 FF`
- **GIF** : `47 49 46 38` (`GIF8`)
- **WebP** : `52 49 46 46` (`RIFF`) + `57 45 42 50` (`WEBP`)
- **PDF** : `25 50 44 46` (`%PDF`)
- **SVG** : En-têtes textuels `<svg` ou `<?xml`

## 5. Architecture & Confidentialité
- **100% In-Browser** : Aucun octet n'est envoyé sur le réseau.
- **Contrat Universel** : Implémentation de `ToolEngineContract<Base64EngineInput, Base64ExecuteOptions, Base64ResultData>`.
- **Contrôle d'Exécution** : Support de `AbortSignal` et notification fine de progression `onProgress`.
