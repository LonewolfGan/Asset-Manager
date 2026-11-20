# Recherche d'État de l'Art : Conversion PPTX vers Images Haute Fidélité (2026)

## 1. Contexte & Problématique
La conversion de présentations PowerPoint (`.pptx` et `.ppt`) en diapositives images individuelles (PNG / JPEG) regroupées dans une archive ZIP est un cas d'usage critique pour les créateurs de contenu, formateurs et professionnels souhaitant partager des diapositives sur le web, des réseaux sociaux ou les intégrer dans des rapports sans dépendre d'une visionneuse Office.

Auparavant dans EverydayTools, l'outil s'appuyait sur l'endpoint `/tools/pptx-to-images` dans `office-to-pdf.ts` qui utilisait un script intermédiaire Ghostscript rigide sans gestion de DPI ou de formats alternatifs (PNG vs JPEG), sans isolation `ProcessPool` ni moteur frontend normalisé `ToolEngineContract`.

## 2. Architecture du Pipeline Hybride Vectoriel -> Raster
Le rendu fidèle de présentations PowerPoint nécessite deux étapes complémentaires :
1. **Étape 1 : Synthèse vectorielle intermédiaire via LibreOffice Impress**
   - Utilisation de LibreOffice headless avec le filtre dédié `impress_pdf_Export`.
   - Préservation intégrale des formes DrawingML, typographies, styles de diapositives de base et ratios d'aspect (16:9 widescreen, 4:3 standard).
   - Exécution isolée sous profil utilisateur temporaire `-env:UserInstallation=file://{isolated_profile}` pour prévenir les collisions de verrou (`0xc10`).
2. **Étape 2 : Rasterisation multi-pages haute résolution via PyMuPDF (`pymupdf`)**
   - Rendu de chaque page du PDF intermédiaire en Pixmap haute fidélité avec lissage sous-pixel et anticrénelage.
   - Support des formats cibles :
     - **PNG** : compression sans perte, netteté vectorielle maximale pour schémas et typographie.
     - **JPEG** : compression compacte avec facteur qualité 90 pour présentations riches en photographies.
   - Résolution paramétrable :
     - **150 DPI** (standard, ratio idéal qualité/poids).
     - **300 DPI** (haute définition pour impression et écrans Retina 4K).
3. **Étape 3 : Assemblage en archive ZIP ordonnée**
   - Nommage déterministe avec padding numérique : `slide_01.png`, `slide_02.png`, etc.
   - Compression ZIP niveau 6 avec horodatage standard.

## 3. Spécifications Techniques & Sécurité
- **Taille maximale autorisée** : 50 Mo (rejet HTTP 413 si dépassée).
- **Validation binaire** : Vérification des magic bytes ZIP (`PK\x03\x04` pour `.pptx`) ou OLE (`\xd0\xcf\x11\xe0` pour `.ppt`).
- **Isolation d'exécution** : Processus éphémère sous `ProcessPool`, nettoyage automatique sous 15 minutes, purge totale des variables de proxy réseau (anti-SSRF).
- **En-têtes HTTP de réponse** :
  - `Content-Type: application/zip`
  - `Content-Disposition: attachment; filename="presentation_slides.zip"; filename*=UTF-8''...` (RFC 5987)
  - `X-Slide-Count: {count}`
  - `X-Original-Size: {bytes}`
  - `X-Converted-Size: {bytes}`
  - `X-Conversion-Engine: vector-presentation-images-engine`
- **Zéro fuite d'infrastructure** : Masquage total des chemins et noms binaires (`libreoffice`, `soffice`, `impress`, `python`, `processpool`, `pymupdf`, `docker`, `oracle`) dans les retours d'erreur 500 et les interfaces clients.
