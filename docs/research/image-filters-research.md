# Recherche d'Architecture & État de l'Art 2026 — Tool #60 `image-filters`

## 1. Contexte & Spécifications Métier
L'outil **`image-filters`** (Filtres & Effets de Couleur) permet le color grading photographique haute fidélité en temps réel avec 27 presets esthétiques légendaires (argentiques Kodak/Fuji, instantanés Polaroid, cinéma sombre, heures dorée/bleue, et noir & blanc intense) ainsi qu'une console d'ajustements fins à 8 canaux.

### Exigences Architecturales
1. **Contrat Universel Moteur** : Conforme à `ToolEngineContract<File, ImageFiltersExecuteOptions, Blob>`.
2. **Exécution Dual-Layer Hybride** :
   - *Couche Primaire* : In-browser Canvas 2D matériel avec `ctx.filter` à résolution native 1:1, lissage haute fidélité (`imageSmoothingQuality = 'high'`), et encodage direct en Blob.
   - *Couche de Repli* : Endpoint Express 5 `POST /api/tools/image-filter` (Sharp libvips 0.34) avec conversion sRGB et encodage Pareto.
3. **Plafond & Formats d'Entrée** :
   - Taille maximale : 50 Mo (`MAX_IMAGE_FILTERS_BYTES`).
   - Formats acceptés : PNG, JPEG, WebP, AVIF, TIFF, GIF.
4. **Sortie Multi-Formats** :
   - PNG (`image/png`), JPEG (`image/jpeg`, 95% qualité), WebP (`image/webp`).
5. **Gestion Mémoire & Erreurs** :
   - Nettoyage systématique des Object URLs (`URL.revokeObjectURL`).
   - Assainissement strict d'infrastructure (zéro leak de Sharp, libvips, C++, buffers ou chemins Unix/Windows).

---

## 2. Colorimétrie & Mathématiques des Canaux

### 2.1 Les 8 Canaux d'Ajustement
- **Luminosité (`brightness`)** : Échelle $0\% - 200\%$, neutre à $100\%$. Multiplicateur d'intensité lumineuse.
- **Contraste (`contrast`)** : Échelle $0\% - 200\%$, neutre à $100\%$. Écart d'amplitude par rapport au gris moyen $128$.
- **Saturation (`saturation`)** : Échelle $0\% - 200\%$, neutre à $100\%$. Intensité chromatique du signal RVB.
- **Sépia (`sepia`)** : Échelle $0\% - 100\%$, neutre à $0\%$. Matrice de rééchantillonnage ambré.
- **Niveaux de Gris (`grayscale`)** : Échelle $0\% - 100\%$, neutre à $0\%$. Pondération ITU-R BT.601 ($0.299R + 0.587G + 0.114B$).
- **Inversion (`invert`)** : Échelle $0\% - 100\%$, neutre à $0\%$. Complémentaire négatif des couleurs.
- **Rotation de Teinte (`hueRotate`)** : Échelle $0^\circ - 360^\circ$, neutre à $0^\circ$. Rotation circulaire de l'espace HSL.
- **Flou Optique (`blur`)** : Échelle $0 - 20\text{px}$, neutre à $0\text{px}$. Noyau de convolution gaussien.

### 2.2 Interpolation d'Intensité de Preset
Pour une intensité $I \in [0, 100]$, le coefficient normalisé est $t = \frac{I}{100}$.
Chaque paramètre $P$ du preset est interpolé linéairement par rapport à sa valeur neutre par défaut $P_{\text{base}}$ :
$$P(t) = \text{round}\left(P_{\text{base}} + (P_{\text{preset}} - P_{\text{base}}) \times t\right)$$
Pour le flou (`blur`), une précision décimale à 1 chiffre après la virgule est conservée.

---

## 3. Matrice de Rendu & Chaîne d'Exécution

```
                   Fichier Image (PNG, JPEG, WebP, AVIF, TIFF)
                                      │
                                      ▼
                        Validation (Taille <= 50Mo, MIME)
                                      │
                   ┌──────────────────┴──────────────────┐
                   ▼                                     ▼
        Canvas 2D In-Browser                   Express 5 Server Fallback
   (Offscreen Canvas 1:1 natif)               (/api/tools/image-filter)
   (ctx.filter = buildCssFilter)               (Sharp libvips 0.34)
   (canvas.toBlob à 95% qualité)              (modulate, recomb, negate)
                   │                                     │
                   └──────────────────┬──────────────────┘
                                      ▼
                          ToolResult<Blob> + Métadonnées
```

---

## 4. Assainissement des Erreurs & Télémétrie
Toute erreur interne ou réseau passe par `cleanErrorMessage(err, isFr)` :
- Remplacement des chemins absolus (`/tmp/...`, `/var/...`, `C:\...`) par un message générique.
- Suppression des mentions techniques (`sharp`, `libvips`, `segmentation`, `c++`, `buffer`).
- Retour bilingue clair :
  - FR : `"Impossible d'appliquer les filtres à l'image. Veuillez vérifier le format du fichier."`
  - EN : `"Unable to apply filters to the image. Please verify file format."`
