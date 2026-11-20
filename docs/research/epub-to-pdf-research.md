# Recherche & Benchmark Empirique : Moteur EPUB to PDF (2026)

## 1. Contexte & Limites des Moteurs Standards

### Constat Empirique sur LibreOffice Headless
Contrairement aux documents bureautiques (DOCX, ODT, RTF), LibreOffice headless (`soffice`) **ne supporte pas** le format EPUB en entrée :
```bash
soffice --headless --convert-to pdf test.epub --outdir /tmp
# Sortie : Error: source file could not be loaded
```
L'utilisation de LibreOffice pour EPUB -> PDF échoue systématiquement.

### Solution Retenue : PyMuPDF 2.0 (Moteur C++ MuPDF)
Le serveur dispose de Python 3.14 avec PyMuPDF 2.0. MuPDF est un moteur de rendu de documents ultra-rapide et de haute fidélité supportant nativement les spécifications EPUB 2 et EPUB 3 (conteneur OCF, navigation NCX, flux XHTML, typographie CSS).

Test empirique exécuté sur la machine :
```python
import pymupdf

doc = pymupdf.open("input.epub")
pdf_bytes = doc.convert_to_pdf()
pdf_doc = pymupdf.open("pdf", pdf_bytes)
pdf_doc.set_metadata({
    "title": doc.metadata.get("title") or "",
    "author": doc.metadata.get("author") or "",
    "creator": "EverydayTools High-Fidelity Engine",
    "producer": "PyMuPDF 2.0",
})
optimized_pdf = pdf_doc.tobytes(garbage=4, deflate=True)
# Résultat : PDF 1.7 vectoriel valide (PK/PDF signature), métadonnées préservées.
```

## 2. Matrice de Validation du Fichier EPUB

Un fichier EPUB valide respecte la norme IDPF Open Container Format (OCF) :
1. **Signature binaire ZIP** : Les 4 premiers octets sont `PK\x03\x04` (`0x50, 0x4b, 0x03, 0x04`).
2. **Entrée `mimetype`** : Doit contenir la chaîne `application/epub+zip` sans compression.
3. **Plafond de taille** : Limite stricte de 50 Mo pour éviter les dénis de service mémoire.
4. **Taille minimale** : Minimum 50 octets pour un conteneur ZIP valide.

## 3. Sécurité & Isolation des Espaces Éphémères

- Exécution du script Python `apps/api-server/src/python/epub_to_pdf.py` via `defaultProcessPool.run(ctx)`.
- Répertoire éphémère de travail dédié dans `/tmp/everydaytools/<uuid>`.
- Nettoyage inconditionnel dans le bloc `finally` de `ProcessPool`.
- Variables d'environnement isolées (`http_proxy`, `https_proxy` désactivés).
- Sanitisation stricte des erreurs 500 pour éliminer tout chemin local (`/tmp/...`, `/usr/bin/...`) des réponses HTTP.

## 4. En-têtes Télémétriques & Standard RFC 5987

Les en-têtes retournés par l'API sont :
- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="..."; filename*=UTF-8''...`
- `X-Original-Size`: Taille du fichier EPUB d'origine en octets.
- `X-Converted-Size`: Taille du fichier PDF résultant en octets.
- `X-Conversion-Engine`: `pymupdf-2.0`
- `X-Pdf-Page-Count`: Nombre de pages du document PDF généré.
