# Recherche & Benchmark Empirique : Moteur EPUB to Word (2026)

## 1. Contexte & Limites des Moteurs Directs

### Constat Empirique sur LibreOffice Headless
L'exécution directe de LibreOffice sur un fichier EPUB échoue :
```bash
soffice --headless --convert-to docx test.epub --outdir /tmp
# Sortie : Error: source file could not be loaded
```
LibreOffice ne dispose pas d'un filtre d'importation direct pour le conteneur binaire EPUB.

### Solution Retenue : Extraction Sémantique du Spine EPUB + Compilation LibreOffice OpenXML
Un fichier EPUB (norme IDPF OCF) est une archive ZIP contenant des documents XHTML standardisés :
1. `META-INF/container.xml` pointe vers le fichier de paquet OPF (`content.opf`).
2. `content.opf` contient :
   - Les métadonnées du livre (`dc:title`, `dc:creator`, `dc:language`).
   - Le `<manifest>` associant les identifiants d'éléments aux chemins de fichiers XHTML.
   - Le `<spine>` qui dicte l'ordre linéaire exact de lecture des chapitres (`<itemref idref="..."/>`).

En extrayant les chapitres selon l'ordre strict du spine et en les fusionnant dans un flux HTML5 enrichi avec des sauts de page inter-chapitres (`page-break-after: always;`), le flux HTML résultant est ensuite compilé en document Microsoft Word DOCX natif via LibreOffice headless avec le filtre :
`--convert-to "docx:MS Word 2007 XML"`

Résultat empirique :
- Document Microsoft Word (.docx) natif conforme OpenXML (`PK\x03\x04`).
- Hiérarchie typographique native (`<h1>` à `<h6>` convertis en styles de titres Word).
- Paragraphes continus éditables (zéro découpage artificiel de boîte de texte).
- Tableaux et listes natifs.
- Exécution locale rapide (~500ms).

## 2. Matrice de Validation du Fichier EPUB

1. **Signature binaire ZIP** : 4 premiers octets `PK\x03\x04` (`0x50, 0x4b, 0x03, 0x04`).
2. **Type MIME / Extension** : `.epub` ou `application/epub+zip`.
3. **Plafond de taille** : Limite stricte de 50 Mo.
4. **Taille minimale** : Minimum 50 octets.

## 3. Sécurité & Espaces Éphémères

- Exécution du script Python `apps/api-server/src/python/epub_to_word.py` via `defaultProcessPool.run(ctx)`.
- Répertoire de travail éphémère `/tmp/everydaytools/<uuid>`.
- Nettoyage inconditionnel dans le bloc `finally` de `ProcessPool`.
- Variables d'environnement réseau désactivées (`http_proxy`, `https_proxy`, `all_proxy`).
- Sanitisation stricte des erreurs 500 pour éliminer tout chemin local ou détail de binaire.

## 4. En-têtes Télémétriques & Standard RFC 5987

- `Content-Type`: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- `Content-Disposition`: `attachment; filename="..."; filename*=UTF-8''...`
- `X-Original-Size`: Taille du fichier EPUB source en octets.
- `X-Converted-Size`: Taille du document DOCX généré en octets.
- `X-Conversion-Engine`: `libreoffice-writer-epub-spine`
- `X-Book-Title`: Titre extrait des métadonnées du livre.
