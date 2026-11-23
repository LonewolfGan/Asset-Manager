# Recherche d'État de l'Art : Compression d'Images Haute Fidélité (2026)

## 1. Contexte & Problématique
La compression d'images numériques sur le web contemporain exige un arbitrage rigoureux entre **réduction volumétrique** et **intégrité perceptive** (Core Web Vitals LCP, préservation du contraste et absence d'artefacts de bloc).
Dans EverydayTools Hub, la compression s'opère selon une approche multiformat intelligente :
- **JPEG** : Traitement via MozJPEG avec quantification par treillis (Trellis quantization), encodage progressif et sous-échantillonnage chromatique optimisé.
- **PNG** : Arbitrage à deux étages : compression sans perte Deflate niveau 9 (effort 7) couplée à une quantification de palette (PNG8, 256 couleurs avec dithering Floyd-Steinberg) activée lorsque le gain dépasse le seuil de tolérance visuelle.
- **WebP** : Compression via libwebp avec effort 4-6, compression sélective des blocs haute fréquence et conservation de la couche alpha.
- **AVIF** : Encodage AV1 intra-frame (libaom/rav1e) avec espace colorimétrique sRGB normalisé et élimination des métadonnées superflues.

## 2. Préréglages Pareto (Presets Architecturaux)
Trois niveaux calibrés empiriquement couvrent 99% des cas d'usage :
1. **Légère (`light`)** : Qualité 88%, gain moyen ~30%. Préserve la totalité des textures subtiles et micro-détails (usage archivage / photographie).
2. **Équilibrée (`balanced`)** : Qualité 75%, gain moyen ~60%. Optimisation idéale pour le partage par e-mail, messageries et publication web rapide.
3. **Maximale (`strong`)** : Qualité 55%, gain moyen ~80%. Compression agressive pour plateformes à bande passante contrainte ou stockage minimal.

## 3. Architecture d'Exécution & Télémétrie
- **Serveur Dédié** : Endpoint Express 5 `POST /api/tools/image-compress` propulsé par Sharp libvips 0.34.
- **Télémétrie Symétrique** :
  - `X-Original-Size` : Taille brute en octets avant compression.
  - `X-Compressed-Size` : Taille résultante en octets.
  - `X-Compression-Gain` : Pourcentage effectif de réduction calculé.
- **Contrat Client** : `ToolEngineContract<File, ImageCompressExecuteEngineOptions, Blob>` assurant le découplage UI/moteur, l'annulation `AbortSignal` et la progression fine.

## 4. Sécurité & Plafonds
- Plafond strict : **50 Mo** par fichier.
- Désinfection intégrale des messages d'erreur : aucune fuite de chemins système ou de bibliothèques C++ (`sharp`, `libvips`).
