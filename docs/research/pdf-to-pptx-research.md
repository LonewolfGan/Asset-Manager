# État de l'Art : Conversion PDF vers PowerPoint Éditable (.pptx) (2026)

## 1. Contexte & Problématique Technique

La conversion d'un document PDF en présentation PowerPoint (.pptx) présente deux écueils majeurs dans les outils en ligne conventionnels :
1. **L'approche 100% image (Raster Dump)** : Chaque page est simplement convertie en image PNG/JPEG et collée sur une diapositive vierge. Le document résultant est totalement inexploitable pour l'édition (impossible de modifier un texte, corriger une faute ou copier une phrase).
2. **L'approche superposition naïve (Effet Fantôme / Ghosting)** : Les outils superposent des boîtes de texte vectorielles directement sur l'image de fond qui contient déjà les lettres imprimées. En cas de léger décalage optique, le texte apparaît flou, doublé et dégradé.

## 2. Architecture du Moteur Haute Fidélité (Anti-Ghosting PyMuPDF + python-pptx)

Notre pipeline 2026 résout ce défi via un découplage sémantique en 4 étapes :
1. **Extraction de la typographie structurée** :
   - PyMuPDF (`page.get_text("dict")`) extrait chaque bloc de texte avec son `bbox`, ses lignes et ses `spans` (taille de police en points, graisse/italique via flags binaires, couleur RGB extraite de l'entier 24-bit).
2. **Rédaction sémantique de la plaque de fond (Zero Ghosting)** :
   - Application d'annotations de rédaction (`page.add_redact_annot`) sur l'ensemble des rectangles de texte.
   - Exécution de `page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)` : le texte source est totalement effacé de la page PDF sans altérer les illustrations vectorielles, formes et photographies.
3. **Rastérisation de la plaque de fond épurée** :
   - Rastérisation de la page sans texte à 150 DPI (équilibre optimal netteté/poids).
   - Insertion de l'image de fond dans la diapositive PowerPoint aux dimensions exactes (`slide.shapes.add_picture`).
4. **Reconstruction OpenXML vectorielle 100% éditable** :
   - Insertion de `slide.shapes.add_textbox` aux coordonnées exactes (`bx0, by0, bw, bh`).
   - Injection des paragraphes avec préservation des styles (police, taille, gras, italique, couleur RGB).
   - Résultat : une diapositive PowerPoint d'une clarté absolue, où l'utilisateur peut librement éditer tout le texte.

## 3. Spécifications & Limites de Sécurité

- **Dimensions de diapositive dynamiques** : Respect natif du ratio PDF source (16:9 widescreen 720x405pt, 4:3 standard 720x540pt, ou format personnalisé).
- **Plafond de taille strict** : 50 Mo par fichier, vérification de signature magique `%PDF-`.
- **Isolation du runtime** : Exécution dans le pool `ProcessPool` sous `/tmp/everydaytools/<uuid>` avec nettoyage automatique en 15 minutes.
- **En-têtes RFC 5987** : `Content-Disposition: attachment; filename*=UTF-8''...` avec télémétrie (`X-Slide-Count`, `X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-pptx-engine`).
