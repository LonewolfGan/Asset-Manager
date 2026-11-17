# Recherche d'État de l'Art : Conversion Word vers EPUB (2026)

## 1. Contexte & Problématique
Le format EPUB (Electronic Publication) est la norme ouverte universelle (W3C/IDPF) pour les livres numériques et documents reflowables (liseuses Kobo, Kindle, Apple Books, Google Play Livres).
Les documents Word (`.docx` et `.doc` legacy) constituent la source principale de manuscrits pour les auteurs et professionnels.
La conversion doit garantir :
1. Une structure d'archive EPUB 3 valide (mimetype non compressé au début de l'archive ZIP, container.xml, package OPF, table des matières nav.xhtml et toc.ncx pour rétrocompatibilité).
2. La préservation de la sémantique textuelle (titres h1-h6, listes ordonnées/non-ordonnées, tableaux, emphase, citations).
3. Une exécution hybride : conversion 100% in-browser instantanée et confidentielle pour les `.docx`, et fallback serveur sous `ProcessPool` avec LibreOffice pour les `.doc` binaires (Word 97-2003).

## 2. Benchmark des Moteurs de Conversion

| Moteur | Environnement | Vitesse | Fidélité sémantique | Support .docx | Support .doc | Confidentialité |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mammoth + epub-gen-memory** | Client & Node.js | **Instant (< 200ms)** | **Excellente (HTML5/XHTML épuré)** |  Natif |  Nécessite conversion | **100% Locale (Client)** |
| **LibreOffice headless** | Serveur Linux | Modérée (~1.2s) | Bonne (styles bureautiques) |  Natif |  Natif | Serveur sécurisé |
| **Pandoc** | CLI externe | Rapide | Bonne |  Natif |  Non natif | Dépendance système |

### Conclusion Technique
- **Pipeline Primaire (.docx)** : Mammoth.js extrait le contenu sémantique (HTML XHTML-compliant) et le texte brut. Le générateur `epub-gen-memory` assemble l'archive ZIP EPUB 3 valide en mémoire vive.
- **Pipeline Fallback (.doc legacy & API REST)** : Le serveur Express 5 sous `ProcessPool` convertit les fichiers `.doc` via LibreOffice headless en XHTML, puis génère l'archive EPUB streamée avec headers RFC 5987.

## 3. Matrice de Conformité EPUB 3 & Sécurité
- **Spécification** : EPUB 3.2 / 3.3 avec table des matières `toc.ncx` (EPUB 2 compatibility) et `nav.xhtml`.
- **MIME Type** : `application/epub+zip` sans compression sur le premier fichier `mimetype`.
- **Validation** : Rejet des fichiers vides (< 100 octets), assainissement des noms de fichiers (`buildEpubFilename`), isolation dans les workspaces éphémères `/tmp/everydaytools/<uuid>` sous `ProcessPool`.
