# Recherche d'État de l'Art & Benchmark : CSV to Excel (.xlsx) (2026)

## 1. Contexte & Problématique Métier

L'exportation de données tabulaires CSV vers un classeur Microsoft Excel (`.xlsx`) est l'une des opérations de conversion les plus fréquentes en entreprise. Cependant, les convertisseurs naïfs souffrent de défauts majeurs :
1. **Perte d'encodage (Mojibake)** : Fichiers CSV générés sous Windows-1252/ISO-8859-1 ou UTF-8 avec/sans BOM mal décodés, corrompant les accents (`é`, `è`, `à`, `€`).
2. **Troncature des zéros initiaux** : Les codes postaux (`01000`) ou numéros de compte transformés à tort en entiers (`1000`).
3. **Largeur de colonnes inadaptée** : Excel ouvre les feuilles avec une largeur de colonne fixe standard (8.43 caractères), ce qui tronque les intitulés ou affiche `###` pour les nombres et dates.
4. **Délimiteurs régionaux variés** : Virgule `,` (monde anglo-saxon), point-virgule `;` (Europe francophone / Excel FR), tabulation `\t` (TSV).
5. **Contrat d'Exécution Hybride** : Possibilité de convertir in-browser (100% privé, sans transit réseau) ou via API serveur dédiée pour les fichiers volumineux.

---

## 2. Benchmark des Moteurs de Parsing & Génération XLSX (2026)

| Moteur | Parsing CSV | Génération XLSX | Zéros Initiaux & Types | Dimensionnement Colonnes | Dépendances Lourdes |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **PapaParse + SheetJS (XLSX)** | **Excellente (RFC 4180 strict)** | **Excellente (OOXML natif)** | **Contrôle précis (AOA)** | **Support `ws['!cols']`** | **Légères (< 1 Mo)** |
| **fast-csv + exceljs** | Bonne | Bonne (riche) | Bon | Complexe | Modérée |
| **LibreOffice headless Calc** | Excellente via filtres | Excellente | Automatique | Automatique | 800+ Mo (serveur seul) |

### Choix Architectural :
- **PapaParse + SheetJS (`xlsx`)** côté client et côté serveur Node.js :
  - Parsing rapide et robuste aux guillemets imbriqués, sauts de ligne et délimiteurs personnalisés.
  - Génération immédiate d'un ArrayBuffer `.xlsx` conforme OOXML ISO/IEC 29500.
  - Calcul dynamique de la largeur optimale de chaque colonne (`!cols`) basé sur la longueur maximale du contenu (avec marge de padding de 2 caractères).
  - Préservation des types natifs avec conversion intelligente des nombres tout en conservant les chaînes pour les valeurs à zéros initiaux (`/^0\d+$/`).

---

## 3. Matrice des Délimiteurs & Décodage d'Encodage

### A. Délimiteurs Supportés
1. Virgule standard (`,`) : RFC 4180 standard.
2. Point-virgule (`;`) : Standard Excel dans les locales francophones et européennes.
3. Tabulation (`\t`) : TSV standard.
4. Pipe (`|`) : Exports bases de données et logs.
5. Détection automatique : Fallback si aucun délimiteur explicite n'est imposé.

### B. Encodages Supportés
- `utf-8` : Décodage par défaut avec détection et suppression automatique du BOM (`\ufeff`).
- `windows-1252` / `iso-8859-1` : Encodage historique européen.
- `utf-16le` / `utf-16be` : Encodages fréquents dans certains exports Microsoft SQL Server.

---

## 4. Spécification de l'Architecture & Contrats

### A. Backend Express 5 (`csv-to-excel-handler.ts`)
- Route principale : `POST /convert/csv-to-excel` (avec alias `/convert/csv-to-xlsx`).
- Route unifiée : `POST /tools/csv-to-excel`.
- Accepte `multipart/form-data` (upload fichier) OU payload JSON `{ csvText, delimiter, filename }`.
- Protection via `mediumRateLimit` et garde de sécurité.
- En-têtes HTTP de streaming binaire conformes RFC 5987 :
  `Content-Disposition: attachment; filename="export.xlsx"; filename*=UTF-8''export.xlsx`
  `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

### B. Adaptateur Frontend (`csv-to-excel-engine.ts`)
- Conforme à `ToolEngineContract<File | string, CsvToExcelExecuteOptions, Blob>`.
- Phases de progression :
  1. `reading` (0% à 20%) : Lecture du fichier ou décodage du texte.
  2. `parsing` (20% à 50%) : Découpage des lignes et colonnes via PapaParse.
  3. `converting` (50% à 90%) : Création de la feuille Excel et ajustement des largeurs de colonnes.
  4. `done` (100%) : Génération du Blob XLSX.
- Annulation coopérative via `signal.aborted`.

### C. Interface Utilisateur (Design Awwwards Sanctuarisé)
- Préservation rigoureuse des 4 scènes canoniques :
  1. **Scène 1A / 1B** : Sélecteur de mode tactile (`Upload` / `Coller`) avec `ConversionDropzone` et `CsvToExcelPastePane`.
  2. **Scène 2 (Staging)** : `ConversionStaging` avec `DelimiterRadioGroup`, `EncodingSelector`, aperçu dynamique `DataPreviewTableLite`.
  3. **Scène 3 (Conduit)** : `ConversionConduit` avec barre de progression cinétique.
  4. **Scène 4 (Résultat)** : `ConversionResult` avec téléchargement direct et `DocumentNextActionModal` (`formatType="xlsx"`).
