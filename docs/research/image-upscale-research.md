# Recherche d'Architecture & État de l'Art 2026 — Tool #61 `image-upscale`

## 1. Contexte & Spécifications Métier
L'outil **`image-upscale`** (Agrandir une Image) permet de multiplier la résolution spatiale d'une image matricielle par un facteur $2\times$ (+300% de pixels) ou $4\times$ (+1500% de pixels) tout en préservant le piqué des contours et en éliminant les artéfacts de pixellisation grâce à un rééchantillonnage de haute précision.

### Exigences Architecturales
1. **Contrat Universel Moteur** : Conforme à `ToolEngineContract<File, ImageUpscaleExecuteOptions, Blob>`.
2. **Exécution Dual-Layer Hybride** :
   - *Couche Primaire (Haute Fidélité)* : Endpoint Express 5 `POST /api/tools/image-upscale` alimenté par Sharp (libvips 0.34) avec noyau de convolution Lanczos3, normalisation de profil ICC en sRGB et masque de netteté non-flou adaptatif (*unsharp masking*).
   - *Couche de Résilience (Offline/Fallback)* : In-browser HTML5 Canvas 2D avec accélération matérielle (`ctx.imageSmoothingEnabled = true`, `ctx.imageSmoothingQuality = 'high'`) pour garantir un service ininterrompu même en cas de panne réseau ou de charge serveur.
3. **Plafond & Formats d'Entrée** :
   - Taille maximale : 50 Mo (`MAX_IMAGE_UPSCALE_BYTES`).
   - Formats acceptés : PNG, JPEG, WebP, AVIF, TIFF (`ACCEPTED_IMAGE_UPSCALE_MIMES`).
   - Plafonnement de sécurité de résolution : dimension maximale de 8000px (`maxDimension`) avec préservation stricte du ratio d'aspect pour éviter les explosions de mémoire VRAM/GPU.
4. **Gestion Mémoire & Erreurs** :
   - Révocation systématique des Object URLs (`URL.revokeObjectURL`) pour prévenir les fuites mémoire navigateur.
   - Assainissement strict d'infrastructure (zéro leak de Sharp, libvips, C++, buffers ou chemins Unix/Windows).

---

## 2. Mathématiques d'Agrandissement & Resampling

### 2.1 Facteurs d'Échelle & Gain Pixellique
- **Facteur $2\times$** :
  - Largeur cible : $W_{\text{target}} = W_{\text{orig}} \times 2$
  - Hauteur cible : $H_{\text{target}} = H_{\text{orig}} \times 2$
  - Nombre de pixels multiplié par $4$ (gain de $+300\%$).
- **Facteur $4\times$** :
  - Largeur cible : $W_{\text{target}} = W_{\text{orig}} \times 4$
  - Hauteur cible : $H_{\text{target}} = H_{\text{orig}} \times 4$
  - Nombre de pixels multiplié par $16$ (gain de $+1500\%$).

### 2.2 Plafonnement Proportionnel (Guardrail 8000px)
Pour une dimension maximale de sécurité $D_{\text{max}} = 8000\text{px}$ :
$$\text{Si } (W_{\text{target}} > D_{\text{max}} \lor H_{\text{target}} > D_{\text{max}}) \implies r = \min\left(\frac{D_{\text{max}}}{W_{\text{target}}}, \frac{D_{\text{max}}}{H_{\text{target}}}\right)$$
$$W_{\text{target}} = \text{round}(W_{\text{target}} \times r), \quad H_{\text{target}} = \text{round}(H_{\text{target}} \times r)$$

### 2.3 Resampling Lanczos3 & Unsharp Masking
Le noyau Lanczos3 utilise la fonction sinus cardinal fenêtrée sur 3 lobes :
$$L(x) = \begin{cases} \text{sinc}(x) \times \text{sinc}(x/3) & \text{si } -3 < x < 3 \\ 0 & \text{sinon} \end{cases}$$
L'accentuation des contours par masque flou (*unsharp mask*) applique une convolution passe-haut :
$$I_{\text{sharp}} = I + \alpha (I - G_\sigma \ast I)$$
Paramètres calibrés pour un piqué naturel sans bruit de halo :
- $\sigma = 0.8$ (rayon du flou gaussien de soustraction)
- $m_1 = 0.8$ (pente d'amplification des zones à fort contraste)
- $m_2 = 0.3$ (seuil de limitation de bruit dans les zones plates)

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
        Express 5 Server Primary                 Canvas 2D Fallback
      (/api/tools/image-upscale)             (In-browser Client-side)
      - Sharp libvips 0.34 Lanczos3          - imageSmoothingQuality 'high'
      - Unsharp mask (sigma 0.8)             - Aspect-ratio clamping
      - sRGB color profile                   - Direct Blob generation
                   │                                     │
                   └──────────────────┬──────────────────┘
                                      ▼
                        ToolResult<Blob> + Métadonnées
```

---

## 4. Assainissement des Erreurs & Télémétrie
Toute erreur interne ou réseau est interceptée et assainie par `cleanErrorMessage(err, isFr)` :
- Neutralisation des chemins absolus (`/tmp/...`, `/var/...`, `C:\...`).
- Suppression des mentions d'infrastructure (`sharp`, `libvips`, `segmentation`, `c++`, `buffer`).
- Retour bilingue clair :
  - FR : `"Impossible d'agrandir l'image. Veuillez vérifier le fichier et réessayer."`
  - EN : `"Unable to upscale image. Please check the file and try again."`
