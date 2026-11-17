# Recherche d'État de l'Art : Conversion HTML vers Markdown (2026)

## 1. Contexte & Problématique
Le convertisseur `html-to-markdown` permet d'extraire le contenu structurel d'un document HTML, fragment web ou article pour le transformer en Markdown lisible, compact et éditable (.md), compatible avec GitHub Flavored Markdown (GFM), CommonMark, Obsidian, Hugo, Notion et les LLMs.

### Problèmes identifiés dans l'implémentation existante :
1. **Pas d'endpoint backend dédié** : L'API Server n'a pas de route `/convert/html-to-markdown` pour traiter les requêtes programmatiques, les gros fichiers ou les flux batch.
2. **Absence de règles GFM complètes** : Les tableaux HTML (`<table>`, `<tr>`, `<th>`, `<td>`) ne sont pas convertis en tableaux Markdown natifs par défaut dans Turndown standard.
3. **Absence de strikethrough** : Les balises `<del>`, `<s>`, `<strike>` sont soit ignorées, soit rendues en texte brut sans la syntaxe `~~texte~~`.
4. **Balises parasites** : Les scripts (`<script>`), feuilles de styles (`<style>`), balises `<noscript>` et métadonnées doivent être rigoureusement éliminés pour éviter la pollution du Markdown.
5. **Hook monolithique côté UI** : `use-html-to-markdown-workflow.ts` (291 LOC) duplique l'orchestration au lieu de s'appuyer sur le contrat universel `useToolWorkflow` et `ToolEngineContract`.

---

## 2. Benchmark Comparatif des Solutions

| Critère | Turndown 7.2 + Custom GFM Rules | Pandoc (CLI / WASM) | Python html2text / markdownify |
| :--- | :--- | :--- | :--- |
| **Exécution Client-Side** | ✅ Ultra-rapide in-browser (0ms overhead) | ❌ Binaire lourd / gros WASM | ❌ Nécessite un runtime Python |
| **Exécution Backend** | ✅ Node.js natif (zéro fork de process) | ⚠️ Process child overhead | ⚠️ Subprocess Python |
| **GFM Tables** | ✅ Support complet via rules tr/th/td | ✅ Supporté | ✅ Supporté |
| **Strikethrough / Code** | ✅ Fenced blocks + syntaxe `~~` | ✅ Supporté | ✅ Supporté |
| **Sanitization & Sécurité** | ✅ Nettoyage des balises script/style | ✅ Filtré | ⚠️ Variable |
| **Empreinte Mémoire** | ✅ Minimal (< 2 Mo) | ❌ Élevée (~50-100 Mo) | ❌ Dépend de l'interpréteur Python |

### Décision Stratégique : Moteur Hybride Isomorphique Turndown + GFM
- **Client & Serveur** : Utilisation de **Turndown 7.2** enrichi d'un ensemble de règles éprouvées :
  - **Tables GFM** : Détection des en-têtes `th`, calcul automatique des séparateurs `| --- |`, échappement des pipes internes `\|`.
  - **Strikethrough** : Rendu de `<del>`, `<s>`, `<strike>` en `~~content~~`.
  - **Fenced Code Blocks** : Préservation des classes de langages (ex: `class="language-typescript"` -> ````typescript`).
  - **Nettoyage Automatique** : Exclusion native des nœuds `<script>`, `<style>`, `<noscript>`, `<svg>`, `<canvas>`, `<head>`, `<meta>`.

---

## 3. Matrice des Options de Conversion

| Option | Type | Valeurs / Défaut | Description |
| :--- | :--- | :--- | :--- |
| `headingStyle` | `enum` | `'atx'` (défaut) / `'setext'` | `# Titre` (atx) vs `Titre\n===` (setext) |
| `bulletListMarker` | `enum` | `'-'` (défaut) / `'*'` / `'+'` | Symbole des listes à puces non ordonnées |
| `codeBlockStyle` | `enum` | `'fenced'` (défaut) / `'indented'` | Blocs ``` vs indentation 4 espaces |
| `emDelimiter` | `enum` | `'_'` (défaut) / `'*'` | Délimiteur d'italique |
| `strongDelimiter` | `enum` | `'**'` (défaut) / `'__'` | Délimiteur de gras |
| `gfmTables` | `boolean` | `true` (défaut) | Convertit les balises `<table>` en syntaxe GFM |
| `strikethrough` | `boolean` | `true` (défaut) | Convertit `<s>/<del>` en `~~texte~~` |

---

## 4. Métadonnées & Statistiques Calculées
- `words` : Nombre de mots dans le Markdown résultant.
- `characters` : Nombre total de caractères.
- `charactersNoSpaces` : Caractères hors espaces.
- `lines` : Nombre de lignes de texte.
- `headings` : Nombre de titres détectés (`#` à `######`).
- `tables` : Nombre de tableaux Markdown détectés.
