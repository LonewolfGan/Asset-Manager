# Recherche d'État de l'Art : Moteur PDF to ODT (2026)

**Outil :** `pdf-to-odt` (#40)  
**Sprint :** Sprint 7  
**Date :** Novembre 2026  
**Auteur :** Antigravity Engineering  

---

## 1. Contexte & Défi Technique Fondamental

La conversion d'un fichier PDF (Portable Document Format, ISO 32000) vers le format OpenDocument Text (.odt, ISO/IEC 26300) représente une rétro-ingénierie complexe :
- **PDF** est un langage de description de page statique basé sur des coordonnées absolues ($x, y$), des glyphes vectoriels, des blocs de texte fractionnés et des flux d'images indépendants.
- **ODT** est un format sémantique structuré à flux continu (XML compressé dans un conteneur ZIP) composé de styles de paragraphes, de titres hiérarchiques, de tableaux natifs, de métadonnées et de listes.

La conversion nécessite donc de déduire la topologie sémantique à partir d'un agencement géométrique fixe.

---

## 2. Benchmark des Moteurs de Conversion PDF -> ODT

| Moteur | Fidélité Typographique | Reconstitution Paragraphes / Tables | Environnement / Dépendances | Résilience & Isolation |
| :--- | :--- | :--- | :--- | :--- |
| **LibreOffice Writer PDF Import (`writer_pdf_import`)** | **Excellente** (95-98%) | **Avancée** : fusion des lignes en paragraphes, détection de colonnes | LibreOffice 24.2+ Headless / ProcessPool | **Optimale** via profils éphémères isolés |
| **LibreOffice Draw (Défaut)** | Faible (texte éclaté en boîtes vectorielles) | Inexistante : chaque ligne est un objet de dessin | LibreOffice Headless standard | Non adapté aux documents texte bureautiques |
| **Pandoc + Poppler/pdftotext** | Moyenne | Basique (perte des polices, images et tableaux) | Pandoc CLI + Poppler | Ne supporte pas l'ODT riche |
| **Bibliothèques JS / In-Browser (PDF.js)** | Médiocre | Extraction brute sans structure ODF | Client web WASM | Manque d'exhaustivité sur le packaging XML ODF |

---

## 3. Révélation Empirique : Le Filtre `writer_pdf_import`

Lorsqu'on exécute la commande standard LibreOffice :
```bash
soffice --headless --convert-to odt input.pdf
```
LibreOffice traite le PDF comme un document vectoriel graphique et échoue à produire un document ODT de texte bureautique.

Pour forcer LibreOffice à activer son moteur d'analyse sémantique et importer le document dans **LibreOffice Writer**, l'argument `--infilter="writer_pdf_import"` est impératif :
```bash
soffice --headless --infilter="writer_pdf_import" --convert-to odt --outdir /tmp/work input.pdf
```
Ce filtre :
1. Analyse les blocs de texte contigus pour reformer des paragraphes continus.
2. Détecte la taille et le style des polices (Gras, Italique, Tailles de corps).
3. Conserve les images matricielles et vectorielles ancrées au paragraphe ou à la page.
4. Génère un conteneur ODF valide avec `mimetype` (`application/vnd.oasis.opendocument.text`), `content.xml`, `styles.xml` et `meta.xml`.

---

## 4. Architecture de Production & Sécurité

1. **Isolation ProcessPool & Profil Éphémère** :
   - Chaque requête tourne sous `ProcessPool` avec timeout de 120s.
   - Profil utilisateur éphémère (`-env:UserInstallation=file:///tmp/lo-profile-<uuid>`) avec macros désactivées, Java désactivé, et variables de proxy réseau neutralisées (protection anti-SSRF).
2. **Plafond de Taille & Types MIME** :
   - Plafond strict : **50 Mo** (au-delà, retour HTTP 413 `FILE_TOO_LARGE`).
   - Types acceptés : `application/pdf`, `.pdf`, avec vérification de signature binaire `%PDF-`.
3. **Conformité HTTP & Télémétrie** :
   - En-tête `Content-Type: application/vnd.oasis.opendocument.text`.
   - En-tête RFC 5987 / RFC 6266 `Content-Disposition` avec nom de fichier assaini.
   - En-têtes télémétriques : `X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: libreoffice-writer-import`.
