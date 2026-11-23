# Recherche d'Architecture : Sommes de Contrôle & Empreintes Cryptographiques (2026)

## 1. Contexte & Enjeux d'Intégrité des Fichiers

La vérification d'intégrité logicielle et documentaire repose sur le calcul de fonctions de hachage à sens unique (*one-way cryptographic hash functions*).
En 2026, la matrice des algorithmes indispensables comprend :
1. **SHA-256 (Secure Hash Algorithm 2, 256 bits)** : Standard mondial de fait pour la distribution de paquets, binaires, signatures de conteneurs OCI, et signatures numériques.
2. **SHA-512 (SHA-2, 512 bits)** : Haute résistance aux attaques par pré-image et extension de longueur, très prisé sur architectures 64-bit (distributions Linux, noyaux, firmwares).
3. **SHA-384 (SHA-2, 384 bits)** : Troncation certifiée FIPS de SHA-512, standard dans les suites cryptographiques CNSA (Commercial National Security Algorithm).
4. **SHA-1 (160 bits)** : Algorithme patrimonial déprécié pour la sécurité contre les collisions, mais indispensable pour l'interopérabilité avec les dépôts Git historiques et archives logicielles.
5. **MD5 (128 bits)** : Largement déprécié cryptographiquement mais encore omniprésent dans les dépôts de miroirs (Debian, Apache, CDN) pour la détection rapide de corruptions de téléchargement.

## 2. Performances Matérielles In-Browser & Web Crypto API

- **Accélération Matérielle via `crypto.subtle.digest`** :
  - Les navigateurs modernes délèguent `crypto.subtle.digest` à des primitives natives C/C++ accélérées par instructions processeur dédiées (Intel SHA Extensions / ARMv8 Crypto Extensions).
  - Débit mesuré : > 400 Mo/s pour SHA-256 sur processeurs modernes, garantissant un calcul en < 50 ms pour des fichiers de plusieurs dizaines de mégaoctets.
- **Prise en Charge de MD5** :
  - La norme W3C Web Cryptography API exclut délibérément MD5 pour des motifs de sécurité.
  - Implémentation pure JavaScript optimisée (`md5Bytes` via `apps/everydaytools/src/lib/hash-md5-pure.ts`) pour les fichiers jusqu'à 100 Mo, avec protection mémoire au-delà.
- **Gestion Mémoire & Seuil Anti-Crash du Tab** :
  - Le chargement direct via `file.arrayBuffer()` consomme 2x la taille du fichier en mémoire vive dans le moteur V8.
  - Plafond maximal fixé à `MAX_CHECKSUM_FILE_BYTES = 500 * 1024 * 1024` (500 Mo) pour préserver la stabilité du thread JavaScript du navigateur et éviter les allocations catastrophiques `Out Of Memory` (OOM).

## 3. Matrice de Formats & Exports de Vérification

- **Fichiers UNIX Standard** :
  - Format `.sha256` : `<hash_hex_lowercase>  <filename>\n` (compatible `sha256sum -c`).
  - Format `.md5` : `<hash_hex_lowercase>  <filename>\n` (compatible `md5sum -c`).
- **Rapport d'Intégrité Complet (`.checksums.txt`)** :
  - En-tête avec métadonnées du fichier (nom, taille exacte en octets et format lisible, horodatage UTC ISO 8601).
  - Tableau exhaustif des 5 empreintes cryptographiques normalisées en minuscules.

## 4. Assainissement Strict des Erreurs

- Zéro fuite de chemins système (`/home/`, `/tmp/`, `node_modules`).
- Neutralisation des erreurs de mémoire V8 (`ArrayBuffer allocation failed` ➔ "Le fichier est trop volumineux pour être alloué en mémoire.").
- Messages bilingues (FR/EN) clairs et prévisibles.
