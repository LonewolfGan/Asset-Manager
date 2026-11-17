# Word to HTML — Recherche d'État de l'Art & Benchmark Empirique (2026)

## 1. Objectif & Contexte
L'outil **#26 (`word-to-html`)** convertit des documents Microsoft Word (`.docx`, `.doc`) en code HTML5 propre, sémantique, sécurisé et prêt pour le web, les CMS, les e-mails ou l'archivage.

## 2. Benchmark Empirique des Moteurs (Février 2026)

| Critère | Mammoth.js (Client & Node) | LibreOffice Headless (soffice) |
| :--- | :--- | :--- |
| **Environnement** | Navigateur (in-browser) + Serveur (Node.js) | Serveur uniquement (binaire natif Linux) |
| **Vitesse d'exécution** | **10ms - 25ms** (en mémoire) | 700ms - 2000ms (processus lourd) |
| **Qualité du balisage** | **HTML5 sémantique pur** (`<h1>`, `<p>`, `<table>`) | XHTML verbeux avec styles inline bureautiques |
| **Images intégrées** | Conversion automatique en Data URIs base64 | Export sous forme de fichiers temporaires séparés |
| **Support `.docx` (OOXML)** | **Optimal** | Bon |
| **Support `.doc` (Word 97-2003)** | Non supporté (format binaire OLE2) | **Optimal** (moteur de rendu bureautique natif) |
| **Nettoyage BOM UTF-8** | Requis (`cleanBOM`) | Requis (`\ufeff` inséré par défaut) |

## 3. Stratégie Hybride 2-Tiers Retenue

1. **Client-First pour `.docx` modernes** :
   - Traitement local ultra-rapide via Mammoth.js (< 20ms).
   - Préservation des images incorporées sous forme de data URIs (`data:image/png;base64,...`).
   - Génération d'un document HTML5 complet et stylisé (`wrapStandaloneHtml`) ou d'un fragment sémantique.
2. **Server-Fallback sous `ProcessPool` pour `.doc` legacy & fichiers corrompus** :
   - Conversion LibreOffice headless en espace éphémère `/tmp/everydaytools/<uuid>` avec nettoyage garanti en bloc `finally`.
   - En-têtes conformes RFC 5987 et support `Accept: application/json`.
   - Éradication de tout BOM UTF-8 via `cleanBOM()`.
