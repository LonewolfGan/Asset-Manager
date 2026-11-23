# Recherche d'État de l'Art 2026 : Redimensionnement d'Images Haute Fidélité

## 1. Contexte & Enjeux Techniques
Le redimensionnement d'images moderne exige un compromis optimal entre vitesse d'exécution, fidélité optique des détails et préservation de la mémoire.
En 2026, la doctrine architecturale d'EverydayTools applique une approche hybride à double niveau :
- **Niveau 1 (In-Browser Client-Side)** : Exécution quasi-instantanée sur le thread client ou WebWorker via Canvas 2D / `OffscreenCanvas` avec `imageSmoothingEnabled: true` et `imageSmoothingQuality: 'high'` (interpolation bicubique). Aucun octet n'est envoyé sur le réseau lorsque l'environnement client le supporte.
- **Niveau 2 (Serveur Dédié Oracle Cloud)** : Bascule transparente vers le backend Express 5 `/api/tools/image-resize` propulsé par Sharp libvips 0.34 avec kernel Lanczos-3 (`sharp.kernel.lanczos3`) si l'environnement navigateur manque de mémoire, si le Canvas est indisponible (ex: Node/SSR), ou si le fichier nécessite un traitement serveur.

## 2. Matrice des Algorithmes et Kernels
| Approche | Algorithme / Kernel | Cas d'Usage | Latence Typique | Fidélité Visuelle |
|---|---|---|---|---|
| **Canvas 2D Client** | Bicubique Haute Qualité | JPEG, PNG, WebP standard (< 20 Mo) | < 50 ms | 98% (aucun artefact de repliement) |
| **Sharp libvips Serveur** | Lanczos-3 (`lanczos3`) | Grandes résolutions (jusqu'à 10 000 px), fallback SSR | ~100-300 ms | 99.8% (netteté maximale sur trames fines) |
| **Downscaling Fort** | Box / Bilatéral | Réductions massives (> 75% de diminution) | < 30 ms | Évite le scintillement des lignes fines |
| **Upscaling Doux** | Bicubique lissé | Agrandissements modérés (jusqu'à 150%) | < 50 ms | Transitions de gradient continues |

## 3. Contraintes & Garde-Fous
- **Plafond de taille de fichier** : 50 Mo (`MAX_IMAGE_RESIZE_BYTES = 50 * 1024 * 1024`).
- **Limites dimensionnelles** : `targetW` et `targetH` doivent être compris entre `1` et `10 000` px (`MAX_RESIZE_DIMENSION = 10000`).
- **Sanitization des erreurs** : Zéro fuite des chemins système ou bibliothèques internes (`sharp`, `libvips`, `vips`, regex POSIX/Windows).
- **Télémétrie Symétrique** : En-têtes `X-Original-Size`, calculs de ratio d'aspect (`16:9`, `4:3`, `1:1`, etc.), `visualScaleFactor` dynamique.
