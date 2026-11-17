# Word to Markdown — Recherche d'État de l'Art & Benchmark Empirique (2026)

## 1. Objectif & Contexte
L'outil **#25 (`word-to-markdown`)** a pour mission de convertir des documents Microsoft Word (`.docx`, `.doc`) en Markdown GitHub Flavored (GFM) propre, prêt pour la documentation, les wikis, GitHub, Obsidian ou les LLM (RAG).

## 2. Benchmark Empirique des Moteurs (Février 2026)

| Critère | Mammoth.js + Turndown (GFM Rules) | LibreOffice Headless (HTML -> Turndown) | Pandoc CLI |
| :--- | :--- | :--- | :--- |
| **Disponibilité Navigateur (WASM/JS)** | **Oui** (100% in-browser possible) | Non (Backend uniquement) | Non |
| **Vitesse d'exécution** | **12ms - 35ms** (en mémoire) | 800ms - 2200ms (démarrage soffice) | N/A (non installé) |
| **Support `.docx` (OOXML)** | **Parfait** (titres, gras, italique, listes, tableaux) | Bon | N/A |
| **Support `.doc` (Word 97-2003)** | Échoue (format binaire OLE2) | **Parfait** (conversion via soffice sous ProcessPool) | N/A |
| **Gestion des Tableaux GFM** | **Parfaite avec règle GFM personnalisée** | Dégradée sans règle | N/A |
| **Nettoyage BOM UTF-8** | Requis (`cleanBOM`) | Requis (LibreOffice insère `\ufeff`) | Requis |

## 3. Découverte Critique : Dégradation des Tableaux par Turndown par défaut
Le comportement par défaut de `TurndownService` sans extension GFM ignore les balises `<table>`, `<tr>`, `<td>`, et extrait uniquement le texte sous forme de paragraphes isolés.
**Solution appliquée** :
Ajout de la règle `addGfmTableRule(turndown)` :
- Convertit chaque ligne `<tr>` en `| col1 | col2 |`.
- Génère automatiquement la ligne séparatrice `| --- | --- |` pour la ligne d'en-tête.
- Normalise les retours à la ligne internes aux cellules et échappe les caractères `|` (`\|`).

## 4. Architecture Hybride 2-Tiers Retenue

```mermaid
flowchart TD
    A["Fichier Word (.docx ou .doc)"] --> B{"Extension / Type ?"}
    B -->|".docx (Moderne)"| C["Moteur Client (Mammoth + Turndown GFM)"]
    C -->|Succès| D["Markdown GFM (.md) + Stats"]
    C -->|Échec ou Corrupt| E["Fallback Backend ProcessPool"]
    B -->|".doc (Legacy)"| E
    E --> F["LibreOffice Headless soffice"]
    F --> G["HTML intermédiaire"]
    G --> H["Turndown GFM Engine + cleanBOM"]
    H --> D
```

1. **Client-First** pour `.docx` :
   - Traitement local haute vitesse (< 25ms), confidentialité totale (aucun octet transmis).
2. **Server-Fallback** pour `.doc` & fichiers corrompus :
   - Exécution sous `ProcessPool` sécurisé avec isolation éphémère `/tmp/everydaytools/<uuid>` et éviction garantie en bloc `finally`.
   - Double endpoint Express : `/api/convert/word-to-markdown` et `/api/tools/word-to-markdown`.
   - En-têtes RFC 5987 et support `Accept: application/json`.
