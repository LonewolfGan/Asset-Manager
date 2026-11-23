# Recherche d'État de l'Art : Compilation Haute Fidélité Image vers PDF (2026)

## 1. Contexte & Problématique
La conversion d'une ou plusieurs images (JPG, PNG, WebP, AVIF, HEIC, TIFF, BMP, SVG) en un document PDF unique constitue l'un des outils phares des suites bureautiques modernes.
Sur le web en 2026, deux écueils majeurs prévalent :
1. **L'envoi systématique sur serveur distant** de gigaoctets de photos personnelles ou documents scannés, provoquant lenteur réseau et risques pour la confidentialité.
2. **La déformation ou pixelisation d'images** due à des conversions arbitraires ignorant les ratios d'aspect, les profils colorimétriques (sRGB/Display P3) et les dimensions ISO (A4).

EverydayTools adopte une architecture hybride :
- **Client-First (In-Browser)** : Compilation ultra-rapide par `pdf-lib` directement dans le navigateur pour les formats nativement intégrables (JPEG, PNG). Zéro latence réseau, zéro octet téléversé.
- **Normalisation Hybride (Canvas / Sharp Server)** : Décodage in-browser via Canvas/OffscreenCanvas pour WebP/BMP/GIF, et bascule transparente vers `/convert/image` (Sharp libvips 0.34 Lanczos3) ou `/convert/heic` pour HEIC/TIFF.

## 2. Spécification Géométrique & Mise en Page
L'utilisateur dispose de contrôles de géométrie fins :
- **Taille de Page (`pageSize`)** :
  - `fit` : Chaque page adopte exactement les dimensions de l'image (1:1, zéro espace blanc).
  - `a4` : Dimensions standard ISO 216 ($595.28 \times 841.89\text{ pt}$).
- **Orientation (`orientation`)** :
  - `auto` : Si $\text{width} > \text{height}$, la page passe en paysage ($841.89 \times 595.28\text{ pt}$), sinon portrait ($595.28 \times 841.89\text{ pt}$).
  - `portrait` : Forcé en portrait.
  - `landscape` : Forcé en paysage.
- **Marges (`margin`)** :
  - `none` : $0\text{ pt}$.
  - `small` : $20\text{ pt}$.
  - `normal` : $40\text{ pt}$.

## 3. Matrice de Compatibilité & Décodage
| Format Source | Stratégie de Décodage | Intégration PDF |
|---|---|---|
| JPEG / JPG | Direct ArrayBuffer (`embedJpg`) | In-Browser (0ms API) |
| PNG | Direct ArrayBuffer (`embedPng`) | In-Browser (0ms API) |
| WebP / BMP / GIF | Canvas2D -> JPEG/PNG ArrayBuffer | In-Browser / Fallback Sharp |
| HEIC / HEIF | Backend Sharp/libheif `/convert/heic` | Normalisé JPEG |
| TIFF / SVG | Backend Sharp `/convert/image` | Normalisé PNG/JPEG |

## 4. Sécurité, Performance & Plafonds
- Plafond de sécurité cumulé : **100 Mo** (rejet immédiat au drop).
- Nettoyage mémoire immédiat (`URL.revokeObjectURL`, libération des tampons binaires).
- Zéro fuite d'infrastructure dans les messages d'erreur présentés à l'utilisateur.
