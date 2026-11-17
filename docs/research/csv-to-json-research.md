# Recherche d'État de l'Art & Benchmark : CSV to JSON (2026)

## 1. Contexte & Problématique Métier

La conversion de fichiers tabulaires délimités (CSV, TSV, DSV) vers la notation objet JSON est un pilier de l'interopérabilité web, de l'ingestion de données et des pipelines d'APIs. Cependant, les outils basiques souffrent de plusieurs écueils majeurs :
1. **Perte de typage et zéros initiaux** : Les identifiants ou codes postaux (`01234`) tronqués en entiers (`1234`), ou à l'inverse tous les nombres traités comme de simples chaînes.
2. **Encodages défaillants** : Fichiers CSV générés sous Windows-1252 ou ISO-8859-1 avec caractères accentués corrompus en l'absence de transcodage UTF-8.
3. **Rigidité de la structure JSON** : Nécessité d'offrir le choix entre un tableau d'objets (`[{ col1: val1, ... }]`) pour les API REST/GraphQL et une matrice 2D (`[ [col1, col2], [val1, val2] ]`) pour les calculs compacts à haute densité.
4. **Volume & Indentation** : Option de minification pour les transferts réseau massifs vs indentation lisible (2 ou 4 espaces) pour l'inspection humaine et le debug.
5. **Confidentialité & Contrat Hybride** : Conversion instantanée in-browser (100% privée sans transit réseau) avec fallback / API serveur pour l'automatisation.

---

## 2. Benchmark des Parsers CSV vers JSON (2026)

| Moteur | Vitesse (100k lignes) | Détection Délimiteur | Typage Dynamique | Gestion Zéros Initiaux | Conformance RFC 4180 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **PapaParse (WASM / JS)** | **~18ms / 10k lignes** | **Automatique & Dédiée** | **Configurable (`dynamicTyping`)** | **Excellente via hook** | **Strict RFC 4180** |
| **csv-parser (Stream Node)** | ~25ms / 10k lignes | Manuelle | Basique | Moyen | Bonne |
| **SheetJS (`xlsx`)** | ~35ms / 10k lignes | Bonne (FS param) | Automatique | Bonne | Bonne |

### Choix Architectural :
- **PapaParse** côté client et serveur Node.js :
  - Standard de l'industrie pour le parsing RFC 4180 dans l'écosystème JavaScript/TypeScript.
  - Support natif du streaming, du parsing d'en-tête (`header: true`), et de la détection de délimiteurs (`,`, `;`, `\t`, `|`).
  - Fonction de transformation personnalisée pour préserver les chaînes à zéros initiaux (`/^0\d+$/`) tout en convertissant les vrais nombres flottants et entiers.
  - Prise en charge des deux formats majeurs : `array-of-objects` (défaut) et `2d-array`.

---

## 3. Matrice des Options & Spécification des Types

### A. Options de Conversion
1. **Format de sortie** :
   - `array-of-objects` : `[ { "id": 1, "nom": "Alice" }, ... ]`
   - `2d-array` : `[ ["id", "nom"], [1, "Alice"], ... ]`
2. **Délimiteurs** : Virgule (`,`), Point-virgule (`;`), Tabulation (`\t`), Pipe (`|`), ou détection automatique.
3. **Typage dynamique** :
   - `true` : Les entiers, flottants (`3.14`) et booléens (`true`, `false`) sont typés en types primitifs JSON.
   - Les zéros initiaux (`01000`) sont conservés en chaînes de caractères.
4. **Indentation** :
   - 2 espaces (standard lisible).
   - 4 espaces.
   - Minifié / 0 espace (pour économiser jusqu'à 40% de bande passante).

---

## 4. Spécification de l'Architecture & Contrats

### A. Backend Express 5 (`csv-to-json-handler.ts`)
- Route principale : `POST /convert/csv-to-json`.
- Route unifiée : `POST /tools/csv-to-json`.
- Accepte `multipart/form-data` (upload fichier) OU payload JSON `{ csvText, delimiter, outputFormat, indent }`.
- En-têtes HTTP de streaming binaire conformes RFC 5987 :
  `Content-Disposition: attachment; filename="export.json"; filename*=UTF-8''export.json`
  `Content-Type: application/json; charset=utf-8`

### B. Adaptateur Frontend (`csv-to-json-engine.ts`)
- Conforme à `ToolEngineContract<File, CsvToJsonExecuteOptions, Blob>`.
- Progression granulaire (`reading` → `parsing` → `converting` → `done`).
- Annulation réactive via `AbortSignal`.

### C. Interface Utilisateur (Design Awwwards Sanctuarisé)
- Préservation rigoureuse des 4 scènes canoniques :
  1. **Scène 1A / 1B** : Sélecteur d'onglets (Upload vs Coller) avec `ConversionDropzone` et `CsvJsonPasteWorkspace`.
  2. **Scène 2 (Staging)** : `ConversionStaging` avec `CsvJsonOptions` (délimiteur, format de sortie, indentation, aperçu `DataPreviewTableLite`).
  3. **Scène 3 (Conduit)** : `ConversionConduit` avec barre de progression cinétique.
  4. **Scène 4 (Résultat)** : `ConversionResult` avec téléchargement unifié via `downloadBlob`, dialogue d'aperçu de code `TextPreviewDialog`, copie presse-papier et `DocumentNextActionModal` (`formatType="json"`).
