# Recherche d'État de l'Art : Compilation Markdown vers Microsoft Word DOCX (2026)

## 1. Contexte & Problématique
La conversion `markdown-to-docx` transforme des documents rédigés en Markdown (.md, .markdown) en fichiers bureautiques OpenXML (.docx) exploitables directement sous Microsoft Word, LibreOffice Writer, Google Docs et Apple Pages.

### Problèmes identifiés dans l'implémentation existante :
1. **Absence de handler backend dédié** : La conversion était logée dans `routes/docs/text-markdown-to-docx.ts` de façon monolithique sans handler isolé ni tests exhaustifs.
2. **Perte de formatage inline** : L'AST existant créait un simple `new TextRun(token.text)` pour chaque paragraphe, laissant les marqueurs bruts (`**gras**`, `*italique*`, `[lien](url)`) au lieu de créer de vrais runs typés.
3. **Absence de support des tableaux GFM** : Les balises de tables `| Header 1 | Header 2 |` étaient totalement ignorées par l'AST docx existant.
4. **Hook monolithique UI** : `use-markdown-to-docx-workflow.ts` (190 LOC) dupliquait la logique réseau et d'état au lieu de s'appuyer sur le contrat universel `useToolWorkflow` et `ToolEngineContract`.
5. **Absence d'exécution in-browser locale** : Bien que `docx` soit déjà installé côté frontend, la page forçait un appel HTTP vers le serveur pour n'importe quel petit snippet de markdown.

---

## 2. Benchmark Comparatif des Solutions

| Critère | docx npm 9.x + marked AST (Isomorphique) | Pandoc CLI via Subprocess | LibreOffice Headless via HTML |
| :--- | :--- | :--- | :--- |
| **Exécution In-Browser** | ✅ 100% Client-Side via `Packer.toBlob` (0ms réseau) | ❌ Incompatible navigateur | ❌ Incompatible navigateur |
| **Exécution Serveur** | ✅ Node.js natif via `Packer.toBuffer` | ⚠️ Subprocess lourd | ⚠️ Fork LibreOffice lourd |
| **Tables GFM** | ✅ `Table`, `TableRow`, `TableCell` natifs | ✅ Supporté | ⚠️ Dépend du filtre HTML-Writer |
| **Liens & Typographie** | ✅ `ExternalHyperlink`, `TextRun` enrichis | ✅ Supporté | ⚠️ Styles variables |
| **Empreinte Mémoire** | ✅ Faible (< 10 Mo en streaming) | ❌ ~50-80 Mo | ❌ ~150-300 Mo par document |

### Décision Stratégique : Moteur Hybride Isomorphique (docx.js + marked)
- **Côté Client** : Conversion instantanée in-browser via `docx` (`Packer.toBlob`) avec fallback serveur si nécessaire.
- **Côté Serveur** : Handler Express 5 dédié sous `routes/convert/markdown-to-docx-handler.ts` (`Packer.toBuffer`) acceptant les requêtes multipart et JSON brut.
- **Support AST Complet** :
  - Titres H1 à H6 avec styles hiérarchiques et espacements verticaux.
  - Paragraphes avec parsing inline des styles (Gras, Italique, Barré, Code en ligne, Liens hypertextes).
  - Listes à puces non ordonnées et listes numérotées.
  - Tableaux GFM avec en-têtes en gras et bordures fines.
  - Blocs de code avec police à chasse fixe (Courier New / Consolas).
  - Citations (Blockquotes) en retrait avec italique.

---

## 3. Matrice des Options de Conversion

| Option | Type | Valeurs / Défaut | Description |
| :--- | :--- | :--- | :--- |
| `font` | `enum` | `'Calibri'` (défaut), `'Arial'`, `'Times New Roman'`, `'Georgia'` | Police principale du document |
| `fontSize` | `number` | `11` (défaut, pt soit 22 half-points) | Taille du corps de texte |
| `lineSpacing` | `number` | `240` (défaut, simple), `276` (1.15), `360` (1.5) | Interligne |
| `tableBorders` | `boolean` | `true` (défaut) | Affichage de bordures élégantes sur les tables GFM |

---

## 4. Métadonnées & Statistiques Calculées
- `words` : Nombre de mots dans le Markdown.
- `characters` : Nombre total de caractères.
- `lines` : Nombre de lignes.
- `headings` : Nombre de titres détectés.
- `tables` : Nombre de tableaux détectés.
