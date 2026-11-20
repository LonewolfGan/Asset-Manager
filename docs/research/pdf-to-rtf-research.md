# Recherche d'État de l'Art : Reverse Conversion PDF vers RTF (2026)

**Outil :** `pdf-to-rtf` (#42)  
**Sprint :** Sprint 7  
**Date :** 19 Novembre 2026  
**Auteurs :** Équipe EverydayTools / Deep Architecture & Research  

---

## 1. Contexte & Limites des Moteurs Actuels

### A. Gotenberg 8 est strictement unidirectionnel (`-> PDF`)
Les recherches web et la documentation officielle de Gotenberg confirment que son pipeline LibreOffice / Chromium est conçu pour générer des PDF à partir de formats bureautiques, mais **ne supporte pas** la rétro-conversion de PDF vers des formats éditables (RTF, DOCX, ODT).
Toute tentative d'envoyer un PDF vers `/forms/libreoffice/convert` avec une cible RTF est rejetée par le microservice.

### B. Obligation du Filtre d'Importation LibreOffice `writer_pdf_import`
Sous LibreOffice headless (`soffice`), l'ouverture d'un PDF sans filtre explicite délègue le document au composant vectoriel **Draw** (`sd`), ce qui rend la conversion vers RTF impossible ou dégénérée en simples boîtes graphiques non éditables.
L'invocation de `--infilter="writer_pdf_import"` force LibreOffice à utiliser son moteur d'importation textuel **Writer** (`swriter`), permettant à la conversion `--convert-to rtf` de produire un véritable flux de texte balisé Microsoft RTF 1.9.1 (`{\rtf1\ansi...}`).

---

## 2. Spécification Empirique & Validation Technique

### A. Matrice de Validation du Document PDF Source
- **Magic Bytes PDF** : Le fichier doit commencer par `%PDF-` (`0x25, 0x50, 0x44, 0x46, 0x2D`) dans les 1024 premiers octets.
- **Taille minimale** : Au moins 16 octets requis.
- **Plafond strict de taille** : 50 Mo (413 `FILE_TOO_LARGE`).
- **MIME Types acceptés** : `application/pdf`, `.pdf`.

### B. Caractéristiques du Fichier RTF Produit
- **Header magique** : `{\rtf1\ansi\deff...` (Microsoft Rich Text Format 1.9.1).
- **Encodage** : ANSI avec tables de polices (`\fonttbl`), styles de paragraphes et échappements hexadécimaux (`\'e9`) / Unicode (`\uN?`).
- **MIME Type HTTP** : `application/rtf` ou `text/rtf`.

### C. Isolation Système & Résilience ProcessPool
- **Processus Isolé** : Exécution sous `ProcessPool` avec profil temporaire durci (`-env:UserInstallation=file:///tmp/...`).
- **Variables d'environnement épurées** : Neutralisation de `http_proxy` et `https_proxy` pour parer toute exfiltration SSRF.
- **Timeout strict** : 120 000 ms.
- **Nettoyage Garanti** : Suppression des répertoires de travail temporaires dans le bloc `finally`.

---

## 3. En-têtes HTTP & Télémétrie Conformes

- `Content-Type: application/rtf`
- `Content-Disposition: attachment; filename="<name>.rtf"; filename*=UTF-8''<encoded-name>.rtf` (RFC 5987 / RFC 6266)
- `X-Original-Size: <bytes>`
- `X-Converted-Size: <bytes>`
- `X-Conversion-Engine: libreoffice-writer-pdf-import`
