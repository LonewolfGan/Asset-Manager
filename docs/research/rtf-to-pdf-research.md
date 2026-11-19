# Recherche d'État de l'Art : Moteur RTF to PDF (2026)

**Outil :** `rtf-to-pdf` (#41)  
**Sprint :** Sprint 7  
**Date :** Novembre 2026  
**Auteur :** Antigravity Engineering  

---

## 1. Contexte & Spécification du Format RTF

Le format RTF (Rich Text Format, spécification Microsoft 1.9.1) est un format de balisage textuel composé de groupes délimités par des accolades `{ ... }` et de mots de contrôle précédés d'un antislash (`\rtf1`, `\ansi`, `\fonttbl`, `\colortbl`, `\par`, `\b`, `\i`).

Contrairement aux formats de présentation fixes, le RTF transporte des styles sémantiques riches :
- **Tables de polices (`\fonttbl`)** : polices avec substituts typographiques standards (Arial, Times New Roman, Courier, Helvetica, Liberation).
- **Encodages & Unicode** : support ANSI (`\ansicpg1252`), séquences d'échappement hexadécimales (`\'e9` pour `é`), et séquences Unicode 16-bits (`\uN?`).
- **Tableaux et bordures** : définitions de lignes (`\trowd`) et de cellules (`\cellx`, `\clbrdr`).
- **Images intégrées** : flux hexadécimaux WMF, EMF ou PNG (`\pict`).

---

## 2. Benchmark des Moteurs de Rendu RTF -> PDF

| Moteur | Fidélité Typographique & Tables | Vitesse de Rendu | Gestion Encodages / Accents | Dépendances & Résilience |
| :--- | :--- | :--- | :--- | :--- |
| **Gotenberg 8 (Pool LibreOffice)** | **Maximale (100%)** | **Ultra-rapide (200-400ms)** | Automatique et native | Conteneur Docker persistant |
| **LibreOffice Headless 24.2+** | **Maximale (100%)** | ~1000-1500ms (démarrage CLI) | Complète via `-env:UserInstallation` | Fallback local sans Gotenberg |
| **Pandoc + Weasyprint** | Partielle (perte des polices / styles complexes) | ~800ms | Inégale sur les codepages anciens | Nécessite double chaîne d'outils |
| **Parsers JavaScript (rtf.js)** | Faible (texte brut sans tableaux ni images) | Client-only (< 50ms) | Très limitée sur Unicode | Inadapté aux documents professionnels |

**Arbitrage architectural :** Gotenberg 8 warm pool en priorité pour des conversions sub-seconde, avec repli automatique et transparent sur le CLI local `soffice` sous `ProcessPool`.

---

## 3. Linéarisation PDF & Archivage Légal PDF/A

1. **Fast Web View (Linéarisation QPDF)** :
   - Tout flux PDF produit est post-traité par QPDF (`--linearize`) pour réorganiser le dictionnaire de pages au début du fichier.
   - Permet l'affichage instantané de la première page dans les visionneuses de navigateur avant la fin du téléchargement complet.
2. **Conformité PDF/A-2b (ISO 19005-2)** :
   - Support natif de l'incorporation de toutes les polices (`SelectPdfVersion: 2`).
   - Normalisation des métadonnées XMP et du profil colorimétrique DeviceRGB / sRGB pour conservation légale à long terme.

---

## 4. Matrice de Validation & Sécurité

- **Plafond de taille** : 50 Mo (au-delà : code HTTP 413 `FILE_TOO_LARGE`).
- **Validation binaire magique** : vérification que le fichier commence par `{\rtf` (`0x7B, 0x5C, 0x72, 0x74, 0x66`).
- **Types MIME acceptés** : `application/rtf`, `text/rtf`, `application/x-rtf`, extension `.rtf`.
- **En-têtes HTTP de sortie** :
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="..."; filename*=UTF-8''...` (RFC 5987 / RFC 6266).
  - Télémétrie : `X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: libreoffice-gotenberg`.
