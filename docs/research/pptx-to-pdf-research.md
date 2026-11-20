# Recherche d'État de l'Art : Conversion PPTX vers PDF Haute Fidélité (2026)

## 1. Contexte & Problématique
La conversion de présentations Microsoft PowerPoint (`.pptx` et `.ppt`) vers le format PDF standardisé (`.pdf`) est essentielle pour figer la mise en page, distribuer des diapositives sans risque de substitution de police, et permettre l'impression vectorielle haute résolution.

Historiquement dans le projet, `pptx-to-pdf` était routé vers `/tools/pptx-to-pdf` avec un fallback dégradé extrayant du texte brut via regex XML et l'injectant dans PDFKit sans mise en page ni styles. De plus, les appels à LibreOffice sans isolation de profil utilisateur (`-env:UserInstallation`) risquaient des collisions de verrou (`0xc10 Write Code 16`) ou des blocages sous forte concurrence.

## 2. Anatomie d'une Présentation OpenXML PPTX
Un fichier `.pptx` est un conteneur zip (OPC - Open Packaging Conventions) conforme à la norme ISO/IEC 29500 :
1. `[Content_Types].xml` : Définit les types MIME des parties internes (e.g. `application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml`, `application/vnd.openxmlformats-officedocument.presentationml.slide+xml`).
2. `ppt/presentation.xml` : Liste les identifiants de diapositives (`<p:sldIdLst>`) et les dimensions (`<p:sldSz cx="12192000" cy="6858000"/>` pour le 16:9 widescreen).
3. `ppt/slides/slide{N}.xml` : Contient l'arbre de formes, textes, tableaux et liaisons graphiques de chaque diapositive.
4. `ppt/media/` : Contient les images matricielles et vectorielles intégrées.

## 3. Moteur de Rendu Vectoriel : LibreOffice Impress
LibreOffice Impress dispose du moteur le plus fidèle pour interpréter les présentations PowerPoint :
- Filtre d'exportation dédié : `impress_pdf_Export`.
- Rendu vectoriel natif des formes géométriques (`DrawingML`), des polices TrueType/OpenType et des graphiques.
- Respect strict du ratio des diapositives (16:9, 16:10, 4:3, A4 portrait/paysage).
- Exécution isolée :
  ```bash
  libreoffice --headless --nodefault --nofirststartwizard --nolockcheck \
    -env:UserInstallation=file://{isolated_profile_dir} \
    --convert-to pdf:impress_pdf_Export \
    --outdir {outdir} {input_file}
  ```

## 4. Comptage Diapositives & Métadonnées
Avant ou après conversion, le script Python inspecte le conteneur ZIP pour extraire rapidement le nombre total de diapositives (`len(slide_xml_entries)`), permettant d'injecter l'en-tête télémétrique `X-Slide-Count: {count}` sans surcoût.

## 5. Spécifications Techniques & Sécurité
- **Taille maximale autorisée** : 50 Mo (rejet immédiat HTTP 413 si dépassée).
- **Validation binaire** : Vérification de la signature ZIP (`PK\x03\x04` pour `.pptx`) ou OLE (`\xd0\xcf\x11\xe0` pour les anciens `.ppt`), et validation de l'extension/MIME.
- **Isolation d'exécution** : Processus éphémère sous `ProcessPool`, nettoyage automatique de `/tmp/everydaytools/<uuid>` sous 15 minutes, variables de proxy réseau purgées pour éviter tout SSRF.
- **En-têtes HTTP de réponse** :
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="presentation.pdf"; filename*=UTF-8''...` (RFC 5987)
  - `X-Original-Size: {bytes}`
  - `X-Converted-Size: {bytes}`
  - `X-Conversion-Engine: impress-vector-pdf-engine`
  - `X-Slide-Count: {count}`
- **Zéro fuite d'infrastructure** : Masquage total des chemins et noms binaires (`libreoffice`, `soffice`, `python`, `processpool`) dans les retours 500 et les interfaces clients.
