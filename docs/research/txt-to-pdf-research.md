# Recherche d'État de l'Art : Conversion TXT vers PDF (2026)

## 1. Contexte & Problématique
Le format texte brut (`.txt`) est le standard universel pour les journaux d'événements (logs), le code source, les notes de réunion et les manuscrits.
Cependant, la conversion classique de fichiers texte vers PDF rencontre des problèmes majeurs :
- **Perte de caractères Unicode** : L'utilisation de polices standard PDF 14 (Type 1 WinAnsi) remplace les accents, caractères CJK et symboles mathématiques par des points d'interrogation (`?`).
- **Absence de retour à la ligne dynamique (Word-wrap)** : Débordement hors des marges ou coupure sauvage au milieu des mots.
- **Rendu monospace non optimisé** : Tabulations déformées, absence de numérotation de ligne pour le code ou les logs techniques.
- **Pagination défaillante** : Lignes orphelines, absence de marges configurables et de format A4 / Letter.

## 2. Benchmark Comparatif des Approches (2026)

| Approche | Support Unicode (UTF-8) | Word-Wrap & Césure | Numérotation de Lignes | Vitesse | Qualité Typographique |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Gotenberg Chromium (HTML Print)** | **100% Universel (Fonts système)** | **Parfait (`white-space: pre-wrap`)** | **Native (CSS Counter)** | **Rapide (< 200ms)** | **Excellente (CSS Paged Media)** |
| **PDFKit In-Memory** | Partiel (Fonts standard) | Bon (`doc.text`) | Complexe | Ultra-rapide (< 40ms) | Bonne (Minimaliste) |
| **pdf-lib Client (Ancien)** | Mauvais (WinAnsi fallback) | Manuel / Buggé | Non supporté | Variable | Faible |
| **Enscript / Ghostscript** | Mauvais (PostScript ASCII) | Basique | Oui | Rapide | Obsolète (Années 90) |

## 3. Architecture Retenue pour EverydayTools
1. **Génération HTML5 Print-Ready & Échappement Strict** :
   - Le texte brut est échappé contre les injections XSS (`&`, `<`, `>`, `"`, `'`).
   - Injection dans un canevas HTML5 typographique avec `@page { size: ${paper} ${orient}; margin: ${margin}; }`.
   - Styles de préservation des espaces : `white-space: pre-wrap; word-break: break-word; tab-size: 4;`.
   - Support de la numérotation de ligne via pseudo-éléments CSS `counter-increment: line` optionnel.
2. **Double Moteur Hybride** :
   - **Primaire** : Gotenberg Chromium 8 via POST `/forms/chromium/convert/html` avec `preferCssPageSize: true`.
   - **Fallback** : PDFKit in-process (`htmlToPdfBuffer`) avec préservation de texte.
3. **Sécurité & Télémétrie** :
   - Plafond strict de charge utile à **2 Mo** (2 000 000 octets).
   - En-têtes conformes RFC 5987 / RFC 6266 (`Content-Disposition: attachment; filename="..."; filename*=UTF-8''...`).
   - Télémétrie : `X-Text-Characters`, `X-Text-Words`, `X-Text-Lines`.

## 4. Matrice des Options Typographiques & Papier

| Option | Valeurs Possibles | Défaut | Rôle / Usage |
| :--- | :--- | :---: | :--- |
| **Famille de police** | `Courier` (Monospace), `Helvetica` (Sans-serif), `TimesRoman` (Serif) | `Courier` | Style visuel adapté au type de texte (code/mémos/rapports) |
| **Taille de police** | `10pt`, `11pt`, `12pt`, `14pt` | `11pt` | Lisibilité et densité de contenu |
| **Format Papier** | `A4` (210×297mm), `Letter` (8.5×11in) | `A4` | Standard physique international vs US |
| **Orientation** | `portrait`, `landscape` | `portrait` | Vertical ou horizontal (pratique pour logs larges) |
| **Marges** | `compact` (10mm), `normal` (20mm), `wide` (30mm) | `normal` | Densité de page et espace de reliure |
| **Numérotation** | `true`, `false` | `false` | Affiche les numéros de ligne en marge gauche |
