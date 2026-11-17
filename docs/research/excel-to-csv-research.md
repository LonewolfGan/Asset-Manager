# Recherche d'État de l'Art : Conversion Excel vers CSV (2026)

## 1. Contexte & Enjeux Techniques
Le format CSV (Comma-Separated Values, RFC 4180) est le format standard d'échange de données tabulaires pour les pipelines d'import/export, bases de données, outils ETL, Python/Pandas et tableurs.
La conversion d'un classeur Excel (`.xlsx`, `.xls`, `.ods`) vers CSV doit traiter les problématiques suivantes :
1. **Sélection de la feuille cible** : Un classeur Excel peut comporter plusieurs feuilles. L'utilisateur doit pouvoir sélectionner la feuille à exporter (par défaut la première).
2. **Gestion des séparateurs** : La virgule `,` est le standard international, mais le point-virgule `;` est requis par Excel en environnement francophone/européen pour éviter les conflits avec la virgule décimale. La tabulation `\t` (TSV) et le pipe `|` sont également requis pour certains pipelines.
3. **Conformité RFC 4180** : Échappement obligatoire des cellules contenant le séparateur, des retours à la ligne ou des guillemets (doublés `""`).
4. **Encodage & BOM UTF-8** : Ajout d'un préfixe BOM UTF-8 (`\ufeff`) pour garantir que Microsoft Excel sous Windows interprète immédiatement les caractères accentués (`é`, `è`, `à`, `ç`) sans afficher de caractères corrompus.

## 2. Benchmark des Moteurs de Conversion

| Moteur | Environnement | Vitesse | Respect RFC 4180 | Personnalisation Délimiteur | Confidentialité |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SheetJS (xlsx) In-Browser** | Client (Navigateur) | **Instant (< 50ms)** |  Strict |  Natif (`FS: delimiter`) | **100% Locale** |
| **SheetJS Node.js (`ProcessPool`)** | Serveur Express | Instant (< 80ms) |  Strict |  Natif | Serveur sécurisé |
| **Python pandas / csv** | Serveur CLI | Modérée (~300ms) |  Strict |  Natif | Dépendance externe |

### Choix Architectural
- **Moteur Client Hybride (`excelToCsvEngine`)** :
  - Exécution in-browser directe et ultra-rapide via SheetJS (`XLSX.utils.sheet_to_csv`) pour les fichiers standard.
  - Ajout systématique du BOM UTF-8 (`\ufeff`) pour la compatibilité universelle Excel.
- **Handler Serveur (`excel-to-csv-handler.ts`)** :
  - Endpoints `/convert/excel-to-csv`, `/convert/xlsx-to-csv` et `/tools/excel-to-csv`.
  - Support des paramètres `sheet`, `delimiter` et `bom`.
  - Mode streaming RFC 5987 (`text/csv; charset=utf-8`) et mode JSON (`Accept: application/json`).
