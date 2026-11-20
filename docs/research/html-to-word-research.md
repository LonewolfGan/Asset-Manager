# Recherche d'État de l'Art : Conversion HTML vers Microsoft Word DOCX (2026)

**Outil :** `html-to-word` (#43)  
**Sprint :** Sprint 7  
**Date :** 20 Novembre 2026  
**Auteurs :** Équipe EverydayTools / Deep Architecture & Research  

---

## 1. Contexte & Découverte Empirique Majeure

### A. Le Piège du Filtre d'Exportation LibreOffice Writer/Web
Sous LibreOffice headless (`soffice`), lorsqu'un document HTML est chargé en entrée, il est interprété par le module interne **Writer/Web** (`swriter/web`).
Contrairement aux conversions classiques où `--convert-to docx` suffit :
- La commande `soffice --headless --convert-to docx input.html` **échoue systématiquement** avec l'erreur :
  `Error: no export filter for /tmp/test_doc.docx found, aborting.`
- **Résolution empirique vérifiée sur machine** : Il est impératif de déclarer explicitement le filtre d'exportation OpenXML :
  `soffice --headless --convert-to "docx:MS Word 2007 XML" input.html`
  Cette commande génère un document Microsoft Word 2007+ authentique (`PK\x03\x04`) avec préservation des styles de paragraphe, titres, tableaux et formatages typographiques.

### B. Gotenberg est Hors Scope
Gotenberg 8 convertit les documents HTML vers PDF via Chromium ou LibreOffice, mais ne propose aucune route pour convertir HTML vers DOCX. Le traitement doit donc être opéré par LibreOffice headless dans un pool de processus durci.

---

## 2. Spécification Empirique & Validation Technique

### A. Matrice de Validation du Document HTML Source
- **Détection du contenu** : Présence de balises HTML canoniques (`<!DOCTYPE html`, `<html`, `<head`, `<body`, `<div>`, `<p>`, `<h1>`..`<h6>`, `<table>`).
- **Extensions autorisées** : `.html`, `.htm`.
- **MIME types acceptés** : `text/html`, `application/xhtml+xml`.
- **Taille minimale** : Au moins 10 octets.
- **Plafond strict de taille** : 50 Mo (413 `FILE_TOO_LARGE`).

### B. Caractéristiques du Fichier DOCX Produit
- **Header magique** : `PK\x03\x04` (Archive ZIP conforme à la spécification ECMA-376 / ISO/IEC 29500).
- **MIME Type HTTP** : `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.
- **Extension** : `.docx`.

### C. Isolation Système & Résilience ProcessPool
- **Processus Isolé** : Exécution sous `ProcessPool` avec profil temporaire durci (`-env:UserInstallation=file:///tmp/...`).
- **Neutralisation Proxy** : `http_proxy: ""` et `https_proxy: ""` pour parer toute tentative de SSRF ou d'accès réseau non sollicité lors du parsing HTML.
- **Nettoyage Garanti** : Suppression stricte des répertoires de travail dans le bloc `finally`.

---

## 3. En-têtes HTTP & Télémétrie Conformes

- `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- `Content-Disposition: attachment; filename="<name>.docx"; filename*=UTF-8''<encoded-name>.docx` (RFC 5987 / RFC 6266)
- `X-Original-Size: <bytes>`
- `X-Converted-Size: <bytes>`
- `X-Conversion-Engine: libreoffice-writer-web`
