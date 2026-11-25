# Architecture Plateforme & Protocole d'Excellence Outil par Outil

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mettre en place l'architecture moteur la plus solide pour la plateforme EverydayTools (WebWorkers isolés, streaming, hook unifié, pool serveur résilient) puis refondre et moderniser chaque outil un par un avec les meilleures librairies mondiales (WASM ou Serveur) via recherche d'état de l'art, **tout en sanctuarisant à 100% le design visuel actuel sans aucune dégradation**.

**Architecture:** Découplage strict entre la vitrine visuelle Awwwards (composants UI immuables : `ConversionDropzone`, `StudioWorkbench`, `StudioCommandBar`) et la couche d'exécution (`PlatformToolEngine`). L'exécution est pilotée par un contrat universel (`ToolEngineContract`) qui gère les WebWorkers en arrière-plan, la progression en temps réel, l'annulation `AbortSignal`, et bascule intelligemment entre Client-Side (WASM/Canvas/Crypto) et Serveur Dédié (Gotenberg/Sharp/LibreOffice/Python).

**Architecture Diagram:**

```mermaid
flowchart TD
    subgraph UI["Vitrine Visuelle Sanctuarisée (Design Awwwards Intouchable)"]
        Dropzone["ConversionDropzone (max-w-5xl, double-bezel)"]
        Workbench["StudioWorkbench & CommandBar (w-full)"]
        Conduit["ConversionConduit (Progression Temps Réel)"]
        ResultCard["StudioResultCard & SinglePreview"]
    end

    subgraph Hook["Couche d'Orchestration Réactive"]
        UnifiedHook["useToolWorkflow(toolSlug, engineConfig)"]
    end

    subgraph CoreEngine["Noyau d'Exécution Hybride (PlatformToolEngine)"]
        Contract["ToolEngineContract (Input, Progress, Abort, Output)"]
        DecisionMatrix{"Arbitrage Outil par Outil (Research-Backed)"}
        
        subgraph ClientPath["Moteur In-Browser Isolée"]
            WorkerPool["WebWorker Pool (Off-Main-Thread, Zero UI Freeze)"]
            WASM["Codecs WASM Haute Performance / Canvas 2D"]
        end
        
        subgraph ServerPath["Moteur Serveur Dédié (Oracle Cloud VM)"]
            APIGateway["Fastify/Express 5 Gateway + Multer Stream"]
            ServicePool["Pool Chaud Gotenberg 8 / Sharp / LibreOffice / Python rembg"]
            Workspace["Ephemeral Workspaces (/tmp/everydaytools/<uuid>)"]
        end
    end

    Dropzone --> UnifiedHook
    Workbench --> UnifiedHook
    UnifiedHook --> Contract
    Contract --> DecisionMatrix
    DecisionMatrix -->|In-Browser| WorkerPool --> WASM
    DecisionMatrix -->|Serveur Dédié| APIGateway --> ServicePool --> Workspace
    WASM --> Conduit --> ResultCard
    Workspace --> Conduit --> ResultCard
```

**Tech Stack:**
- Frontend : React 19, TypeScript strict, Web Workers (Vite `new Worker(new URL(...), { type: 'module' })`), Transferable Streams.
- Backend : Express 5 / Node.js 24, Gotenberg 8, LibreOffice 24.2, Sharp libvips 0.34, Ghostscript 10, QPDF, Python 3.12 (rembg ONNX).
- Recherche d'état de l'art : Sous-agent `research` & Web Search (WASM Rust/C++, benchmarks 2026).
- Tests & Validation : Vitest, Playwright E2E visual regression, TDD RED-GREEN strict.

---

## Global Constraints

1. **SANCTUARISATION VISUELLE STRICTE** : Zéro régression visuelle. L'interface graphique, les couleurs Radix, le double-bezel, les micro-hairlines 1px et les animations sont sanctuarisés.
2. **ZERO UI FREEZE (OFF-MAIN-THREAD)** : Tout calcul client dépassant 16ms doit obligatoirement s'exécuter dans un WebWorker dédié.
3. **RESEARCH-DRIVEN SELECTION** : Tout choix de librairie pour un outil doit être justifié par une recherche d'état de l'art récente (2025-2026) avec benchmark comparatif.
4. **ANTI-MONOLITHE STRICT** : Chaque fichier créé ou modifié doit faire strictement < 300 lignes de code.
5. **SINGLE TOOL LOCK** : On traite un seul outil à la fois jusqu'à certification complète avant de passer au suivant.

---

## Phase 1 : Le Socle d'Architecture Global

### Task 1.1 : Le Contrat Universel d'Outil (`ToolEngineContract`) & Hook Unifié

**Files:**
- Create: `apps/everydaytools/src/engine/tool-contract.ts`
- Create: `apps/everydaytools/src/engine/use-tool-workflow.ts`
- Test: `apps/everydaytools/tests/unit/engine/tool-contract.test.ts`

**Interfaces:**
- `ToolEngineContract<TInput, TOutput>`: interface standardisée avec méthodes `execute(input, options): Promise<TOutput>` et `abort(): void`.
- `useToolWorkflow(options)`: hook réactif connectant n'importe quel moteur aux composants UI existants (`ConversionDropzone`, `ConversionConduit`, `StudioResultCard`).

- [x] **Step 1: Écrire le test TDD RED pour ToolEngineContract et useToolWorkflow**
- [x] **Step 2: Vérifier le statut RED du test**
- [x] **Step 3: Implémenter `tool-contract.ts` et `use-tool-workflow.ts` (< 300 LOC)**
- [x] **Step 4: Vérifier que le test passe GREEN**
- [x] **Step 5: Valider et commiter**

---

### Task 1.2 : Le Pipeline WebWorker Client Universel (`WorkerEngineHost`)

**Files:**
- Create: `apps/everydaytools/src/engine/worker-engine-host.ts`
- Create: `apps/everydaytools/src/engine/worker-dispatcher.ts`
- Test: `apps/everydaytools/tests/unit/engine/worker-engine-host.test.ts`

**Interfaces:**
- Offload transparent de calculs lourds (Canvas, parsing, hachage, compression) avec passage de `Transferable ArrayBuffer`.
- Suivi de progression native en pourcentage réel `(current, total) => number` sans estimation factice.

- [x] **Step 1: Écrire le test TDD RED simulant un calcul lourd avec transfert mémoire et annulation**
- [x] **Step 2: Vérifier le statut RED**
- [x] **Step 3: Implémenter le dispatch et l'hôte de WebWorkers**
- [x] **Step 4: Vérifier le statut GREEN**
- [x] **Step 5: Valider et commiter**

---

### Task 1.3 : Le Pipeline Serveur Haute Performance & Isolation

**Files:**
- Modify: `apps/api-server/src/lib/libreoffice.ts`
- Create: `apps/api-server/src/lib/process-pool.ts`
- Test: `apps/api-server/src/lib/process-pool.test.ts`

**Interfaces:**
- Pool de processus géré avec limitation de concurrence, timeout dur et éviction automatique `/tmp/everydaytools/<uuid>`.
- Mode streaming HTTP/2 chunked pour les gros uploads (> 50 Mo) évitant l'épuisement de la RAM Node.js.

- [x] **Step 1: Écrire le test unitaire pour la gestion du pool et de la concurrence**
- [x] **Step 2: Vérifier le statut RED**
- [x] **Step 3: Implémenter `process-pool.ts` avec gestion de files d'attente et TTL de nettoyage**
- [x] **Step 4: Vérifier le statut GREEN**
- [x] **Step 5: Valider et commiter**

---

## Phase 2 : Le Protocole Outil par Outil (Deep-Dive Cycle)

Pour chaque outil du Hub, l'exécution suit rigoureusement ce protocole à 5 portes :

```mermaid
flowchart LR
    A["1. Recherche d'État de l'Art<br>(Subagent research : benchmark 2026)"] --> B["2. Cadrage Architectural<br>(Client vs Serveur vs Hybride)"]
    B --> C["3. TDD Moteur Réel<br>(Fixtures réelles, charge, zero mock)"]
    C --> D["4. Branchage UI Inchangée<br>(Via ToolEngineContract)"]
    D --> E["5. Double Revue Indépendante<br>(spec-reviewer + code-reviewer)"]
```

---

## Phase 3 : Premier Outil Pilote — `pdf-to-word` (#1)

**Problème actuel identifié :**
Actuellement, `pdf-to-word` fait une extraction texte basique via `pdfplumber`/`pdfjs-dist` et tente de reconstruire un fichier `.docx` avec `docx.js`. Les tableaux deviennent du Courier New, les colonnes et images sont dégradées, et le document Word résultant perd sa structure d'origine.

**Objectif du Deep-Dive :**
Faire de `pdf-to-word` un convertisseur de niveau professionnel (préservation des tableaux vectoriels, polices, colonnes et images).

### Task 2.1 : Recherche d'État de l'Art pour PDF to Word (2026)
- [x] **Step 1: Lancer le sous-agent `research` pour benchmarker les solutions leaders du marché :**
  - Moteurs WASM (ex: Rust pdf2docx compilé en WASM, Poppler pdftoppm + layout analysis).
  - Moteurs Serveur Dédié (Gotenberg 8 LibreOffice 24.2 Writer avec filtre PDF-Import vs PyMuPDF/pdf2docx Python daemon).
- [x] **Step 2: Produire la matrice comparative : Fidélité de mise en page, Vitesse, Consommation RAM, Préservation des tableaux.**
- [x] **Step 3: Arbitrer la configuration cible et la stack retenue.**

### Task 2.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests avec de vrais documents PDF complexes (rapports financiers, colonnes multiples, tableaux, graphiques vectoriels).**
- [x] **Step 2: Implémenter le moteur retenu (daemon persistant optimisé avec `pdf2docx` + layout analysis préservant le format vectoriel).**
- [x] **Step 3: Vérifier que 100% des tests de fidélité passent GREEN.**

### Task 2.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Brancher la page `apps/everydaytools/src/pages/pdf-to-word.tsx` sur le nouveau moteur via `useToolWorkflow`.**
- [x] **Step 2: Conserver exactement la Dropzone canonique, les animations Framer Motion, la barre de progression réelle et la carte de résultat.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 2.4 : Revue Indépendante & Certification
- [x] **Step 1: Revue de spécification (`spec-reviewer`).**
- [x] **Step 2: Revue de code et performance (`code-reviewer`).**
- [x] **Step 3: Clôture et verrouillage de l'outil #1 avant de passer à l'outil suivant.**

---

## Phase 4 : Deuxième Outil — `pdf-to-excel` (#2)

**Problème actuel identifié :**
Actuellement, `pdf-to-excel` fait une extraction rudimentaire via `pdfplumber` et `pdf_extract.py`, sérialise tout sous forme de chaînes de caractères brutes sans détection de types numériques, et reconstruit un fichier `.xlsx` sans styles d'en-tête, sans ajustement automatique des largeurs de colonnes, sans figeage des volets et sans utilisation de `ProcessPool` ni de `useToolWorkflow`.

**Objectif du Deep-Dive :**
Faire de `pdf-to-excel` un extracteur tabulaire de niveau professionnel (détection multi-tables PyMuPDF 2.0 ultra-rapide avec fallback géométrique, conversion en types numériques natifs Excel via `openpyxl`, auto-fit des colonnes, styles de cellules élégants, isolation `ProcessPool` et intégration réactive `useToolWorkflow` avec design 100% sanctuarisé).

### Task 4.1 : Recherche d'État de l'Art pour PDF to Excel (2026)
- [x] **Step 1: Benchmark des solutions leaders du marché :**
  - Moteur d'extraction : PyMuPDF 2.0 C-native `find_tables()` (10x-50x plus rapide) avec fallback d'alignement géométrique.
  - Moteur de génération : `openpyxl` avec détection de types (`int`, `float`, `percentage`), formatage de colonnes, figeage de volets et auto-filtres.
- [x] **Step 2: Produire la matrice comparative et spécifier l'architecture.**

### Task 4.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED pour l'API et le moteur client.**
- [x] **Step 2: Implémenter le worker Python `pdf_to_excel.py` et le handler `pdf-to-excel-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 4.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-excel-engine.ts`.**
- [x] **Step 2: Brancher la page `apps/everydaytools/src/pages/pdf-to-excel.tsx` sur `useToolWorkflow`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées).**

### Task 4.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #2.**

---

## Phase 5 : Troisième Outil — `pdf-to-pptx` (#3)

**Problème actuel identifié :**
Actuellement, `pdf-to-pptx` est logé de façon hétérogène dans `apps/api-server/src/routes/docs/html-markdown-to-pdf.ts` et appelle `convertWithLibreOffice` qui échoue systématiquement en ligne de commande (`Error: no export filter for /tmp/....pptx`). Côté frontend, un hook ad-hoc `usePdfToPptxWorkflow` n'utilise ni `ToolEngineContract` ni `useToolWorkflow`, causant une dérive architecturale.

**Objectif du Deep-Dive :**
Faire de `pdf-to-pptx` un convertisseur de présentations haute fidélité (séparation de la plaque graphique/illustrations sans dédoublement via PyMuPDF 2.0 et reconstruction de blocs de texte vectoriels 100% éditables dans PowerPoint via `python-pptx`, isolation sous `ProcessPool`, adaptateur de contrat unifié `pdfToPptxEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé).

### Task 5.1 : Recherche d'État de l'Art pour PDF to PPTX (2026)
- [x] **Step 1: Diagnostic et benchmark des solutions d'exportation :**
  - Échec prouvé de LibreOffice headless CLI (`no export filter`).
  - Sélection de l'architecture hybride C-native : PyMuPDF 2.0 (redaction textuelle pour fond graphique sans ghosting) + `python-pptx` 1.0.2 (zones de texte éditables avec styles, tailles et couleurs RGB exactes).
- [x] **Step 2: Valider la faisabilité et les ratios de diapositives (proportions exactes en points Pt).**

### Task 5.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-to-pptx.test.ts` et `pdf-to-pptx-engine.test.ts`).**
- [x] **Step 2: Implémenter le worker Python `pdf_to_pptx.py` et le handler `pdf-to-pptx-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 5.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-pptx-engine.ts`.**
- [x] **Step 2: Raccorder la page `apps/everydaytools/src/pages/pdf-to-pptx.tsx` sur `useToolWorkflow` (Design Awwwards 4 scènes 100% sanctuarisé).**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 5.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer` & vérification par `spec-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #3.**

---

## Phase 6 : Quatrième Outil — `pdf-to-html` (#4)

**Problème actuel identifié :**
Actuellement, `pdf-to-html` s'appuie sur une extraction basique sans préservation de mise en page responsive ni vectorielle CSS. Côté client, `pdf-to-html` n'est pas encore raccordé au contrat unifié `useToolWorkflow`.

**Objectif du Deep-Dive :**
Faire de `pdf-to-html` un convertisseur haute fidélité produisant du HTML5 sémantique, autonome et responsive (PyMuPDF 2.0 `page.get_text('html')` ou rendu vectoriel SVG/HTML5 structuré), exécuté sous `ProcessPool`, adaptateur `pdfToHtmlEngine`, et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 6.1 : Recherche d'État de l'Art pour PDF to HTML (2026)
- [x] **Step 1: Diagnostic et benchmark des solutions d'exportation HTML5 :**
  - PyMuPDF 2.0 (`page.get_text("html")` vs multi-page SVG container vs pdf2htmlEX C-native).
  - Évaluation de l'autonomie (CSS inline/embedded, images base64 vs bundle zip).
- [x] **Step 2: Valider la fidélité typographique et le comportement responsive.**

### Task 6.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-to-html.test.ts` et `pdf-to-html-engine.test.ts`).**
- [x] **Step 2: Implémenter le worker Python/handler `pdf-to-html-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 6.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-html-engine.ts`.**
- [x] **Step 2: Raccorder la page `apps/everydaytools/src/pages/pdf-to-html.tsx` sur `useToolWorkflow` (Design Awwwards 4 scènes 100% sanctuarisé).**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 6.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer` & vérification par `spec-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #4.**

---

## Phase 7 : Cinquième Outil — `pdf-to-text` (#5)

**Problème actuel identifié :**
Actuellement, `pdf-to-text` repose sur des scripts ad-hoc sans normalisation d'encodage (UTF-8 / WinAnsi), sans préservation sémantique des retours à la ligne ou césures de mots (hyphenation), sans détection intelligente des colonnes et tableaux, et sans fallback OCR robuste pour les PDF scannés ou bitmap-only. Côté client, il doit être rigoureusement branché sur `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

**Objectif du Deep-Dive :**
Faire de `pdf-to-text` un extracteur de texte haute fidélité supportant l'analyse sémantique de mise en page (PyMuPDF 2.0 `page.get_text("layout")` / `sort=True`), détection automatique des scans avec OCR Tesseract, export direct en `.txt` ou presse-papier en 1 clic, exécuté sous `ProcessPool`, adaptateur `pdfToTextEngine`, et raccordement à `useToolWorkflow`.

### Task 7.1 : Recherche d'État de l'Art pour PDF to Text & Extraction Sémantique (2026)
- [x] **Step 1: Diagnostic et benchmark des moteurs d'extraction textuelle :**
  - PyMuPDF 2.0 (`get_text("text", sort=True)` vs `get_text("blocks")` vs Poppler `pdftotext -layout`).
  - Détection automatique des PDF numérisés/scannés (ratio caractères / surface) et fallback OCR Tesseract C-native via `eng.traineddata`.
  - Normalisation Unicode (NFKC, suppression des soft hyphens `\u00ad`, désactivation des césures de mots de fin de ligne `word-\nbreak`).
- [x] **Step 2: Arbitrer la configuration cible et la stack retenue (PyMuPDF 2.0 + C-native OCR + ProcessPool + useToolWorkflow).**

### Task 7.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-to-text.test.ts` et `pdf-to-text-engine.test.ts`).**
- [x] **Step 2: Implémenter le worker Python/handler `pdf-to-text-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 7.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-text-engine.ts`.**
- [x] **Step 2: Raccorder la page `apps/everydaytools/src/pages/pdf-to-text.tsx` sur `useToolWorkflow` (Design Awwwards 4 scènes 100% sanctuarisé).**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 7.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer` & vérification par `spec-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #5.**

---

## Phase 8 : Sixième Outil — `pdf-to-markdown` (#6)

**Problème actuel identifié :**
Actuellement, `pdf-to-markdown` sur le backend (`/convert/pdf-to-markdown` dans `text-markdown-to-docx.ts`) se contente d'un simple dump de texte brut via `pdf_extract.py --mode text`, sans aucune structure Markdown (tableaux perdus, titres non hiérarchisés, listes non formattées, formules absentes). Côté frontend, l'outil utilise un hook custom `usePdfToMarkdownWorkflow` au lieu de `useToolWorkflow`, et un parseur client partiel via `pdfjs-dist` sans tables GFM ni rendu typographique fidèle.

**Objectif du Deep-Dive :**
Faire de `pdf-to-markdown` un convertisseur Markdown haute fidélité (PyMuPDF4LLM 2.0 pour les tableaux GFM, hiérarchie des titres `#` à `###`, blocs de code, listes et lecture séquentielle multi-colonnes), exécuté sous `ProcessPool` avec fallback in-browser `pdfjs-dist` / WASM, adaptateur `pdfToMarkdownEngine`, et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 8.1 : Recherche d'État de l'Art pour PDF to Markdown (2026)
- [x] **Step 1: Diagnostic et benchmark des moteurs d'extraction Markdown :**
  - PyMuPDF4LLM 2.0 (`to_markdown()`) vs Marker vs Nougat vs In-Browser `pdfjs-dist`.
  - Comparatif sur la restitution des tableaux GFM (`| header |`), hiérarchie des titres, listes et code blocks.
- [x] **Step 2: Arbitrer la configuration cible et la stack retenue (PyMuPDF4LLM 2.0 + ProcessPool + useToolWorkflow).**

### Task 8.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-to-markdown.test.ts` et `pdf-to-markdown-engine.test.ts`).**
- [x] **Step 2: Implémenter le worker Python/handler `pdf-to-markdown-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 8.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-markdown-engine.ts`.**
- [x] **Step 2: Raccorder la page `apps/everydaytools/src/pages/pdf-to-markdown.tsx` sur `useToolWorkflow` (Design Awwwards 4 scènes 100% sanctuarisé).**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 8.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer` & vérification par `spec-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #6.**

---

## Phase 9 : Septième Outil — `pdf-to-epub` (#7)

**Problème actuel identifié :**
Actuellement, `pdf-to-epub` manque de pipeline de conversion robuste préservant la pagination, la table des matières (NCX / Nav EPUB3), le flux de texte reflowable, et les images intégrées. L'outil UI doit être branché sur `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

**Objectif du Deep-Dive :**
Faire de `pdf-to-epub` un convertisseur EPUB3 valide et responsive (Pandoc / Calibre / EbookLib Python / PyMuPDF structuré), exécuté sous `ProcessPool`, adaptateur `pdfToEpubEngine`, et raccordement à `useToolWorkflow`.

### Task 9.1 : Recherche d'État de l'Art pour PDF to EPUB (2026)
- [x] **Step 1: Diagnostic et benchmark des moteurs EPUB3 :**
  - Pandoc vs Calibre CLI (`ebook-convert`) vs Python `ebooklib` + PyMuPDF structuré.
  - Évaluation de la conformité EPUB3, reflowabilité, table des matières et assets graphiques.
- [x] **Step 2: Arbitrer la configuration cible et la stack retenue.**

### Task 9.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-to-epub.test.ts` et `pdf-to-epub-engine.test.ts`).**
- [x] **Step 2: Implémenter le worker/handler `pdf-to-epub-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 9.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Créer l'adaptateur de contrat `pdf-to-epub-engine.ts`.**
- [x] **Step 2: Raccorder la page `apps/everydaytools/src/pages/pdf-to-epub.tsx` sur `useToolWorkflow` (Design Awwwards 4 scènes 100% sanctuarisé).**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 9.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Revue de code par le sous-agent `code-reviewer` & vérification par `spec-reviewer`.**
- [x] **Step 3: Test d'honnêteté du jury Awwwards et verrouillage de l'outil #7.**

---

## Phase 10 : Huitième Outil — `pdf-to-image` (#8)

**Problème actuel identifié :**
Actuellement, `pdf-to-image` doit garantir un rendu haute résolution (150/300 DPI) page par page sous format ZIP ou image unique, avec gestion des mémoires volumineuses et sans bloquer l'UI client.

**Objectif du Deep-Dive :**
Rendu haute fidélité via WebWorker client OffscreenCanvas (`pdfjs-dist` à 300 DPI) avec fallback serveur haute performance (Poppler `pdftoppm` sous `ProcessPool`), adaptateur `pdfToImageEngine`, et raccordement à `useToolWorkflow`.

### Task 10.1 : Recherche d'État de l'Art pour PDF to Image (2026)
- [x] **Step 1: Benchmark de rendu vectoriel :** Poppler `pdftoppm` vs MuPDF rasterizer vs client `pdfjs-dist` OffscreenCanvas.
- [x] **Step 2: Arbitrer le mode hybride (Client-first 300 DPI, fallback serveur multi-pages).**

### Task 10.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED.**
- [x] **Step 2: Implémenter le moteur et handler sous `ProcessPool` / WebWorker.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 10.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Créer l'adaptateur `pdf-to-image-engine.ts`.**
- [x] **Step 2: Raccorder `apps/everydaytools/src/pages/pdf-to-image.tsx` sur `useToolWorkflow`.**
- [x] **Step 3: Vérification de conformité visuelle Awwwards.**

### Task 10.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #8.**

---

## Phase 11 : Neuvième Outil — `pdf-to-pdfa` (#9)

**Problème actuel identifié :**
Nécessité de conversion stricte vers la norme d'archivage ISO 19005 (PDF/A-2b / PDF/A-1b) avec intégration de profil colorimétrique ICC sRGB standardisé, validation des polices vectorielles incorporées et métadonnées XMP conformes.

**Objectif du Deep-Dive :**
Moteur Ghostscript 10.x / LibreOffice avec profil ICC sRGB certifié et validation PDF/A sous `ProcessPool`, adaptateur `pdfToPdfaEngine`, et raccordement à `useToolWorkflow`.

### Task 11.1 : Recherche d'État de l'Art PDF/A (2026)
- [x] **Step 1: Benchmark des profils ICC et conformité PDF/A-2b :** Ghostscript 10 vs LibreOffice PDF/A filter.
- [x] **Step 2: Définir la configuration cible et validation VeraPDF.**

### Task 11.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED.**
- [x] **Step 2: Implémenter le handler `pdf-to-pdfa-handler.ts` sous `ProcessPool`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 11.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Créer l'adaptateur `pdf-to-pdfa-engine.ts`.**
- [x] **Step 2: Raccorder `apps/everydaytools/src/pages/pdf-to-pdfa.tsx` sur `useToolWorkflow`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 11.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #9.**

---

## Phase 12 : Dixième Outil — `pdf-metadata` (#10)

**Problème actuel identifié :**
Édition et nettoyage sécurisé des métadonnées PDF (Titre, Auteur, Sujet, Mots-clés, Créateur, Date de modification) sans altération du flux vectoriel et avec suppression des identifiants sensibles.

**Objectif du Deep-Dive :**
Moteur instantané in-browser (Client `pdf-lib` + XMP parsing) avec fallback serveur `qpdf / exiftool`, adaptateur `pdfMetadataEngine`, et raccordement à `useToolWorkflow`.

### Task 12.1 : Recherche d'État de l'Art Métadonnées PDF
- [x] **Step 1: Benchmark lecture/écriture XMP et Info dict :** `pdf-lib` vs `qpdf` vs `exiftool`.
- [x] **Step 2: Définir l'arbitrage in-browser 100% privé.**

### Task 12.2 : Implémentation TDD du Moteur
- [x] **Step 1: Tests TDD RED.**
- [x] **Step 2: Implémentation de l'engine et handler.**
- [x] **Step 3: Tests GREEN.**

### Task 12.3 : Branchage UI
- [x] **Step 1: Créer l'adaptateur `pdf-metadata-engine.ts`.**
- [x] **Step 2: Raccorder `apps/everydaytools/src/pages/pdf-metadata.tsx` sur `useToolWorkflow`.**

### Task 12.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation finale et verrouillage du Sprint 1.**

---

## Phase 13 : Onzième Outil — `pdf-compress` (#11)

**Problème actuel identifié :**
Actuellement, `pdf-compress` s'appuie sur un hook ad-hoc `usePdfCompressWorkflow` et un appel serveur direct sans contrat unifié `ToolEngineContract` / `useToolWorkflow`, sans garantie mathématique de non-régression de taille (`sizeAfter <= sizeBefore`), et sans linéarisation QPDF pour fast web view.

**Objectif du Deep-Dive :**
Moteur de compression hybride haute performance : Ghostscript 10 (`-dPDFSETTINGS=/screen`, `/ebook`, `/printer`, `/prepress`, downsampling bi-cubique d'images) sous `ProcessPool` avec fallback in-browser, linéarisation QPDF (`--linearize`), adaptateur `pdfCompressEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 13.1 : Recherche d'État de l'Art Compression PDF (2026)
- [x] **Step 1: Diagnostic et benchmark des moteurs de compression :**
  - Ghostscript 10 (`-dPDFSETTINGS`, downsample DPI) vs QPDF (`--recompress-flate`, `--object-streams=generate`) vs Mutool clean.
  - Garantie de taille : retour du fichier d'origine si la taille compressée est supérieure.
- [x] **Step 2: Produire la matrice comparative et spécifier l'architecture.**

### Task 13.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-compress.test.ts` et `pdf-compress-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler sous `ProcessPool` et l'adaptateur `pdf-compress-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 13.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/pdf-compress.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Conserver exactement la Dropzone canonique, le sélecteur de présets, la barre de progression réelle et le résultat.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique.**

### Task 13.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #11.**

---

## Phase 14 : Douzième Outil — `pdf-merge` (#12)

**Problème actuel identifié :**
Actuellement, `pdf-merge` utilise un hook custom `usePdfMergeWorkflow` au lieu du contrat unifié `useToolWorkflow`. L'outil doit garantir un assemblage in-browser 100% privé via `pdf-lib` (avec préservation des formulaires interactifs AcroForm, signets et métadonnées), zéro upload réseau, avec fallback QPDF serveur si PDF corrompu ou protégé.

**Objectif du Deep-Dive :**
Moteur d'assemblage multi-fichiers instantané in-browser (`pdf-lib`), adaptateur unifié `pdfMergeEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 14.1 : Recherche d'État de l'Art Fusion PDF (2026)
- [x] **Step 1: Benchmark in-browser vs serveur :** `pdf-lib` (`copyPages`, préservation AcroForms) vs QPDF `--empty --pages`.
- [x] **Step 2: Arbitrer la configuration in-browser 100% locale et privée.**

### Task 14.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED pour la fusion multi-PDF.**
- [x] **Step 2: Implémenter l'adaptateur de moteur `pdf-merge-engine.ts` et handler fallback.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 14.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-merge.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-merge-workflow.ts`.**
- [x] **Step 3: Vérification de conformité Awwwards.**

### Task 14.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #12.**

---

## Phase 15 : Treizième Outil — `pdf-split` (#13)

**Problème actuel identifié :**
Actuellement, `pdf-split` repose sur un hook spécifique `usePdfSplitWorkflow` non standardisé. L'outil doit supporter la découpe par pages individuelles, par plages personnalisées (`1-3, 5, 7-9`) et exporter soit un PDF ciblé, soit une archive ZIP de pages, 100% in-browser et sans délai artificiel.

**Objectif du Deep-Dive :**
Moteur de découpage in-browser (`pdf-lib` + JSZip), adaptateur `pdfSplitEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 15.1 : Recherche d'État de l'Art Découpage PDF (2026)
- [x] **Step 1: Benchmark du découpage et parsing de plages :** `pdf-lib` + JSZip vs QPDF CLI.
- [x] **Step 2: Spécifier la gestion mémoire des gros PDF multi-pages.**

### Task 15.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (plages, pages simples, erreurs de syntaxe).**
- [x] **Step 2: Implémenter le moteur `pdf-split-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 15.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-split.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-split-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 15.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #13.**

---

## Phase 16 : Quatorzième Outil — `pdf-rotate` (#14)

**Problème actuel identifié :**
Actuellement, `pdf-rotate` utilise `usePdfRotateWorkflow`. La rotation doit opérer au niveau des métadonnées géométriques des pages (`/Rotate` dict entry) sans recalcul raster ni perte de netteté vectorielle, en sub-10ms in-browser, avec options par page ou globale (90°, 180°, 270°).

**Objectif du Deep-Dive :**
Moteur de rotation vectorielle in-browser (`pdf-lib` `page.setRotation`), adaptateur `pdfRotateEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé.

### Task 16.1 : Recherche d'État de l'Art Rotation PDF (2026)
- [x] **Step 1: Benchmark de rotation non destructive :** `pdf-lib` in-browser vs QPDF `--rotate`.
- [x] **Step 2: Arbitrer la solution in-browser native instantanée.**

### Task 16.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (rotations cumulées, 90/180/270, conservation vectorielle).**
- [x] **Step 2: Implémenter le moteur `pdf-rotate-engine.ts`.**
- [x] **Step 3: Tests GREEN.**

### Task 16.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-rotate.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-rotate-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 16.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation finale et verrouillage du Sprint 2.**

---

## Phase 17 : Quinzième Outil — `pdf-protect` (#15)

**Problème actuel identifié :**
Actuellement, `pdf-protect` utilise `usePdfProtectWorkflow`. Le chiffrement doit appliquer les standards PDF ISO 32000 (AES-256 / Standard 128-bit) pour protéger les documents via mot de passe utilisateur et propriétaire, avec gestion fine des permissions (impression, copie, modification).

**Objectif du Deep-Dive :**
Moteur de protection haute sécurité (QPDF `--encrypt` sous `ProcessPool` pour AES-256 standard + fallback in-browser si possible), adaptateur `pdfProtectEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 17.1 : Recherche d'État de l'Art Chiffrement PDF (2026)
- [x] **Step 1: Benchmark du chiffrement PDF :** QPDF AES-256 vs PyMuPDF vs solutions WASM/in-browser.
- [x] **Step 2: Spécifier la matrice de permissions et compatibilité Adobe Acrobat.**

### Task 17.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (mots de passe vides, robustesse AES, permissions).**
- [x] **Step 2: Implémenter le handler backend et l'adaptateur `pdf-protect-engine.ts`.**
- [x] **Step 3: Tests GREEN.**

### Task 17.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-protect.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-protect-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 17.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #15.**

---

## Phase 18 : Seizième Outil — `pdf-unlock` (#16)

**Problème actuel identifié :**
Actuellement, `pdf-unlock` s'appuie sur `usePdfUnlockWorkflow`. L'outil doit permettre de déverrouiller un document PDF protégé par mot de passe utilisateur ou de supprimer les restrictions de permissions (mot de passe propriétaire) de manière propre et pérenne.

**Objectif du Deep-Dive :**
Moteur de déchiffrement haute performance (QPDF `--decrypt` sous `ProcessPool` / pdf-lib in-browser), adaptateur `pdfUnlockEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 18.1 : Recherche d'État de l'Art Déchiffrement PDF (2026)
- [x] **Step 1: Benchmark du déchiffrement :** QPDF `--decrypt` vs pdf-lib in-browser.
- [x] **Step 2: Spécifier la gestion des erreurs de mot de passe incorrect et corruption.**

### Task 18.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (mot de passe valide, invalide, document non chiffré).**
- [x] **Step 2: Implémenter le handler backend et l'adaptateur `pdf-unlock-engine.ts`.**
- [x] **Step 3: Tests GREEN.**

### Task 18.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-unlock.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-unlock-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 18.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #16.**

---

## Phase 19 : Dix-septième Outil — `pdf-watermark` (#17)

**Problème actuel identifié :**
Actuellement, `pdf-watermark` utilise `usePdfWatermarkWorkflow`. L'application de filigranes (texte vectoriel ou image PNG/SVG en calque) doit être précise, supporter l'opacité alpha, l'angle de rotation et le centrage optique sans recalcul matriciel lourd.

**Objectif du Deep-Dive :**
Moteur de filigrane in-browser vectoriel instantané (`pdf-lib` vector overlay) avec fallback serveur sous `ProcessPool`, adaptateur `pdfWatermarkEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 19.1 : Recherche d'État de l'Art Filigrane PDF (2026)
- [x] **Step 1: Benchmark vector overlay :** `pdf-lib` in-browser vs QPDF vs PyMuPDF.
- [x] **Step 2: Spécifier la gestion des calques (over vs under) et gestion des polices embarquées.**

### Task 19.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (filigrane texte, image, opacité, rotation).**
- [x] **Step 2: Implémenter le moteur `pdf-watermark-engine.ts`.**
- [x] **Step 3: Tests GREEN.**

### Task 19.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-watermark.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-watermark-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 19.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation et verrouillage de l'outil #17.**

---

## Phase 20 : Dix-huitième Outil — `pdf-page-numbers` (#18)

**Problème actuel identifié :**
Actuellement, `pdf-page-numbers` utilise `usePdfPageNumbersWorkflow`. La pagination dynamique (format `{page}/{total}`, numérotation romaine/arabe, positionnement coins/centre) doit être nette, vectorielle et s'adapter automatiquement aux dimensions des différentes pages du PDF.

**Objectif du Deep-Dive :**
Moteur de numérotation in-browser instantané (`pdf-lib`), adaptateur `pdfPageNumbersEngine` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 20.1 : Recherche d'État de l'Art Numérotation de Pages (2026)
- [x] **Step 1: Benchmark de pagination :** `pdf-lib` in-browser vs solutions backend.
- [x] **Step 2: Spécifier le positionnement dynamique et le respect des marges imprimables.**

### Task 20.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests TDD RED (formats de labels, alignements, marges).**
- [x] **Step 2: Implémenter le moteur `pdf-page-numbers-engine.ts`.**
- [x] **Step 3: Tests GREEN.**

### Task 20.3 : Branchage sur l'Interface UI Existante
- [x] **Step 1: Raccorder `apps/everydaytools/src/pages/pdf-page-numbers.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-page-numbers-workflow.ts`.**
- [x] **Step 3: Vérification Awwwards.**

### Task 20.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline mécanique.**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation finale et verrouillage du Sprint 3.**

---

## Phase 21 : Dix-neuvième Outil — `pdf-repair` (#19, Sprint 4)

**Problème actuel identifié :**
Actuellement, `pdf-repair` s'appuie sur un hook ad-hoc `usePdfRepairWorkflow` au lieu du contrat universel `ToolEngineContract` / `useToolWorkflow`. Côté backend, `apps/api-server/src/routes/pdf/pdf-optimize.ts` appelle `repairPdfBuffer` via `execFileAsync` direct sans isolation sous `ProcessPool`, sans timeout dur supervisé et sans gestion fine d'annulation `AbortSignal`.

**Objectif du Deep-Dive :**
Moteur de réparation haute fidélité hybride :
1. Client-Side first via `pdf-lib` (sub-20ms, 100% privé, sans transfert réseau pour corruptions légères et xref brisées).
2. Repli Serveur sous `ProcessPool` avec QPDF (`--warning-exit-0 --linearize`) et Ghostscript (`pdfwrite -dPDFSETTINGS=/prepress`) pour corruptions sévères.
3. Adaptateur `pdfRepairEngine` conforme à `ToolEngineContract<File, PdfRepairExecuteOptions, Blob>` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 21.1 : Recherche d'État de l'Art Réparation PDF (2026)
- [x] **Step 1: Benchmark des techniques de réparation PDF :** `pdf-lib` in-browser vs QPDF vs Ghostscript PostScript rebuild.
- [x] **Step 2: Spécifier la matrice de décision et les codes d'erreur.**

### Task 21.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-repair.test.ts` et `pdf-repair-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `pdf-repair-handler.ts` sous `ProcessPool` et l'adaptateur frontend `pdf-repair-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 21.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/pdf-repair.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-repair-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées).**

### Task 21.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #19.**

---

## Phase 22 : Vingtième Outil — `reorder-pdf` (#20, Sprint 4)

**Problème actuel identifié :**
Actuellement, `reorder-pdf` s'appuie sur un hook ad-hoc `usePdfReorderWorkflow` volumineux au lieu de `ToolEngineContract` / `useToolWorkflow`. Côté backend, `apps/api-server/src/routes/pdf/pdf-transform.ts` possède une route inline `/tools/pdf-reorder` non standardisée qui n'utilise pas l'isolation `ProcessPool` ni la standardisation modulaire des handlers (`pdf-merge-handler`, `pdf-split-handler`, `pdf-rotate-handler`).

**Objectif du Deep-Dive :**
Moteur de réordonnancement de pages PDF haute fidélité hybride :
1. Client-Side first via `pdf-lib` (`dest.copyPages(src, pageIndices)` — sub-20ms, 100% privé, sans upload réseau, vectoriel pur sans perte de netteté).
2. Repli Serveur sous `ProcessPool` avec QPDF (`qpdf --empty --pages input.pdf <pages> -- output.pdf --linearize`) pour documents lourds ou avec formulaires AcroForm complexes.
3. Adaptateur `pdfReorderEngine` conforme à `ToolEngineContract<File, PdfReorderExecuteOptions, Blob>` et raccordement à `useToolWorkflow` avec design Awwwards 100% sanctuarisé (< 300 LOC).

### Task 22.1 : Recherche d'État de l'Art Réordonnancement PDF (2026)
- [x] **Step 1: Benchmark des techniques de réordonnancement :** `pdf-lib` copyPages in-browser vs QPDF pages syntax vs mutool.
- [x] **Step 2: Spécifier la matrice de validation (indices 1-based, suppression de pages, inversion d'ordre, pagination multiple).**

### Task 22.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-reorder.test.ts` et `pdf-reorder-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `pdf-reorder-handler.ts` sous `ProcessPool` et l'adaptateur frontend `pdf-reorder-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 22.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/reorder-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-reorder-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, drag & drop de miniatures fluide).**

### Task 22.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #20.**

---

## Phase 23 : Vingt-et-unième Outil — `pdf-ocr` (#21, Sprint 4)

**Problème actuel identifié :**
Actuellement, `pdf-ocr` repose sur un hook personnalisé `use-pdf-ocr-workflow.ts` au lieu de `ToolEngineContract` / `useToolWorkflow`. Côté backend, `apps/api-server/src/routes/pdf/pdf-ocr.ts` et `pdf-ocr-logic.ts` exécutent Ghostscript et Tesseract sans passer par l'infrastructure standard `ProcessPool`, sans pool de processus formalisé ni handler standardisé dans `routes/convert/` (comme les autres outils du hub).

**Objectif du Deep-Dive :**
Moteur d'OCR PDF haute performance et résilient :
1. Recherche d'état de l'art sur l'OCR de documents PDF multi-pages (2026) : arbitrage extraction texte natif vs rastérisation Ghostscript 200 DPI + Tesseract OCR (WASM/CLI).
2. Handler backend `pdf-ocr-handler.ts` exécuté sous `ProcessPool` avec isolation éphémère dans `/tmp/everydaytools/<uuid>` et nettoyage garanti en bloc `finally`.
3. Support multilingue robuste (fra, eng, spa, deu, etc.) avec détection automatique et extraction de métadonnées (`charCount`, `wordCount`, `totalPages`, `method`).
4. Adaptateur frontend `pdfOcrEngine` conforme à `ToolEngineContract<File, PdfOcrExecuteOptions, Blob>` retournant un blob `text/plain;charset=utf-8` et des métadonnées enrichies.
5. Raccordement de la page `apps/everydaytools/src/pages/pdf-ocr.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging avec sélecteur de langue -> Conduit cinétique -> Result avec `CodeWorkspace` d'inspection de texte et `DocumentNextActionModal`).
6. Suppression du hook obsolète `use-pdf-ocr-workflow.ts` (< 300 LOC respecté partout).

### Task 23.1 : Recherche d'État de l'Art OCR PDF (2026)
- [x] **Step 1: Benchmark des techniques OCR pour documents PDF :** Native text detection fast-path vs rasterization Ghostscript/Poppler + Tesseract OCR.
- [x] **Step 2: Spécifier la matrice de résilience et les formats de sortie (TXT UTF-8 avec pagination, métadonnées de comptage).**

### Task 23.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`pdf-ocr-handler.test.ts` et `pdf-ocr-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `pdf-ocr-handler.ts` sous `ProcessPool` et l'adaptateur frontend `pdf-ocr-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 23.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/pdf-ocr.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-pdf-ocr-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, sélecteur de langue, `CodeWorkspace` d'inspection).**

### Task 23.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #21.**

---

## Phase 24 : Vingt-deuxième Outil — `ocr` (#22, Sprint 4)

**Problème actuel identifié :**
Actuellement, `ocr` repose sur un hook personnalisé `use-ocr-workflow.ts` au lieu de `ToolEngineContract` / `useToolWorkflow`. Côté backend, `apps/api-server/src/routes/extract-tools.ts` gère `POST /extract/ocr` de façon monolithique, sans passer par l'infrastructure modulaire `ProcessPool` ni handler dédié dans `routes/convert/`, et importe des fonctions de l'ancien fichier `pdf-ocr-logic.ts`.

**Objectif du Deep-Dive :**
Moteur d'OCR Image haute performance et résilient :
1. Recherche d'état de l'art sur l'OCR d'images (PNG, JPG, WEBP, TIFF, BMP, GIF) : prétraitement Sharp (orientation EXIF, redimensionnement adaptatif <= 4000px, normalisation contraste binaire) et arbitrage Tesseract CLI native vs Tesseract.js.
2. Handler backend `image-ocr-handler.ts` sous `ProcessPool` avec isolation éphémère `/tmp/everydaytools/<uuid>` et nettoyage garanti en bloc `finally`.
3. Support multilingue unifié via `resolveTesseractLanguages` partagé.
4. Adaptateur frontend `imageOcrEngine` conforme à `ToolEngineContract<File, ImageOcrExecuteOptions, Blob>` avec stratégie en cascade (serveur d'abord -> repli WebWorker Tesseract.js local).
5. Raccordement de la page `apps/everydaytools/src/pages/ocr.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging avec sélecteur de langue -> Conduit cinétique -> Result avec `CodeWorkspace` d'inspection et continuum modal).
6. Suppression du hook obsolète `use-ocr-workflow.ts` (< 300 LOC respecté partout).

### Task 24.1 : Recherche d'État de l'Art OCR Image (2026)
- [x] **Step 1: Benchmark du pipeline de prétraitement d'image (Sharp grayscale, contrast stretch, EXIF auto-rotate, dimension clamp) et de reconnaissance Tesseract.**
- [x] **Step 2: Spécifier la matrice de résilience et les formats de sortie (TXT UTF-8, métadonnées de comptage mots/caractères).**

### Task 24.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`image-ocr-handler.test.ts` et `image-ocr-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `image-ocr-handler.ts` sous `ProcessPool` et l'adaptateur frontend `image-ocr-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 24.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/ocr.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-ocr-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, sélecteur de langue, `CodeWorkspace` d'inspection).**

### Task 24.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #22 (clôture du Sprint 4 !).**

---

## Phase 25 : Vingt-troisième Outil — `word-to-pdf` (#23, Sprint 5)

**Problème actuel identifié :**
Actuellement, `word-to-pdf` repose sur un hook personnalisé volumineux `use-word-to-pdf-workflow.ts` au lieu de `ToolEngineContract` / `useToolWorkflow`. Côté backend, `apps/api-server/src/routes/docs/office-to-pdf.ts` gère plusieurs outils bureautiques de manière monolithique sans handler dédié dans `routes/convert/`, sans ProcessPool unifié ni headers RFC 5987 / RFC 6266 standardisés.

**Objectif du Deep-Dive :**
Moteur de conversion Word vers PDF haute fidélité :
1. Recherche d'état de l'art sur la conversion bureautique Word (`.docx`, `.doc`) vers PDF (2026) : arbitrage Gotenberg 8 vs LibreOffice 24.2+ headless sous `ProcessPool` avec fallback sémantique Mammoth.js + HTML to PDF.
2. Handler backend `word-to-pdf-handler.ts` sous `ProcessPool` avec isolation éphémère `/tmp/everydaytools/<uuid>`, profil utilisateur durci, et nettoyage garanti en bloc `finally`.
3. Support de la linéarisation QPDF (`--linearize`) pour ouverture instantanée dans le navigateur (Fast Web View).
4. Adaptateur frontend `wordToPdfEngine` conforme à `ToolEngineContract<File, WordToPdfExecuteOptions, Blob>`.
5. Raccordement de la page `apps/everydaytools/src/pages/word-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging -> Conduit cinétique -> Result avec aperçu PDF et NextActionModal).
6. Suppression du hook obsolète `use-word-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 25.1 : Recherche d'État de l'Art Conversion Word en PDF (2026)
- [x] **Step 1: Benchmark des moteurs de conversion bureautique (Gotenberg vs LibreOffice headless vs Mammoth semantic fallback).**
- [x] **Step 2: Spécifier la matrice de résilience et les formats de sortie (PDF 1.7 linéarisé, Content-Disposition RFC 5987).**

### Task 25.2 : Implémentation TDD du Moteur Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`word-to-pdf.test.ts` et `word-to-pdf-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `word-to-pdf-handler.ts` sous `ProcessPool` et l'adaptateur frontend `word-to-pdf-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 25.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/word-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-word-to-pdf-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, prévisualisation PDF, modal continuum).**

### Task 25.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #23.**

---

## Phase 26 : Vingt-quatrième Outil — `word-to-text` (#24, Sprint 5)

**Problème actuel identifié :**
Actuellement, `word-to-text` repose sur un hook personnalisé volumineux `use-word-to-text-workflow.ts` (220 LOC) au lieu de `ToolEngineContract` / `useToolWorkflow`. Côté backend, il n'existe pas de handler dédié unifié pour l'extraction de texte depuis les fichiers Word (`.doc` historiques ou `.docx`), obligeant l'application à échouer si un `.doc` binaire ancien est soumis et que le client ne peut pas le décoder avec Mammoth.

**Objectif du Deep-Dive :**
Moteur d'extraction de texte Word hybride haute performance :
1. Recherche d'état de l'art sur l'extraction de texte Word (2026) : architecture hybride client-first (Mammoth.js < 15ms pour `.docx`) avec fallback serveur transparent (LibreOffice headless `txt:Text (encoded):UTF8` sous `ProcessPool` avec suppression du BOM UTF-8 pour `.doc` binaire OLE2).
2. Handler backend `word-to-text-handler.ts` sous `ProcessPool` avec isolation éphémère `/tmp/everydaytools/<uuid>`, export `txt:Text` UTF-8, et nettoyage garanti en bloc `finally`.
3. Support complet des statistiques de comptage (mots, caractères avec et sans espaces, lignes).
4. Adaptateur frontend `wordToTextEngine` conforme à `ToolEngineContract<File, WordToTextExecuteOptions, WordToTextEngineResult>`.
5. Raccordement de la page `apps/everydaytools/src/pages/word-to-text.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging -> Conduit cinétique -> Result avec `TextPreviewDialog`, `CopyButton` et `DocumentNextActionModal`).
6. Suppression du hook obsolète `use-word-to-text-workflow.ts` (< 300 LOC respecté partout).

### Task 26.1 : Recherche d'État de l'Art Extraction de Texte Word (2026)
- [x] **Step 1: Benchmark des moteurs d'extraction (Mammoth.js vs LibreOffice headless txt vs python-docx).**
- [x] **Step 2: Spécifier la matrice de résilience, le fallback .doc avec suppression de BOM et les formats de sortie (TXT UTF-8, statistiques).**

### Task 26.2 : Implémentation TDD du Moteur Hybride Haute Performance
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`word-to-text.test.ts` et `word-to-text-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `word-to-text-handler.ts` sous `ProcessPool` et l'adaptateur frontend `word-to-text-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 26.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/word-to-text.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-word-to-text-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, aperçu texte, copie, modal continuum).**

### Task 26.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #24.**

---

## Phase 27 : Vingt-cinquième Outil — `word-to-markdown` (#25, Sprint 5)

**Problème actuel identifié :**
Actuellement, `word-to-markdown` repose sur un hook personnalisé `use-word-to-markdown-workflow.ts` (190 LOC). Il utilise Turndown par défaut qui dégrade et supprime complètement les tableaux de Word, les aplatissant en simples paragraphes. Côté backend, il n'y a pas de handler unifié sous `ProcessPool` pour convertir les fichiers `.doc` binaires (OLE2) en Markdown avec intégrité des tableaux GFM.

**Objectif du Deep-Dive :**
Moteur Word to Markdown hybride haute fidélité (GFM) :
1. Recherche d'état de l'art sur la conversion Word -> Markdown (2026) : Mammoth.js + Turndown enrichi de règles GFM (tableaux avec séparateurs `| --- |`, échappement des pipes et conservation du formatage en ligne).
2. Handler backend `word-to-markdown-handler.ts` sous `ProcessPool` avec fallback LibreOffice pour les fichiers `.doc` legacy, nettoyage BOM UTF-8, et génération RFC 5987.
3. Adaptateur frontend `wordToMarkdownEngine` conforme à `ToolEngineContract<File, WordToMarkdownExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/word-to-markdown.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging -> Conduit cinétique -> Result avec `TextPreviewDialog`, `CopyButton` et `DocumentNextActionModal`).
5. Nettoyage du hook obsolète `use-word-to-markdown-workflow.ts` (< 300 LOC respecté partout).

### Task 27.1 : Recherche d'État de l'Art Word to Markdown (2026)
- [x] **Step 1: Benchmark empirique des moteurs (Mammoth + Turndown GFM vs LibreOffice).**
- [x] **Step 2: Spécifier la matrice de résilience, la règle GFM Tables, et les formats de sortie (.md UTF-8).**

### Task 27.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`word-to-markdown.test.ts` et `word-to-markdown-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `word-to-markdown-handler.ts` sous `ProcessPool` et l'adaptateur frontend `word-to-markdown-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 27.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/word-to-markdown.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-word-to-markdown-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, aperçu texte/markdown, copie, modal continuum).**

### Task 27.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #25.**

---

## Phase 28 : Vingt-sixième Outil — `word-to-html` (#26, Sprint 5)

**Problème actuel identifié :**
Actuellement, `word-to-html` repose sur un hook personnalisé volumineux `use-word-to-html-workflow.ts` (190 LOC). Il ne gère pas de wrapper HTML5 complet (doctype, viewport, styles de base) pour les fichiers téléchargés, et côté backend, il n'y a pas de handler unifié sous `ProcessPool` pour convertir les fichiers `.doc` binaires (OLE2) en HTML sémantique avec nettoyage de BOM et calcul des métriques statistiques.

**Objectif du Deep-Dive :**
Moteur Word to HTML hybride haute fidélité (HTML5) :
1. Recherche d'état de l'art sur la conversion Word -> HTML (2026) : Mammoth.js pour les `.docx` avec conversion automatique des images en data URIs base64, plus wrapper HTML5 sémantique et responsive.
2. Handler backend `word-to-html-handler.ts` sous `ProcessPool` avec fallback LibreOffice pour les fichiers `.doc` legacy, nettoyage BOM UTF-8, et génération RFC 5987.
3. Adaptateur frontend `wordToHtmlEngine` conforme à `ToolEngineContract<File, WordToHtmlExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/word-to-html.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging -> Conduit cinétique -> Result avec `TextPreviewDialog`, `CopyButton` et `DocumentNextActionModal`).
5. Nettoyage du hook obsolète `use-word-to-html-workflow.ts` (< 300 LOC respecté partout).

### Task 28.1 : Recherche d'État de l'Art Word to HTML (2026)
- [x] **Step 1: Benchmark empirique des moteurs (Mammoth vs LibreOffice headless).**
- [x] **Step 2: Spécifier la matrice de résilience, le support standalone HTML5 et les formats de sortie (.html UTF-8).**

### Task 28.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`word-to-html.test.ts` et `word-to-html-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `word-to-html-handler.ts` sous `ProcessPool` et l'adaptateur frontend `word-to-html-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 28.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/word-to-html.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-word-to-html-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, aperçu code HTML, copie, modal continuum).**

### Task 28.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #26.**

---

## Phase 29 : Vingt-septième Outil — `word-to-epub` (#27, Sprint 5)

**Problème actuel identifié :**
Actuellement, `word-to-epub` repose sur un hook personnalisé volumineux `use-word-to-epub-workflow.ts`. Le pipeline de conversion Word (.docx / .doc) vers EPUB doit produire un fichier EPUB 3.x valide avec métadonnées conformes (titre, auteur, langue, identifiant unique, table des matières nav.xhtml / toc.ncx, chapitrage propre et styles CSS intégrés), tout en restant sous `ProcessPool` avec fallback LibreOffice pour les formats `.doc`.

**Objectif du Deep-Dive :**
Moteur Word to EPUB hybride haute fidélité :
1. Recherche d'état de l'art sur la conversion Word -> EPUB (2026) : Mammoth / Pandoc / EPubGen sous `ProcessPool` pour générer un fichier `.epub` aux spécifications IDPF EPUB 3.
2. Handler backend `word-to-epub-handler.ts` sous `ProcessPool` avec métadonnées personnalisables, couverture optionnelle et streaming RFC 5987.
3. Adaptateur frontend `wordToEpubEngine` conforme à `ToolEngineContract<File, WordToEpubExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/word-to-epub.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Dropzone -> Staging -> Conduit cinétique -> Result avec `DocumentNextActionModal`).
5. Nettoyage du hook obsolète `use-word-to-epub-workflow.ts` (< 300 LOC respecté partout).

### Task 29.1 : Recherche d'État de l'Art Word to EPUB (2026)
- [x] **Step 1: Benchmark empirique des moteurs de génération EPUB (Pandoc vs EPubGen/Mammoth vs Calibre ebook-convert).**
- [x] **Step 2: Spécifier la matrice de compatibilité liseuses (Kindle, Apple Books, Kobo) et conformité EPUB 3.**

### Task 29.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`word-to-epub.test.ts` et `word-to-epub-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `word-to-epub-handler.ts` sous `ProcessPool` et l'adaptateur frontend `word-to-epub-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 29.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/word-to-epub.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-word-to-epub-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 29.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #27.**

---

## Phase 30 : Vingt-huitième Outil — `excel-to-pdf` (#28, Sprint 5)

**Problème actuel identifié :**
Actuellement, `excel-to-pdf` convertit les tableurs (.xlsx, .xls, .ods, .csv) en PDF. Le pipeline nécessite un rendu vectoriel haute fidélité préservant la mise en page des grilles, cellules fusionnées, formats monétaires, formules, graphiques et polices via LibreOffice headless sous `ProcessPool`, avec fallback JavaScript pur (XLSX + pdfkit) et raccordement strict sur `useToolWorkflow` (< 300 LOC partout).

**Objectif du Deep-Dive :**
Moteur Excel to PDF haute fidélité :
1. Recherche d'état de l'art sur la conversion Excel -> PDF (2026) : options de pagination LibreOffice Calc (ajuster à la largeur de page, orientation paysage/portrait automatique, répétition des en-têtes de colonnes).
2. Handler backend `excel-to-pdf-handler.ts` sous `ProcessPool` avec fallback tableur pur et streaming RFC 5987.
3. Adaptateur frontend `excelToPdfEngine` conforme à `ToolEngineContract<File, ExcelToPdfExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/excel-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques.
5. Nettoyage des hooks obsolètes et tests exhaustifs (< 300 LOC respecté partout).

### Task 30.1 : Recherche d'État de l'Art Excel to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs de conversion Excel vers PDF (LibreOffice Calc headless vs SheetJS + pdfkit).**
- [x] **Step 2: Spécifier la matrice de pagination (ajustement automatique à la largeur de page A4/Letter, orientation paysage intelligente).**

### Task 30.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`excel-to-pdf.test.ts` et `excel-to-pdf-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `excel-to-pdf-handler.ts` sous `ProcessPool` et l'adaptateur frontend `excel-to-pdf-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 30.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/excel-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-excel-to-pdf-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 30.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #28.**

---

## Phase 31 : Vingt-neuvième Outil — `excel-to-csv` (#29, Sprint 5)

**Problème actuel identifié :**
Actuellement, `excel-to-csv` exporte des tableurs en fichiers CSV délimités. Il doit supporter la sélection de feuille, le choix de délimiteur (virgule `,`, point-virgule `;`, tabulation `\t`), l'encodage (UTF-8 avec ou sans BOM pour compatibilité Excel Windows), et l'échappement rigoureux RFC 4180 sous architecture `useToolWorkflow`.

**Objectif du Deep-Dive :**
Moteur Excel to CSV haute fidélité :
1. Recherche d'état de l'art sur l'exportation CSV (2026) : encodage UTF-8 BOM vs standard, gestion des dates et formules, échappement RFC 4180.
2. Handler backend `excel-to-csv-handler.ts` sous `ProcessPool`.
3. Adaptateur frontend `excelToCsvEngine` conforme à `ToolEngineContract<File, ExcelToCsvExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/excel-to-csv.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques.
5. Nettoyage des hooks obsolètes et tests exhaustifs (< 300 LOC respecté partout).

### Task 31.1 : Recherche d'État de l'Art Excel to CSV (2026)
- [x] **Step 1: Benchmark empirique des parsers et générateurs CSV (SheetJS vs fast-csv).**
- [x] **Step 2: Spécifier la matrice de délimiteurs et encodages (UTF-8 avec/sans BOM, virgule, point-virgule).**

### Task 31.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`excel-to-csv.test.ts` et `excel-to-csv-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `excel-to-csv-handler.ts` et l'adaptateur frontend `excel-to-csv-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 31.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/excel-to-csv.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-excel-to-csv-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 31.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #29.**

---

## Phase 32 : Trentième Outil — `csv-to-excel` (#30, Sprint 5)

**Problème actuel identifié :**
Actuellement, `csv-to-excel` repose sur un hook personnalisé volumineux `use-csv-to-excel-workflow.ts` (258 LOC). Côté backend, il n'existe aucun handler dans `apps/api-server/src/routes/convert/` pour convertir des fichiers CSV en classeurs Excel (.xlsx). L'outil doit supporter les délimiteurs variés, les encodages (UTF-8, Windows-1252), l'auto-dimensionnement des colonnes pour éviter l'affichage de `###` dans Excel, et le respect strict du contrat universel `ToolEngineContract` / `useToolWorkflow` avec préservation des modes Upload et Paste.

**Objectif du Deep-Dive :**
Moteur CSV to Excel haute fidélité :
1. Recherche d'état de l'art sur la conversion CSV -> XLSX (2026) : encodages, parsing RFC 4180 via PapaParse, génération OOXML via SheetJS (`xlsx`) avec auto-dimensionnement de colonnes (`!cols`).
2. Handler backend `csv-to-excel-handler.ts` sous Express 5 avec support des requêtes multipart et JSON.
3. Adaptateur frontend `csvToExcelEngine` conforme à `ToolEngineContract<File, CsvToExcelExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/csv-to-excel.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (ModeSelector Upload/Paste, Staging avec Delimiter/Encoding, Conduit, Result).
5. Nettoyage des hooks obsolètes et tests exhaustifs (< 300 LOC respecté partout).

### Task 32.1 : Recherche d'État de l'Art CSV to Excel (2026)
- [x] **Step 1: Benchmark empirique des parsers et générateurs XLSX (`docs/research/csv-to-excel-research.md`).**
- [x] **Step 2: Spécifier la matrice de délimiteurs, encodages et dimensionnement des colonnes.**

### Task 32.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`csv-to-excel.test.ts` et `csv-to-excel-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `csv-to-excel-handler.ts` et l'adaptateur frontend `csv-to-excel-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 32.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/csv-to-excel.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le hook obsolète `use-csv-to-excel-workflow.ts`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 32.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #30.**

---

## Phase 33 : Trente-et-unième Outil — `csv-to-json` (#31, Sprint 5)

**Problème actuel identifié :**
Actuellement, `csv-to-json` utilise un hook personnalisé `use-csv-json-workflow.ts` au lieu de l'architecture universelle `ToolEngineContract` / `useToolWorkflow`. Côté backend, il n'existe pas d'endpoint dédié pour la conversion CSV vers JSON avec gestion fine du typage, des formats de sortie (`array-of-objects` vs `2d-array`), de l'indentation et des headers RFC 5987.

**Objectif du Deep-Dive :**
Moteur CSV to JSON haute fidélité :
1. Recherche d'état de l'art sur la conversion CSV -> JSON (2026) : encodages, typage dynamique sans perte des zéros initiaux, support bimodal (tableau d'objets ou matrice 2D), options d'indentation.
2. Handler backend `csv-to-json-handler.ts` sous Express 5 avec support des requêtes multipart et JSON.
3. Adaptateur frontend `csvToJsonEngine` conforme à `ToolEngineContract<File, CsvToJsonExecuteOptions, Blob>`.
4. Raccordement de `apps/everydaytools/src/pages/csv-to-json.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec Delimiter/Format/Indent, Conduit, Result avec aperçu et modal).
5. Nettoyage et tests exhaustifs (< 300 LOC respecté partout).

### Task 33.1 : Recherche d'État de l'Art CSV to JSON (2026)
- [x] **Step 1: Benchmark empirique des parsers et formateurs JSON (`docs/research/csv-to-json-research.md`).**
- [x] **Step 2: Spécifier la matrice de délimiteurs, encodages et formats de sortie.**

### Task 33.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`csv-to-json.test.ts` et `csv-to-json-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `csv-to-json-handler.ts` et l'adaptateur frontend `csv-to-json-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 33.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/csv-to-json.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Nettoyer le code mort et unifier le téléchargement via `downloadBlob`.**
- [x] **Step 3: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 33.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #31.**

---

## Phase 34 : Trente-deuxième Outil — `json-to-csv` (#32, Sprint 5)

**Problème actuel identifié :**
Actuellement, `json-to-csv.tsx` délègue à `CsvToJson` ou au composant de transition `JsonToCsvLegacyBridge.tsx` basé sur le hook historique `useCsvJsonWorkflow.ts`. Côté backend, il n'existe pas d'endpoint dédié `/convert/json-to-csv` pour transformer des structures JSON arbitraires (tableaux d'objets, matrices 2D, objets imbriqués) en fichiers tabulaires CSV conformes à la RFC 4180 avec support du BOM UTF-8 (détection Excel), des séparateurs variés (`,`, `;`, `\t`, `|`), et de l'aplatissement (flattening) des objets imbriqués.

**Objectif du Deep-Dive :**
Moteur JSON to CSV haute fidélité :
1. Recherche d'état de l'art sur la conversion JSON -> CSV (2026) : aplatissement des hiérarchies d'objets (dot notation `a.b.c`), gestion des matrices 2D vs collections d'objets, conformité RFC 4180 et BOM UTF-8 pour Excel.
2. Handler backend `json-to-csv-handler.ts` sous Express 5 avec support des requêtes multipart et JSON brut.
3. Adaptateur frontend `jsonToCsvEngine` conforme à `ToolEngineContract<File, JsonToCsvExecuteOptions, Blob>`.
4. Refonte de `apps/everydaytools/src/pages/json-to-csv.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec Delimiter/Flatten/BOM, Conduit, Result avec aperçu et modal).
5. Nettoyage du bridge obsolète et tests exhaustifs (< 300 LOC respecté partout).

### Task 34.1 : Recherche d'État de l'Art JSON to CSV (2026)
- [x] **Step 1: Benchmark empirique des parsers, stratégies d'aplatissement et formateurs CSV (`docs/research/json-to-csv-research.md`).**
- [x] **Step 2: Spécifier la matrice de délimiteurs, aplatissement d'objets, encodages et BOM.**

### Task 34.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`json-to-csv.test.ts` et `json-to-csv-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `json-to-csv-handler.ts` et l'adaptateur frontend `json-to-csv-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 34.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/json-to-csv.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Créer les composants modulaires `JsonToCsvOptions.tsx` et `JsonToCsvScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Nettoyer le code de transition obsolète (`JsonToCsvLegacyBridge.tsx`) et unifier via `downloadBlob`.**
- [x] **Step 4: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 34.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #32.**

---

## Phase 35 : Trente-troisième Outil — `html-to-markdown` (#33, Sprint 6)

**Problème actuel identifié :**
Actuellement, `html-to-markdown.tsx` s'appuie sur le hook custom lourd `useHtmlToMarkdownWorkflow.ts` (291 LOC) et une conversion Turndown basique sans support serveur. Côté backend, il n'existe pas d'endpoint dédié `/convert/html-to-markdown` dans l'API Server Express 5 pour gérer les conversions programmatiques ou les gros fichiers HTML avec extraction propre, gestion des tableaux GFM, préservation du code source, filtrage des balises de script/style et encodage UTF-8.

**Objectif du Deep-Dive :**
Moteur HTML to Markdown haute fidélité :
1. Recherche d'état de l'art sur la conversion HTML -> Markdown (2026) : règles GFM (tables, task lists, strikethrough), nettoyage des métadonnées/scripts/styles HTML, préservation des blocs de code avec détection du langage, et benchmark Turndown vs pandoc/python markdownify vs dompurify/sanitize.
2. Handler backend `html-to-markdown-handler.ts` sous Express 5 avec support multipart (`file`) et payload JSON brut (`htmlText`).
3. Adaptateur frontend `htmlToMarkdownEngine` conforme à `ToolEngineContract<File, HtmlToMarkdownExecuteOptions, Blob>`.
4. Refonte de `apps/everydaytools/src/pages/html-to-markdown.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options GFM/heading style, Conduit, Result avec aperçu texte et modal continuum).
5. Nettoyage du hook obsolète `use-html-to-markdown-workflow.ts` (< 300 LOC respecté partout).

### Task 35.1 : Recherche d'État de l'Art HTML to Markdown (2026)
- [x] **Step 1: Benchmark empirique des parsers, règles GFM et sanitize (`docs/research/html-to-markdown-research.md`).**
- [x] **Step 2: Spécifier la matrice des options de conversion (heading style atx/setext, code blocks, bullet markers, gfm tables).**

### Task 35.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`html-to-markdown.test.ts` et `html-to-markdown-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `html-to-markdown-handler.ts` et l'adaptateur frontend `html-to-markdown-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 35.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/html-to-markdown.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Créer les composants modulaires `HtmlToMarkdownOptions.tsx` et `HtmlToMarkdownScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Supprimer le hook obsolète `use-html-to-markdown-workflow.ts` et unifier via `downloadBlob`.**
- [x] **Step 4: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 35.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #33.**

---

## Phase 36 : Trente-quatrième Outil — `markdown-to-docx` (#34, Sprint 6)

**Problème actuel identifié :**
Actuellement, `markdown-to-docx.tsx` utilise le hook custom monolithique `useMarkdownToDocxWorkflow.ts` (190 LOC). Côté backend, la conversion est logée de manière rudimentaire dans un routeur générique (`text-markdown-to-docx.ts`), sans handler dédié, avec une conversion AST très partielle (les tableaux Markdown GFM sont ignorés, le formattage inline gras/italique dans les paragraphes est rendu sous forme de texte brut avec astérisques). Côté client, il n'y a pas d'adaptateur unifié conforme à `ToolEngineContract`.

**Objectif du Deep-Dive :**
Moteur Markdown to DOCX haute fidélité (In-Browser + Server Hybrid) :
1. Recherche d'état de l'art sur la compilation Markdown vers OOXML/DOCX (2026) : parsing AST avec `marked` ou `markdown-it`, conversion typée en paragraphes, tables, listes, code blocks et inline runs (`docx.js` / `docx` npm), styles typographiques professionnels (Calibri / Arial, hiérarchie de titres, espacements).
2. Handler backend dédié `markdown-to-docx-handler.ts` sous Express 5 avec support multipart (`file`) et JSON direct (`markdown`), conformité RFC 5987 et métadonnées de statistiques.
3. Adaptateur frontend `markdownToDocxEngine` conforme à `ToolEngineContract<File, MarkdownToDocxExecuteOptions, Blob>` permettant l'exécution in-browser ou serveur.
4. Refonte de `apps/everydaytools/src/pages/markdown-to-docx.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options de police/marges/style, Conduit, Result avec DocumentNextActionModal).
5. Suppression du hook obsolète `use-markdown-to-docx-workflow.ts` (< 300 LOC respecté partout).

### Task 36.1 : Recherche d'État de l'Art Markdown to DOCX (2026)
- [x] **Step 1: Benchmark empirique des compilateurs Markdown -> DOCX (`docs/research/markdown-to-docx-research.md`).**
- [x] **Step 2: Spécifier la matrice de styles (polices, tables GFM, blocs de code, listes).**

### Task 36.2 : Implémentation TDD du Moteur Hybride Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires et d'intégration TDD RED (`markdown-to-docx.test.ts` et `markdown-to-docx-engine.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `markdown-to-docx-handler.ts` et l'adaptateur frontend `markdown-to-docx-engine.ts`.**
- [x] **Step 3: Vérifier que 100% des tests passent GREEN.**

### Task 36.3 : Branchage sur l'Interface UI Existante (Zéro Changement Visuel)
- [x] **Step 1: Raccorder la page `apps/everydaytools/src/pages/markdown-to-docx.tsx` sur `useToolWorkflow`.**
- [x] **Step 2: Créer les composants modulaires `MarkdownToDocxOptions.tsx` et `MarkdownToDocxScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Supprimer le hook obsolète `use-markdown-to-docx-workflow.ts` et unifier via `downloadBlob`.**
- [x] **Step 4: Vérifier l'absence totale de régression visuelle ou ergonomique (4 scènes préservées, modal continuum).**

### Task 36.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #34.**

---

## Phase 37 : Trente-cinquième Outil — `markdown-to-pdf` (#35, Sprint 6)

**Problème actuel identifié :**
Actuellement, `markdown-to-pdf.tsx` utilise le hook custom `useMarkdownToPdfWorkflow.ts` (227 LOC). Côté client, il n'y a pas d'adaptateur conforme à `ToolEngineContract`. Côté backend, la conversion est logée de manière rudimentaire dans `html-markdown-to-pdf.ts` (route `/tools/markdown-to-pdf`), sans handler dédié dans `src/routes/convert/`, sans options de mise en page (format papier, marges, thèmes), et sans en-têtes RFC 5987 complets ni statistiques Markdown.

**Objectif du Deep-Dive :**
Moteur Markdown to PDF haute fidélité (Gotenberg Chromium + PDFKit Fallback) :
1. Recherche d'état de l'art sur le rendu Markdown vers PDF (2026) : compilation HTML5 print-ready avec styles GitHub / Académique / Minimaliste, règles `@page` CSS (A4 / Letter, orientation, marges), gestion des sauts de page (`page-break-inside: avoid`), tableaux GFM et coloration syntaxique (`docs/research/markdown-to-pdf-research.md`).
2. Handler backend dédié `markdown-to-pdf-handler.ts` sous Express 5 avec support multipart (`file`) et JSON direct (`markdown`), support des options (`paperSize`, `orientation`, `margin`, `theme`), conformité RFC 5987 et en-têtes statistiques.
3. Adaptateur frontend `markdownToPdfEngine` conforme à `ToolEngineContract<File, MarkdownToPdfExecuteOptions, Blob>` branché sur l'API backend.
4. Refonte de `apps/everydaytools/src/pages/markdown-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options papier/marges/style, Conduit, Result avec aperçu et DocumentNextActionModal).
5. Suppression du hook obsolète `use-markdown-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 37.1 : Recherche d'État de l'Art Markdown to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs Markdown -> PDF (`docs/research/markdown-to-pdf-research.md`).**
- [x] **Step 2: Spécifier la matrice de styles d'impression et options de mise en page.**

### Task 37.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`markdown-to-pdf.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `markdown-to-pdf-handler.ts` et monter `/convert/markdown-to-pdf`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 37.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le moteur client `markdown-to-pdf-engine.ts` conforme à `ToolEngineContract` et ses tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `MarkdownToPdfOptions.tsx` et `MarkdownToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/markdown-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-markdown-to-pdf-workflow.ts` et vérifier l'intégrité de l'aperçu PDF et du modal continuum.**

### Task 37.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #35.**

---

## Phase 38 : Trente-sixième Outil — `html-to-pdf` (#36, Sprint 6)

**Problème actuel identifié :**
Actuellement, `html-to-pdf.tsx` utilise le hook custom `useHtmlToPdfWorkflow.ts` (276 LOC). Côté client, il n'y a pas d'adaptateur conforme à `ToolEngineContract`. Côté backend, la conversion est logée de manière basique dans `html-markdown-to-pdf.ts` (route `/tools/html-to-pdf`), sans handler dédié dans `src/routes/convert/`, sans route `/convert/html-to-pdf` dans `convert-doc.ts`, sans options de mise en page (format papier A4/Letter, orientation portrait/paysage, marges avec support zero-margin/full-bleed, impression des graphismes de fond `printBackground`), et sans en-têtes RFC 5987 ni statistiques HTML.

**Objectif du Deep-Dive :**
Moteur HTML to PDF haute fidélité (Gotenberg Chromium + PDFKit Fallback) :
1. Recherche d'état de l'art sur le rendu HTML vers PDF (2026) : injection de règles CSS `@page`, support `printBackground`, gestion des sauts de page (`break-inside: avoid`), préservation des couleurs de fond, typographie, et fallback PDFKit (`docs/research/html-to-pdf-research.md`).
2. Handler backend dédié `html-to-pdf-handler.ts` sous Express 5 avec support multipart (`file`) et JSON direct (`html`), support des options (`paperSize`, `orientation`, `margin`, `printBackground`), conformité RFC 5987 et en-têtes statistiques.
3. Adaptateur frontend `htmlToPdfEngine` conforme à `ToolEngineContract<File, HtmlToPdfExecuteOptions, Blob>` branché sur l'API backend.
4. Refonte de `apps/everydaytools/src/pages/html-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options papier/marges/graphismes, Conduit, Result avec aperçu PDF direct et DocumentNextActionModal/NextActionModal).
5. Suppression du hook obsolète `use-html-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 38.1 : Recherche d'État de l'Art HTML to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs HTML -> PDF (`docs/research/html-to-pdf-research.md`).**
- [x] **Step 2: Spécifier la matrice des options de mise en page et graphismes d'impression.**

### Task 38.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`html-to-pdf.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `html-to-pdf-handler.ts` et monter `/convert/html-to-pdf`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 38.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le moteur client `html-to-pdf-engine.ts` conforme à `ToolEngineContract` et ses tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `HtmlToPdfOptions.tsx` et `HtmlToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/html-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-html-to-pdf-workflow.ts` et vérifier l'intégrité de l'aperçu PDF et du modal continuum.**

### Task 38.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #36.**

---

## Phase 39 : Trente-septième Outil — `txt-to-pdf` (#37, Sprint 6)

**Problème actuel identifié :**
Actuellement, `txt-to-pdf.tsx` utilise le hook custom `useTxtToPdfWorkflow.ts` (220 LOC) et repose sur `pdf-lib` côté client avec un assainissement WinAnsi rudimentaire (`sanitizeWinAnsi`) qui détruit les accents Unicode et caractères internationaux en les remplaçant par des points d'interrogation (`?`). De plus, il n'existe aucun endpoint backend `/convert/txt-to-pdf` dans l'API Server Express 5 pour gérer la conversion serveur haute fidélité avec polices professionnelles, pagination automatique propre, numérotation optionnelle des lignes pour code/logs, et en-têtes statistiques RFC 5987.

**Objectif du Deep-Dive :**
Moteur TXT to PDF haute fidélité (Gotenberg Chromium / PDFKit Hybride) :
1. Recherche d'état de l'art sur la pagination de texte brut vers PDF (2026) : préservation intégrale de l'encodage UTF-8, wrapping de lignes sans césure barbare, styles de police (Monospace / Courier pour logs et code, Sans-serif / Helvetica pour mémos, Serif / Times pour rapports), numérotation de ligne optionnelle, et règles d'impression CSS `@page` (`docs/research/txt-to-pdf-research.md`).
2. Handler backend dédié `txt-to-pdf-handler.ts` sous Express 5 avec support multipart (`file`) et JSON direct (`text`), options (`fontFamily`, `fontSize`, `lineNumbers`, `paperSize`, `orientation`, `margin`), conformité RFC 5987 et en-têtes statistiques (`X-Text-Characters`, `X-Text-Words`, `X-Text-Lines`).
3. Adaptateur frontend `txtToPdfEngine` conforme à `ToolEngineContract<File, TxtToPdfExecuteOptions, Blob>` branché sur l'API backend avec fallback in-browser résilient.
4. Refonte de `apps/everydaytools/src/pages/txt-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options typographiques et numérotation, Conduit, Result avec aperçu PDF direct et DocumentNextActionModal/NextActionModal).
5. Suppression du hook obsolète `use-txt-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 39.1 : Recherche d'État de l'Art TXT to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs TXT -> PDF (`docs/research/txt-to-pdf-research.md`).**
- [x] **Step 2: Spécifier la matrice typographique, numérotation de lignes et gestion UTF-8.**

### Task 39.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`txt-to-pdf.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `txt-to-pdf-handler.ts` et monter `/convert/txt-to-pdf`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 39.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le moteur client `txt-to-pdf-engine.ts` conforme à `ToolEngineContract` et ses tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `TxtToPdfOptions.tsx` et `TxtToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/txt-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-txt-to-pdf-workflow.ts` et vérifier l'intégrité de l'aperçu PDF et du modal continuum.**

### Task 39.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #37.**

---

## Phase 40 : Trente-huitième Outil — `txt-to-docx` (#38, Sprint 6)

**Problème actuel identifié :**
Actuellement, `txt-to-docx.tsx` utilise le hook custom `useTxtToDocxWorkflow.ts` (152 LOC) et génère le fichier DOCX de manière basique avec la librairie `docx` npm sans options typographiques (Calibri / Arial / Times New Roman / Courier New), sans contrôle de corps de police (10, 11, 12, 14 pt), sans gestion d'interligne ou d'espacement de paragraphe (`spacing`), sans marges configurables (Normal 2.5cm, Compact 1.27cm, Wide 3.8cm), et sans numérotation de ligne pour le code/logs. Côté serveur, l'endpoint dans `apps/api-server/src/routes/docs/text-markdown-to-docx.ts` est un endpoint inline qui manque de métriques fines, de vérification stricte de taille en octets (`Buffer.byteLength`), et de séparation modulaire SRP (< 300 LOC).

**Objectif du Deep-Dive :**
Moteur TXT to DOCX haute fidélité (OpenXML OOXML / `docx` npm normalisé) :
1. Recherche d'état de l'art sur la génération DOCX à partir de texte brut (2026) : encodage UTF-8 universel, préservation des paragraphes et retours à la ligne, polices bureautiques et éditoriales (Calibri, Arial, Times New Roman, Courier New), interligne et espacements calibrés, marges standards Word (Normal, Étroite, Large), et numérotation de lignes optionnelle (`docs/research/txt-to-docx-research.md`).
2. Handler backend dédié `txt-to-docx-handler.ts` (< 300 LOC) avec support multipart (`file`) et JSON direct (`text`), options complètes (`fontFamily`, `fontSize`, `lineSpacing`, `margin`, `lineNumbers`), conformité RFC 5987 et en-têtes télémétriques (`X-Text-Characters`, `X-Text-Words`, `X-Text-Lines`, `X-Text-Paragraphs`).
3. Moteur frontend `txtToDocxEngine` conforme à `ToolEngineContract<File, TxtToDocxExecuteOptions, Blob>` branché sur l'API backend avec repli in-browser résilient via `docx`.
4. Refonte de `apps/everydaytools/src/pages/txt-to-docx.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload/Paste, Staging avec options typographiques et numérotation, Conduit, Result avec téléchargement et `NextActionModal`).
5. Suppression du hook obsolète `use-txt-to-docx-workflow.ts` (< 300 LOC respecté partout).

### Task 40.1 : Recherche d'État de l'Art TXT to DOCX (2026)
- [x] **Step 1: Benchmark empirique des moteurs TXT -> DOCX (`docs/research/txt-to-docx-research.md`).**
- [x] **Step 2: Spécifier la matrice typographique, styles de paragraphe, marges Word et gestion UTF-8.**

### Task 40.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`txt-to-docx.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `txt-to-docx-handler.ts` et monter `/convert/txt-to-docx`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 40.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le moteur client `txt-to-docx-engine.ts` conforme à `ToolEngineContract` et ses tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `TxtToDocxOptions.tsx` et `TxtToDocxScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/txt-to-docx.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-txt-to-docx-workflow.ts` et vérifier l'intégrité du modal continuum.**

### Task 40.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #38.**

---

## Phase 41 : Trente-neuvième Outil — `odt-to-pdf` (#39, Sprint 7)

**Problème actuel identifié :**
Actuellement, `odt-to-pdf.tsx` utilise le hook custom monolithique `useOdtToPdfWorkflow.ts` (212 LOC) et appelle un endpoint générique legacy `/api/tools/document-convert`. Côté backend, il n'existe pas d'endpoint dédié `/convert/odt-to-pdf` dans `convert-doc.ts` avec gestion d'erreurs fine, validation stricte du type MIME ODT (`application/vnd.oasis.opendocument.text`, `application/vnd.oasis.opendocument.text-flat-xml`, `.odt`, `.fodt`), linéarisation PDF automatique, en-têtes RFC 5987 et télémétrie (`X-Original-Size`, `X-Converted-Size`). Côté client, il n'existe pas de moteur `odtToPdfEngine` conforme à `ToolEngineContract<File, OdtToPdfExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur ODT to PDF haute fidélité (Gotenberg 8 + LibreOffice Headless 24.2 via ProcessPool) :
1. Recherche d'état de l'art sur la conversion OpenDocument ODT -> PDF (2026) : fidélité typographique, polices OpenSymbol / Liberation, styles de paragraphe, tables ODF, images intégrées, linéarisation Fast Web View et conformité PDF/A optionnelle (`docs/research/odt-to-pdf-research.md`).
2. Handler backend dédié `odt-to-pdf-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), options (`pdfa`), plafond de 50 Mo, conformité RFC 5987 et en-têtes statistiques.
3. Moteur frontend `odtToPdfEngine` conforme à `ToolEngineContract<File, OdtToPdfExecuteOptions, Blob>` branché sur l'API backend avec gestion du cycle d'annulation `AbortSignal` et progression fine.
4. Refonte de `apps/everydaytools/src/pages/odt-to-pdf.tsx` sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques (Upload, Staging avec options et métriques, Conduit, Result avec aperçu PDF direct et `NextActionModal`).
5. Suppression du hook obsolète `use-odt-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 41.1 : Recherche d'État de l'Art ODT to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs ODT -> PDF (`docs/research/odt-to-pdf-research.md`).**
- [x] **Step 2: Spécifier la matrice de validation MIME, limites de taille et linéarisation PDF.**

### Task 41.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`odt-to-pdf.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `odt-to-pdf-handler.ts` et monter `/convert/odt-to-pdf`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 41.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le moteur client `odt-to-pdf-engine.ts` conforme à `ToolEngineContract` et ses tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `OdtToPdfOptions.tsx` et `OdtToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/odt-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-odt-to-pdf-workflow.ts` et vérifier l'intégrité de l'aperçu PDF et du modal continuum.**

### Task 41.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #39.**

---

## Phase 42 : Quarantième Outil — `pdf-to-odt` (#40, Sprint 7)

**Problème actuel identifié :**
Actuellement, `pdf-to-odt.tsx` utilise le hook custom `usePdfToOdtWorkflow.ts` (134 LOC) qui fait appel au fichier générique `pdf-export-converter-logic.ts` et pointe vers un endpoint générique legacy `/api/tools/document-convert`. Côté backend, il n'existe pas d'endpoint dédié `/convert/pdf-to-odt` dans `convert-doc.ts`. De plus, LibreOffice headless nécessite explicitement le filtre d'importation `--infilter="writer_pdf_import"` lors de la conversion de PDF vers ODT pour reconstruire la structure de document texte (paragraphes, polices, tableaux) au lieu du mode dessin vectoriel Draw. Côté client, il n'existe pas de moteur `pdfToOdtEngine` conforme à `ToolEngineContract<File, PdfToOdtExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur PDF to ODT haute fidélité (LibreOffice 24.2+ Writer PDF Import via ProcessPool) :
1. Recherche d'état de l'art sur la rétro-conversion PDF vers OpenDocument ODT (2026) : segmentation de texte, reconstruction de flux de paragraphes, importation vectorielle vs textuelle, filtrage `--infilter="writer_pdf_import"`, préservation de mise en page, plafond strict de 50 Mo et en-têtes statistiques RFC 5987 (`docs/research/pdf-to-odt-research.md`).
2. Adaptation de `apps/api-server/src/lib/libreoffice.ts` pour injecter automatiquement `--infilter="writer_pdf_import"` lorsque la source est un PDF et la cible ODT/FODT.
3. Handler backend dédié `pdf-to-odt-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine`).
4. Moteur frontend `pdfToOdtEngine` conforme à `ToolEngineContract<File, PdfToOdtExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
5. Composants modulaires `PdfToOdtOptions.tsx` et `PdfToOdtScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-odt.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).
6. Suppression du hook obsolète `use-pdf-to-odt-workflow.ts` (< 300 LOC respecté partout).

### Task 42.1 : Recherche d'État de l'Art PDF to ODT (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> ODT (`docs/research/pdf-to-odt-research.md`).**
- [x] **Step 2: Spécifier le comportement du filtre d'importation `writer_pdf_import`, limites de taille et sécurité.**

### Task 42.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Ajuster `libreoffice.ts` avec le filtre `--infilter=writer_pdf_import` pour les conversions PDF vers ODT.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`pdf-to-odt.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `pdf-to-odt-handler.ts` et monter `/convert/pdf-to-odt` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 42.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `pdf-to-odt-logic.ts` et le moteur client `pdf-to-odt-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `PdfToOdtOptions.tsx` et `PdfToOdtScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/pdf-to-odt.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-pdf-to-odt-workflow.ts` et vérifier le modal continuum.**

### Task 42.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #40.**

---

## Phase 43 : Quarante-et-unième Outil — `rtf-to-pdf` (#41, Sprint 7)

**Problème actuel identifié :**
Actuellement, `rtf-to-pdf.tsx` utilise le hook custom `useRtfToPdfWorkflow.ts` (181 LOC) et appelle un endpoint générique legacy `/api/tools/document-convert`. Les scènes de conversion sont déclarées inline au sein du composant de page au lieu de composants modulaires réutilisables. Côté backend, il n'existe pas d'endpoint dédié `/convert/rtf-to-pdf` dans `convert-doc.ts` avec validation fine des magic bytes RTF (`{\rtf`), gestion d'erreurs (400, 413, 415), conformité PDF/A optionnelle, linéarisation QPDF automatique et en-têtes statistiques RFC 5987 (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine`). Côté client, il n'existe pas de moteur `rtfToPdfEngine` conforme à `ToolEngineContract<File, RtfToPdfExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur RTF to PDF haute fidélité (Gotenberg 8 + LibreOffice Headless 24.2 via ProcessPool) :
1. Recherche d'état de l'art sur la conversion Rich Text Format (RTF 1.9.1) vers PDF (2026) : encodages de caractères (ANSI, codepages, Unicode `\uN`), tables de polices (`\fonttbl`), tableaux et bordures RTF, graphiques intégrés (WMF/EMF/PNG pict), linéarisation Fast Web View, option PDF/A-2b ISO 19005-2 et plafond strict de 50 Mo (`docs/research/rtf-to-pdf-research.md`).
2. Handler backend dédié `rtf-to-pdf-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), option `pdfa`, validation binaire `{\rtf`, plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques.
3. Moteur frontend `rtfToPdfEngine` conforme à `ToolEngineContract<File, RtfToPdfExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
4. Composants modulaires `RtfToPdfOptions.tsx` et `RtfToPdfScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/rtf-to-pdf.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).
5. Suppression du hook obsolète `use-rtf-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 43.1 : Recherche d'État de l'Art RTF to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs RTF -> PDF (`docs/research/rtf-to-pdf-research.md`).**
- [x] **Step 2: Spécifier la matrice de validation binaire RTF (`{\rtf`), encodages et sécurité.**

### Task 43.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer la suite de tests unitaires TDD RED (`rtf-to-pdf.test.ts`).**
- [x] **Step 2: Implémenter le handler backend `rtf-to-pdf-handler.ts` et monter `/convert/rtf-to-pdf` dans `convert-doc.ts`.**
- [x] **Step 3: Vérifier que 100% des tests backend passent GREEN.**

### Task 43.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Mettre à jour le module logique `rtf-to-pdf-logic.ts` et le moteur client `rtf-to-pdf-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `RtfToPdfOptions.tsx` et `RtfToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/rtf-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-rtf-to-pdf-workflow.ts` et vérifier le modal continuum.**

### Task 43.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #41.**

---

## Phase 44 : Quarante-deuxième Outil — `pdf-to-rtf` (#42, Sprint 7)

**Problème actuel identifié :**
Actuellement, `pdf-to-rtf.tsx` utilise le hook custom `usePdfToRtfWorkflow.ts` (134 LOC) qui fait appel au fichier générique `pdf-export-converter-logic.ts` et pointe vers un endpoint générique legacy `/api/tools/document-convert`. Côté backend, il n'existe pas d'endpoint dédié `/convert/pdf-to-rtf` dans `convert-doc.ts`. De plus, LibreOffice headless nécessite explicitement le filtre d'importation `--infilter="writer_pdf_import"` lors de la conversion de PDF vers RTF pour reconstruire la structure de document texte (paragraphes, polices, tableaux) au lieu d'importer le PDF sous forme vectorielle Draw. Côté client, il n'existe pas de moteur `pdfToRtfEngine` conforme à `ToolEngineContract<File, PdfToRtfExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur PDF to RTF haute fidélité (LibreOffice 24.2+ Writer PDF Import via ProcessPool) :
1. Recherche d'état de l'art sur la rétro-conversion PDF vers Rich Text Format RTF 1.9.1 (2026) : segmentation de texte, reconstruction de flux de paragraphes, importation vectorielle vs textuelle, filtrage `--infilter="writer_pdf_import"`, préservation de mise en page, plafond strict de 50 Mo et en-têtes statistiques RFC 5987 (`docs/research/pdf-to-rtf-research.md`).
2. Adaptation de `apps/api-server/src/lib/libreoffice.ts` pour injecter automatiquement `--infilter="writer_pdf_import"` lorsque la source est un PDF et la cible RTF.
3. Handler backend dédié `pdf-to-rtf-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine`).
4. Moteur frontend `pdfToRtfEngine` conforme à `ToolEngineContract<File, PdfToRtfExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
5. Composants modulaires `PdfToRtfOptions.tsx` et `PdfToRtfScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-rtf.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).
6. Suppression du hook obsolète `use-pdf-to-rtf-workflow.ts` (< 300 LOC respecté partout).

### Task 44.1 : Recherche d'État de l'Art PDF to RTF (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> RTF (`docs/research/pdf-to-rtf-research.md`).**
- [x] **Step 2: Spécifier le comportement du filtre d'importation `writer_pdf_import`, encodages RTF, limites de taille et sécurité.**

### Task 44.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Ajuster `libreoffice.ts` avec le filtre `--infilter=writer_pdf_import` pour les conversions PDF vers RTF.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`pdf-to-rtf.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `pdf-to-rtf-handler.ts` et monter `/convert/pdf-to-rtf` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 44.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `pdf-to-rtf-logic.ts` et le moteur client `pdf-to-rtf-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `PdfToRtfOptions.tsx` et `PdfToRtfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/pdf-to-rtf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-pdf-to-rtf-workflow.ts` et vérifier le modal continuum.**

### Task 44.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #42.**

---

## Phase 45 : Quarante-troisième Outil — `html-to-word` (#43, Sprint 7)

**Problème actuel identifié :**
Actuellement, `html-to-word.tsx` utilise le hook custom `useHtmlToWordWorkflow.ts` (144 LOC) et appelle un endpoint générique legacy `/api/tools/document-convert`. Les scènes de conversion sont déclarées inline au sein du composant de page au lieu de composants modulaires réutilisables. Côté backend, il n'existe pas d'endpoint dédié `/convert/html-to-word` ou `/convert/html-to-docx` dans `convert-doc.ts` avec gestion d'erreurs (400, 413, 415), et LibreOffice headless requiert le filtre d'exportation explicite `docx:MS Word 2007 XML` pour convertir un document HTML (sans lequel il échoue avec `Error: no export filter for .docx found, aborting`). Côté client, il n'existe pas de moteur `htmlToWordEngine` conforme à `ToolEngineContract<File, HtmlToWordExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur HTML to Word DOCX haute fidélité (LibreOffice 24.2+ via ProcessPool avec filtre d'exportation `MS Word 2007 XML`) :
1. Recherche d'état de l'art sur la conversion HTML vers DOCX (2026) : balises HTML5, CSS inline, tableaux, listes imbriquées, encodage UTF-8, filtre LibreOffice `docx:MS Word 2007 XML`, plafond strict de 50 Mo et en-têtes RFC 5987 (`docs/research/html-to-word-research.md`).
2. Adaptation de `apps/api-server/src/lib/libreoffice.ts` pour injecter automatiquement `--convert-to "docx:MS Word 2007 XML"` lorsque la source est HTML/HTM et la cible DOCX.
3. Handler backend dédié `html-to-word-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine`).
4. Moteur frontend `htmlToWordEngine` conforme à `ToolEngineContract<File, HtmlToWordExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
5. Composants modulaires `HtmlToWordOptions.tsx` et `HtmlToWordScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/html-to-word.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).
6. Suppression du hook obsolète `use-html-to-word-workflow.ts` (< 300 LOC respecté partout).

### Task 45.1 : Recherche d'État de l'Art HTML to Word (2026)
- [x] **Step 1: Benchmark empirique des moteurs HTML -> DOCX (`docs/research/html-to-word-research.md`).**
- [x] **Step 2: Spécifier le comportement du filtre d'exportation `MS Word 2007 XML`, validation HTML, limites de taille et sécurité.**

### Task 45.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Ajuster `libreoffice.ts` avec le filtre `--convert-to "docx:MS Word 2007 XML"` pour les conversions HTML/HTM vers DOCX.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`html-to-word.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `html-to-word-handler.ts` et monter `/convert/html-to-word` et `/convert/html-to-docx` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 45.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Mettre à jour le module logique `html-to-word-logic.ts` et le moteur client `html-to-word-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `HtmlToWordOptions.tsx` et `HtmlToWordScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/html-to-word.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-html-to-word-workflow.ts` et vérifier le modal continuum.**

### Task 45.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #43.**

---

## Phase 46 : Quarante-quatrième Outil — `epub-to-pdf` (#44, Sprint 7)

**Problème actuel identifié :**
Actuellement, `epub-to-pdf.tsx` utilise le hook custom `useEpubToPdfWorkflow.ts` (152 LOC) et pointe vers l'ancien endpoint monolithique `/api/tools/document-convert`. Côté backend, il n'existe pas d'endpoint dédié `/convert/epub-to-pdf` dans `convert-doc.ts`. De plus, LibreOffice ne supporte pas le format EPUB en entrée (`Error: source file could not be loaded`). La conversion haute fidélité doit donc reposer sur PyMuPDF 2.0 (moteur C++ MuPDF haute fidélité supportant nativement le packaging EPUB 2/3, la refusion typographique, les polices vectorielles, les images et le transfert de métadonnées de livre). Côté client, il n'existe pas de moteur `epubToPdfEngine` conforme à `ToolEngineContract<File, EpubToPdfExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur EPUB to PDF haute fidélité (PyMuPDF 2.0 via ProcessPool avec transfert de métadonnées et optimisation de flux) :
1. Recherche d'état de l'art sur la conversion EPUB vers PDF (2026) : parsing du conteneur OCF ZIP (`mimetype`, `META-INF/container.xml`, `content.opf`), rendu typographique XHTML/CSS via moteur MuPDF, préservation des chapitres et métadonnées (titre, auteur), plafond strict de 50 Mo et en-têtes statistiques RFC 5987 (`docs/research/epub-to-pdf-research.md`).
2. Script Python dédié `apps/api-server/src/python/epub_to_pdf.py` (< 300 LOC) utilisant PyMuPDF pour convertir le document EPUB en flux PDF vectoriel optimisé (`garbage=4, deflate=True`) avec transfert de métadonnées.
3. Handler backend dédié `epub-to-pdf-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-2.0`, `X-Pdf-Page-Count`).
4. Moteur frontend `epubToPdfEngine` conforme à `ToolEngineContract<File, EpubToPdfExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
5. Composants modulaires `EpubToPdfOptions.tsx` et `EpubToPdfScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/epub-to-pdf.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec aperçu et `NextActionModal`).
6. Suppression du hook obsolète `use-epub-to-pdf-workflow.ts` (< 300 LOC respecté partout).

### Task 46.1 : Recherche d'État de l'Art EPUB to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs EPUB -> PDF (`docs/research/epub-to-pdf-research.md`).**
- [x] **Step 2: Spécifier le comportement du moteur PyMuPDF, validation binaire EPUB, limites de taille et sécurité.**

### Task 46.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer le script Python `apps/api-server/src/python/epub_to_pdf.py` pour la conversion haute fidélité.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`epub-to-pdf.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `epub-to-pdf-handler.ts` et monter `/convert/epub-to-pdf` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 46.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `epub-to-pdf-logic.ts` et le moteur client `epub-to-pdf-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `EpubToPdfOptions.tsx` et `EpubToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/epub-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-epub-to-pdf-workflow.ts` et vérifier le modal continuum.**

### Task 46.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #44.**

---

## Phase 47 : Quarante-cinquième Outil — `epub-to-word` (#45, Sprint 7)

**Problème actuel identifié :**
Actuellement, `epub-to-word.tsx` utilise le hook custom `useEpubToWordWorkflow.ts` (152 LOC) et pointe vers l'ancien endpoint monolithique `/api/tools/document-convert`. Côté backend, il n'existe pas d'endpoint dédié `/convert/epub-to-word` ou `/convert/epub-to-docx` dans `convert-doc.ts`. De plus, LibreOffice ne charge pas directement les fichiers EPUB (`Error: source file could not be loaded`). La conversion de haute fidélité doit donc extraire la structure du conteneur EPUB OCF (`META-INF/container.xml`, `content.opf`), reconstituer l'ordre linéaire des chapitres selon le `<spine>`, fusionner les flux XHTML avec leurs styles et sauts de page, puis les compiler en document Word OpenXML natif (.docx) via LibreOffice headless avec le filtre d'exportation dédié `docx:MS Word 2007 XML`. Côté client, il n'existe pas de moteur `epubToWordEngine` conforme à `ToolEngineContract<File, EpubToWordExecuteOptions, Blob>`.

**Objectif du Deep-Dive :**
Moteur EPUB to Word DOCX haute fidélité (Extraction sémantique du Spine EPUB OCF + Compilation OpenXML via LibreOffice `MS Word 2007 XML`) :
1. Recherche d'état de l'art sur la conversion EPUB vers DOCX (2026) : parsing du manifeste et de la colonne vertébrale (spine) EPUB, extraction des chapitres XHTML, fusion typographique avec styles Word, filtre LibreOffice `docx:MS Word 2007 XML`, plafond strict de 50 Mo et en-têtes statistiques RFC 5987 (`docs/research/epub-to-word-research.md`).
2. Script Python dédié `apps/api-server/src/python/epub_to_word.py` (< 300 LOC) qui extrait et fusionne les chapitres du livre selon le spine, injecte les métadonnées (`title`, `author`) et compile en DOCX via LibreOffice.
3. Handler backend dédié `epub-to-word-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: libreoffice-writer-epub-spine`, `X-Book-Title`).
4. Moteur frontend `epubToWordEngine` conforme à `ToolEngineContract<File, EpubToWordExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
5. Composants modulaires `EpubToWordOptions.tsx` et `EpubToWordScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/epub-to-word.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `DocumentNextActionModal`).
6. Suppression du hook obsolète `use-epub-to-word-workflow.ts` (< 300 LOC respecté partout).

### Task 47.1 : Recherche d'État de l'Art EPUB to Word (2026)
- [x] **Step 1: Benchmark empirique des moteurs EPUB -> DOCX (`docs/research/epub-to-word-research.md`).**
- [x] **Step 2: Spécifier l'extraction du spine OCF, fusion XHTML, limites de taille et sécurité.**

### Task 47.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer le script Python `apps/api-server/src/python/epub_to_word.py` pour l'extraction de spine et compilation DOCX.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`epub-to-word.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `epub-to-word-handler.ts` et monter `/convert/epub-to-word` et `/convert/epub-to-docx` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 47.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `epub-to-word-logic.ts` et le moteur client `epub-to-word-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `EpubToWordOptions.tsx` et `EpubToWordScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/epub-to-word.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-epub-to-word-workflow.ts` et vérifier le modal continuum.**

### Task 47.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #45.**

---

## Phase 48 : Quarante-sixième Outil — `pptx-to-pdf` (#46, Sprint 8 Kickoff)

**Problème actuel identifié :**
Actuellement, `pptx-to-pdf.tsx` est un composant monolithique de 288 LOC utilisant un state local complexe et appelant l'ancien endpoint asynchrone non standardisé `/tools/pptx-to-pdf` de `office-to-pdf.ts`. Côté backend, il n'existe pas d'endpoint standardisé `/convert/pptx-to-pdf` dans `convert-doc.ts`. Le handler historique de `office-to-pdf.ts` tente d'appeler `convertWithLibreOffice` sans isolation de profil temporaire utilisateur (`-env:UserInstallation`) ni gestion fine du pool de processus, et bascule sur un fallback pdfkit dégradé qui extrait du texte brut en Helvetica noir et blanc, perdant 100% de la mise en page, des thèmes et des graphiques des diapositives PowerPoint. Côté client, il n'existe ni moteur `pptxToPdfEngine` conforme à `ToolEngineContract<File, PptxToPdfExecuteOptions, Blob>`, ni module de logique isolé `pptx-to-pdf-logic.ts`, ni composants modulaires de scènes et d'options.

**Objectif du Deep-Dive :**
Moteur PPTX to PDF haute fidélité (Rendu vectoriel via LibreOffice Impress avec filtre `impress_pdf_Export` sous isolation de profil temporaire et ProcessPool) :
1. Recherche d'état de l'art sur la conversion PPTX/PPT vers PDF (2026) : préservation des formats 16:9 / 4:3, graphismes vectoriels, polices incorporées, profil utilisateur temporaire `-env:UserInstallation`, plafond de 50 Mo et en-têtes statistiques RFC 5987 (`docs/research/pptx-to-pdf-research.md`).
2. Script Python dédié `apps/api-server/src/python/pptx_to_pdf.py` (< 300 LOC) avec comptage de diapositives via inspection des structures OpenXML (`ppt/slides/slide*.xml`), isolation sous ProcessPool et conversion LibreOffice Impress `impress_pdf_Export`.
3. Handler backend dédié `pptx-to-pdf-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: impress-vector-pdf-engine`, `X-Slide-Count`).
4. Montage de `/convert/pptx-to-pdf` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pptxToPdfEngine` conforme à `ToolEngineContract<File, PptxToPdfExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
6. Composants modulaires `PptxToPdfOptions.tsx` et `PptxToPdfScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pptx-to-pdf.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).

### Task 48.1 : Recherche d'État de l'Art PPTX to PDF (2026)
- [x] **Step 1: Benchmark empirique des moteurs PPTX/PPT -> PDF (`docs/research/pptx-to-pdf-research.md`).**
- [x] **Step 2: Spécifier l'isolation Impress, validation OpenXML, limites de taille et sécurité.**

### Task 48.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer le script Python `apps/api-server/src/python/pptx_to_pdf.py` pour la conversion et l'extraction de métadonnées.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`pptx-to-pdf.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `pptx-to-pdf-handler.ts` et monter `/convert/pptx-to-pdf` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 48.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `pptx-to-pdf-logic.ts` et le moteur client `pptx-to-pdf-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `PptxToPdfOptions.tsx` et `PptxToPdfScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/pptx-to-pdf.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Moderniser `apps/everydaytools/tests/unit/ui/pptx-to-pdf.test.tsx` et vérifier le modal continuum.**

### Task 48.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #46.**

---

## Phase 49 : Quarante-septième Outil — `pptx-to-images` (#47, Sprint 8)

**Problème actuel identifié :**
Actuellement, `pptx-to-images.tsx` s'appuie sur le hook obsolète `usePptxToImagesWorkflow.ts` (149 LOC) qui consomme l'ancien endpoint non standardisé `/tools/pptx-to-images` de `office-to-pdf.ts`. Ce handler historique n'utilise pas le pool de processus isolé (`ProcessPool`) et appelle Ghostscript via un pattern intermédiaire rigide sans gestion fine du DPI ou du format image (PNG vs JPEG). Côté client, il n'existe pas de moteur `pptxToImagesEngine` conforme au contrat `ToolEngineContract<File, PptxToImagesExecuteOptions, Blob>`, pas de module de logique métier unifié `pptx-to-images-logic.ts`, et les composants UI ne sont pas découpés selon l'architecture modulaire (< 300 LOC).

**Objectif du Deep-Dive :**
Moteur PPTX to Images haute fidélité (Rendu vectoriel des diapositives via LibreOffice Impress + PyMuPDF haute résolution 150/300 DPI PNG/JPEG packagé en ZIP) :
1. Recherche d'état de l'art sur la conversion PPTX/PPT vers images (2026) : pipeline hybride Impress vectoriel -> PyMuPDF rasterizer anti-aliasé, packaging ZIP avec compression niveau 6, options configurables (Format PNG/JPEG, Résolution 150/300 DPI), plafond strict de 50 Mo et en-têtes RFC 5987 (`docs/research/pptx-to-images-research.md`).
2. Script Python dédié `apps/api-server/src/python/pptx_to_images.py` (< 300 LOC) qui prend en charge l'isolation temporaire du profil utilisateur, génère l'intermédiaire vectoriel et rasterise les diapositives au format et DPI demandés dans une archive ZIP ordonnée.
3. Handler backend dédié `pptx-to-images-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), options en query/body (`format`, `dpi`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Slide-Count`, `X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: vector-presentation-images-engine`).
4. Montage de `/convert/pptx-to-images` et de son alias `/convert/ppt-to-images` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pptxToImagesEngine` conforme à `ToolEngineContract<File, PptxToImagesExecuteOptions, Blob>` branché sur l'API backend avec cycle d'annulation `AbortSignal` et progression fine.
6. Composants modulaires `PptxToImagesOptions.tsx` et `PptxToImagesScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pptx-to-images.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `NextActionModal`).
7. Suppression du hook obsolète `use-pptx-to-images-workflow.ts` (< 300 LOC respecté partout).

### Task 49.1 : Recherche d'État de l'Art PPTX to Images (2026)
- [x] **Step 1: Benchmark empirique des moteurs PPTX/PPT -> Images (`docs/research/pptx-to-images-research.md`).**
- [x] **Step 2: Spécifier l'isolation Impress + PyMuPDF, options de rendu, limites et sécurité.**

### Task 49.2 : Implémentation TDD du Moteur Backend Haute Fidélité
- [x] **Step 1: Créer le script Python `apps/api-server/src/python/pptx_to_images.py` pour la rasterisation et création de l'archive ZIP.**
- [x] **Step 2: Créer la suite de tests unitaires TDD RED (`pptx-to-images.test.ts`).**
- [x] **Step 3: Implémenter le handler backend `pptx-to-images-handler.ts` et monter `/convert/pptx-to-images` dans `convert-doc.ts`.**
- [x] **Step 4: Vérifier que 100% des tests backend passent GREEN.**

### Task 49.3 : Adaptateur Frontend & Branchage UI (Zéro Changement Visuel)
- [x] **Step 1: Créer le module logique `pptx-to-images-logic.ts` et le moteur client `pptx-to-images-engine.ts` avec tests unitaires.**
- [x] **Step 2: Créer les composants modulaires `PptxToImagesOptions.tsx` et `PptxToImagesScenes.tsx` (< 300 LOC).**
- [x] **Step 3: Raccorder `apps/everydaytools/src/pages/pptx-to-images.tsx` sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-pptx-to-images-workflow.ts` et vérifier le modal continuum.**

### Task 49.4 : Revue Indépendante & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #47.**

---

## Phase 50 : Quarante-huitième Outil — `pdf-to-pptx` (#48, Sprint 8)

**Problème actuel identifié :**
Actuellement, `pdf-to-pptx.tsx` (209 LOC) ne dispose pas d'architecture modulaire dédiée (`PdfToPptxScenes.tsx`, `PdfToPptxOptions.tsx`), et n'a pas de module de logique métier unifié `pdf-to-pptx-logic.ts`. Son moteur `pdf-to-pptx-engine.ts` appelle l'ancien préfixe d'URL `/api/convert/pdf-to-pptx` au lieu du standard `/convert/pdf-to-pptx` (sans support fin de progression, de validation ni de formatage de taille client). Côté backend, `pdf_to_pptx.py` et `pdf-to-pptx-handler.ts` existent déjà mais manquent d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine`, `X-Slide-Count`) et d'un document d'état de l'art formalisé (`docs/research/pdf-to-pptx-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to PPTX haute fidélité (Restauration sémantique vectorielle via PyMuPDF 2.0 redaction + python-pptx reconstruction sans ghosting) :
1. Recherche d'état de l'art sur la conversion PDF vers PowerPoint éditable (2026) : séparation de la plaque de fond et du texte par rédaction PyMuPDF 2.0 (suppression totale des artefacts de double texte/fantômes), superposition de zones de texte éditables OpenXML (`python-pptx`) avec typographie (tailles, couleurs RGB, graisse/italique), adaptation dynamique aux dimensions de la diapositive (16:9 / 4:3), plafond de 50 Mo et en-têtes RFC 5987 (`docs/research/pdf-to-pptx-research.md`).
2. Consolidation du script Python `apps/api-server/src/python/pdf_to_pptx.py` (< 300 LOC) avec comptage de diapositives et télémétrie JSON.
3. Consolidation du handler backend `pdf-to-pptx-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), vérification de signature PDF (`%PDF-`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-pptx-engine`, `X-Slide-Count`).
4. Montage et vérification de `/convert/pdf-to-pptx` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pdfToPptxEngine` conforme à `ToolEngineContract<File, PdfToPptxExecuteOptions, Blob>` branché sur `/convert/pdf-to-pptx` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
6. Composants modulaires `PdfToPptxOptions.tsx` et `PdfToPptxScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-pptx.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `DocumentNextActionModal`).

### Task 50.1 : Recherche d'État de l'Art PDF to PPTX (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> PPTX (`docs/research/pdf-to-pptx-research.md`).**
- [x] **Step 2: Spécifier la dé-duplication de texte sans ghosting, reconstruction OpenXML, limites et sécurité.**

### Task 50.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_pptx.py` et `pdf-to-pptx-handler.ts` avec télémétrie et conformité d'en-têtes.**
- [x] **Step 2: Vérifier la suite de tests unitaires backend (`pdf-to-pptx.test.ts`).**

### Task 50.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Créer le module logique `pdf-to-pptx-logic.ts` et tests unitaires (`pdf-to-pptx-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-pptx-engine.ts` avec contrat unifié et tests unitaires.**

### Task 50.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToPptxOptions.tsx` et `PdfToPptxScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-pptx.tsx` avec `useToolWorkflow` et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-pptx.test.tsx`).**

### Task 50.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #48.**

---

## Phase 51: Tool #49 — `pdf-to-word` (Sprint 8)

### Contexte & Problématique
`pdf-to-word.tsx` (197 LOC) est actuellement écrit comme un bloc monolithique sans composants d'options ou de scènes dédiés (`PdfToWordOptions.tsx`, `PdfToWordScenes.tsx`), sans module de logique métier unifié `pdf-to-word-logic.ts`, et sans `DocumentNextActionModal` pour assurer le continuum de workflow.
Le moteur client `pdf-to-word-engine.ts` (38 LOC) appelle l'ancien préfixe `/api/convert/pdf-to-word` au lieu du standard `/convert/pdf-to-word`, ne gère pas de progression granulaire (`onProgress`) ni de typage d'options d'exécution.
Côté backend, `apps/api-server/src/python/pdf_to_word.py` (51 LOC) et `pdf-to-word-handler.ts` (120 LOC) fonctionnent avec `pdf2docx`, mais nécessitent l'ajout d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: document-pdf-word-engine`), la validation du plafond de 50 Mo, et un document d'état de l'art formalisé (`docs/research/pdf-to-word-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to Word haute fidélité (Restauration sémantique OpenXML via `pdf2docx` avec reconstruction des paragraphes, styles typographiques, tables `<w:tbl>` et images intégrées) :
1. Recherche d'état de l'art sur la conversion PDF vers Word éditable (2026) : reconstruction de flux de mise en page, extraction de tableaux complexes, règles de sécurité sans fuite d'infrastructure (`docs/research/pdf-to-word-research.md`).
2. Script Python `apps/api-server/src/python/pdf_to_word.py` (< 300 LOC) avec télémétrie propre.
3. Handler backend `pdf-to-word-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), vérification de signature PDF (`%PDF-`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: document-pdf-word-engine`).
4. Montage et vérification de `/convert/pdf-to-word` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pdfToWordEngine` conforme à `ToolEngineContract<File, PdfToWordExecuteOptions, Blob>` branché sur `/convert/pdf-to-word` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
6. Composants modulaires `PdfToWordOptions.tsx` et `PdfToWordScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-word.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `DocumentNextActionModal` et toast d'erreur `useToast`).

### Task 51.1 : Recherche d'État de l'Art PDF to Word (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> Word (`docs/research/pdf-to-word-research.md`).**
- [x] **Step 2: Spécifier la reconstruction de mise en page, tableaux, styles, limites et sécurité.**

### Task 51.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_word.py` et `pdf-to-word-handler.ts` avec télémétrie et conformité d'en-têtes.**
- [x] **Step 2: Vérifier la suite de tests unitaires backend (`pdf-to-word.test.ts`).**

### Task 51.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Créer le module logique `pdf-to-word-logic.ts` et tests unitaires (`pdf-to-word-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-word-engine.ts` avec contrat unifié et tests unitaires.**

### Task 51.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToWordOptions.tsx` et `PdfToWordScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-word.tsx` avec `useToolWorkflow` et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-word.test.tsx`).**

### Task 51.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #49.**

---

## Phase 52: Tool #50 — `pdf-to-excel` (Sprint 8)

### Contexte & Problématique
`pdf-to-excel.tsx` (197 LOC) est actuellement écrit comme un bloc monolithique sans composants d'options ou de scènes dédiés (`PdfToExcelOptions.tsx`, `PdfToExcelScenes.tsx`), sans module de logique métier unifié `pdf-to-excel-logic.ts`, et sans `DocumentNextActionModal` pour assurer le continuum de workflow.
Le moteur client `pdf-to-excel-engine.ts` (38 LOC) appelle l'ancien préfixe `/api/convert/pdf-to-excel` au lieu du standard `/convert/pdf-to-excel`, ne gère pas de progression granulaire (`onProgress`) ni de typage d'options d'exécution.
Côté backend, `apps/api-server/src/python/pdf_to_excel.py` (249 LOC) et `pdf-to-excel-handler.ts` (122 LOC) fonctionnent avec `pymupdf` et `openpyxl`, mais nécessitent l'ajout d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: document-pdf-excel-engine`, `X-Page-Count`, `X-Table-Count`), la validation du plafond de 50 Mo, et un document d'état de l'art formalisé (`docs/research/pdf-to-excel-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to Excel haute fidélité (Restauration sémantique tabulaire OpenXML via PyMuPDF 2.0 & `openpyxl` avec typage automatique des nombres/pourcentages/devises, mise en page auto-fit, auto-filter, freeze-panes et séparation intelligente des feuilles) :
1. Recherche d'état de l'art sur la conversion PDF vers Excel éditable (2026) : détection géométrique de tableaux avec et sans bordures, inférence typologique des cellules, règles de sécurité sans fuite d'infrastructure (`docs/research/pdf-to-excel-research.md`).
2. Script Python `apps/api-server/src/python/pdf_to_excel.py` (< 300 LOC) avec télémétrie JSON stdout (`pageCount`, `tableCount`, `convertedSize`).
3. Handler backend `pdf-to-excel-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), vérification de signature PDF (`%PDF-`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: document-pdf-excel-engine`, `X-Page-Count`, `X-Table-Count`).
4. Montage et vérification de `/convert/pdf-to-excel` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pdfToExcelEngine` conforme à `ToolEngineContract<File, PdfToExcelExecuteOptions, Blob>` branché sur `/convert/pdf-to-excel` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
6. Composants modulaires `PdfToExcelOptions.tsx` et `PdfToExcelScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-excel.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec `DocumentNextActionModal` et toast d'erreur `useToast`).

### Task 52.1 : Recherche d'État de l'Art PDF to Excel (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> Excel (`docs/research/pdf-to-excel-research.md`).**
- [x] **Step 2: Spécifier l'extraction tabulaire, l'inférence typologique, limites et sécurité.**

### Task 52.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_excel.py` et `pdf-to-excel-handler.ts` avec télémétrie et conformité d'en-têtes.**
- [x] **Step 2: Vérifier la suite de tests unitaires backend (`pdf-to-excel.test.ts`).**

### Task 52.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Créer le module logique `pdf-to-excel-logic.ts` et tests unitaires (`pdf-to-excel-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-excel-engine.ts` avec contrat unifié et tests unitaires.**

### Task 52.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToExcelOptions.tsx` et `PdfToExcelScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-excel.tsx` avec `useToolWorkflow` et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-excel.test.tsx`).**

### Task 52.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #50.**

---

## Phase 53: Tool #51 — `pdf-to-html` (Sprint 9 Kickoff)

### Contexte & Problématique
`pdf-to-html.tsx` (261 LOC) est actuellement écrit comme un bloc monolithique sans composants d'options ou de scènes dédiés (`PdfToHtmlOptions.tsx`, `PdfToHtmlScenes.tsx`), sans module de logique métier unifié `pdf-to-html-logic.ts`, et mélangeant l'état de prévisualisation HTML avec le cycle principal.
Le moteur client `pdf-to-html-engine.ts` (38 LOC) appelle l'ancien endpoint `/api/convert/pdf-to-html` au lieu du standard `/convert/pdf-to-html`, ne supporte pas de progression granulaire (`onProgress`) ni de typage d'options d'exécution.
Côté backend, `apps/api-server/src/python/pdf_to_html.py` (231 LOC) et `pdf-to-html-handler.ts` (133 LOC) génèrent un conteneur SVG vectoriel réactif avec texte sélectionnable, mais nécessitent l'ajout d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-html5-engine`, `X-Page-Count`), la validation du plafond de 50 Mo, et un document d'état de l'art formalisé (`docs/research/pdf-to-html-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to HTML5 haute fidélité (Rendu vectoriel autonome SVG/HTML5 via PyMuPDF 2.0 avec texte sélectionnable, styles responsive, contrôles de navigation sticky, et prévisualisation directe du code HTML) :
1. Recherche d'état de l'art sur la conversion PDF vers HTML5 (2026) : conteneur SVG multi-pages, autonomie sans dépendances CDN externes, sécurité sans fuite d'infrastructure (`docs/research/pdf-to-html-research.md`).
2. Script Python `apps/api-server/src/python/pdf_to_html.py` (< 300 LOC) avec télémétrie JSON stdout (`pageCount`, `convertedSize`).
3. Handler backend `pdf-to-html-handler.ts` (< 300 LOC) sous Express 5 avec support multipart (`file`), vérification de signature PDF (`%PDF-`), plafond de 50 Mo, conformité RFC 5987 et en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-html5-engine`, `X-Page-Count`).
4. Montage et vérification de `/convert/pdf-to-html` dans `apps/api-server/src/routes/convert/convert-doc.ts`.
5. Moteur frontend `pdfToHtmlEngine` conforme à `ToolEngineContract<File, PdfToHtmlExecuteEngineOptions, Blob>` branché sur `/convert/pdf-to-html` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
6. Composants modulaires `PdfToHtmlOptions.tsx` et `PdfToHtmlScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-html.tsx` sur `useToolWorkflow` (préservation stricte des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec dialogue de prévisualisation HTML `TextPreviewDialog`, `DocumentNextActionModal` et toast d'erreur `useToast`).

### Task 53.1 : Recherche d'État de l'Art PDF to HTML5 (2026)
- [x] **Step 1: Benchmark empirique des moteurs PDF -> HTML5 (`docs/research/pdf-to-html-research.md`).**
- [x] **Step 2: Spécifier le conteneur vectoriel SVG, autonomie, limites et sécurité.**

### Task 53.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_html.py` et `pdf-to-html-handler.ts` avec télémétrie et conformité d'en-têtes.**
- [x] **Step 2: Vérifier la suite de tests unitaires backend (`pdf-to-html.test.ts`).**

### Task 53.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Créer le module logique `pdf-to-html-logic.ts` et tests unitaires (`pdf-to-html-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-html-engine.ts` avec contrat unifié et tests unitaires.**

### Task 53.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToHtmlOptions.tsx` et `PdfToHtmlScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-html.tsx` avec `useToolWorkflow`, aperçu de code et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-html.test.tsx`).**

### Task 53.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #51.**

---

## Phase 54: Tool #52 — `pdf-to-text` (Sprint 9)

### Contexte & Problématique
`pdf-to-text.tsx` (259 LOC) est actuellement implémenté sous forme d'un composant monolithique avec scènes, états d'aperçu, et gestion d'erreurs en ligne, sans composants modulaires `PdfToTextOptions.tsx` et `PdfToTextScenes.tsx`.
Côté frontend, `pdf-to-text-engine.ts` (38 LOC) appelle l'ancien chemin `/api/convert/pdf-to-text` sans progression granulaire (`onProgress`) ni typage d'options d'exécution.
Côté backend, `apps/api-server/src/python/pdf_to_text.py` (116 LOC) et `pdf-to-text-handler.ts` (131 LOC) extraient le texte sémantique et gèrent le fallback OCR Tesseract, mais nécessitent l'émission de télémétrie JSON standard sur stdout (`pageCount`, `convertedSize`), le respect du plafond de 50 Mo (HTTP 413 `PAYLOAD_TOO_LARGE`), la fourniture d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-text-engine`, `X-Page-Count`), la désinfection stricte de tout message d'erreur, et la documentation d'état de l'art formalisée (`docs/research/pdf-to-text-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to Text haute fidélité (Extraction sémantique PyMuPDF 2.0 par blocs ordonnés et colonnes, fallback OCR Tesseract pour pages scannées, normalisation Unicode NFKC, suppression des césures de fin de ligne, restitution immédiate avec copie rapide et dialogue d'aperçu de texte) :
1. Recherche d'état de l'art sur l'extraction de texte PDF (2026) : ordre de lecture sémantique, détection de colonnes, fallback OCR Tesseract, désimbrication des césures, plafond 50 Mo, sécurité et isolation sans fuite d'infrastructure (`docs/research/pdf-to-text-research.md`).
2. Script Python `apps/api-server/src/python/pdf_to_text.py` (< 300 LOC) avec télémétrie JSON stdout (`pageCount`, `convertedSize`).
3. Handler backend `pdf-to-text-handler.ts` (< 300 LOC) sous Express 5 avec vérification de signature PDF (`%PDF-`), plafond de 50 Mo (HTTP 413), conformité RFC 5987, en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf-text-engine`, `X-Page-Count`) et désinfection regex des erreurs.
4. Moteur frontend `pdfToTextEngine` conforme à `ToolEngineContract<File, PdfToTextExecuteEngineOptions, Blob>` branché sur `/convert/pdf-to-text` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
5. Module logique `pdf-to-text-logic.ts` (< 300 LOC) avec plafond de 50 Mo, validation bilingue et assainissement d'erreurs.
6. Composants modulaires `PdfToTextOptions.tsx` et `PdfToTextScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-text.tsx` sur `useToolWorkflow` (préservation des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec copie rapide `CopyButton`, dialogue de prévisualisation `TextPreviewDialog`, continuum `DocumentNextActionModal` et toast d'erreur `useToast`).

### Task 54.1 : Recherche d'État de l'Art PDF to Plain Text (2026)
- [x] **Step 1: Benchmark empirique de l'extraction de texte PDF (`docs/research/pdf-to-text-research.md`).**
- [x] **Step 2: Spécifier l'ordre sémantique de lecture, le tri en colonnes, l'OCR fallback et la normalisation Unicode.**

### Task 54.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_text.py` et `pdf-to-text-handler.ts` avec télémétrie JSON et conformité d'en-têtes.**
- [x] **Step 2: Vérifier et étendre la suite de tests unitaires backend (`pdf-to-text.test.ts`).**

### Task 54.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Mettre à jour le module logique `pdf-to-text-logic.ts` et tests unitaires (`pdf-to-text-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-text-engine.ts` avec contrat unifié et tests unitaires.**

### Task 54.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToTextOptions.tsx` et `PdfToTextScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-text.tsx` avec `useToolWorkflow`, copie rapide, aperçu et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-text.test.tsx` et `pdf-to-text.test.ts`).**

### Task 54.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #52.**

---

## Phase 55: Tool #53 — `pdf-to-markdown` (Sprint 9)

### Contexte & Problématique
`pdf-to-markdown.tsx` (264 LOC) est actuellement écrit comme un composant monolithique avec scènes, aperçu et gestion d'erreurs en ligne, sans composants modulaires `PdfToMarkdownOptions.tsx` et `PdfToMarkdownScenes.tsx`.
Côté frontend, `pdf-to-markdown-engine.ts` (38 LOC) appelle l'ancien chemin `/api/convert/pdf-to-markdown` sans progression granulaire (`onProgress`) ni typage d'options d'exécution.
Côté client logique, `pdf-to-markdown-logic.ts` (261 LOC) contient un parseur client basé sur un vieux pdfjs mort et une limite de taille obsolète de 100 Mo au lieu du standard de 50 Mo.
Côté backend, `apps/api-server/src/python/pdf_to_markdown.py` (70 LOC) et `pdf-to-markdown-handler.ts` (121 LOC) effectuent la conversion via `PyMuPDF4LLM 2.0`, mais nécessitent l'émission de télémétrie JSON standard sur stdout (`pageCount`, `convertedSize`), le respect du plafond strict de 50 Mo (HTTP 413 `PAYLOAD_TOO_LARGE`), la fourniture d'en-têtes télémétriques symétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf4llm-engine`, `X-Page-Count`), la désinfection stricte de tout message d'erreur, et la documentation d'état de l'art formalisée (`docs/research/pdf-to-markdown-research.md`).

**Objectif du Deep-Dive :**
Moteur PDF to Markdown haute fidélité (Conversion structurelle GFM via PyMuPDF4LLM 2.0 : tableaux Markdown, en-têtes hiérarchiques H1-H6, listes imbriquées, blocs de code, et prévisualisation directe avec copie rapide et dialogue d'aperçu) :
1. Recherche d'état de l'art sur la conversion PDF vers Markdown (2026) : reconnaissance structurelle des tableaux, titres, listes et typographie, normalisation Unicode NFKC, plafond de 50 Mo, sécurité et isolation sans fuite d'infrastructure (`docs/research/pdf-to-markdown-research.md`).
2. Script Python `apps/api-server/src/python/pdf_to_markdown.py` (< 300 LOC) avec télémétrie JSON stdout (`pageCount`, `convertedSize`).
3. Handler backend `pdf-to-markdown-handler.ts` (< 300 LOC) sous Express 5 avec vérification de signature PDF (`%PDF-`), plafond de 50 Mo (HTTP 413), conformité RFC 5987, en-têtes télémétriques (`X-Original-Size`, `X-Converted-Size`, `X-Conversion-Engine: pymupdf4llm-engine`, `X-Page-Count`) et désinfection regex des erreurs.
4. Moteur frontend `pdfToMarkdownEngine` conforme à `ToolEngineContract<File, PdfToMarkdownExecuteEngineOptions, Blob>` branché sur `/convert/pdf-to-markdown` avec cycle d'annulation `AbortSignal` et progression fine (20%, 50%, 85%, 100%).
5. Module logique `pdf-to-markdown-logic.ts` (< 300 LOC) avec plafond de 50 Mo, validation bilingue et assainissement d'erreurs.
6. Composants modulaires `PdfToMarkdownOptions.tsx` et `PdfToMarkdownScenes.tsx` (< 300 LOC) avec refonte de `apps/everydaytools/src/pages/pdf-to-markdown.tsx` sur `useToolWorkflow` (préservation des 4 scènes canoniques Awwwards : Dropzone, Staging, Conduit, Result avec copie rapide `CopyButton`, dialogue de prévisualisation `TextPreviewDialog` avec tag `MD · GFM`, continuum `DocumentNextActionModal` et toast d'erreur `useToast`).

### Task 55.1 : Recherche d'État de l'Art PDF to Markdown (2026)
- [x] **Step 1: Benchmark empirique de la conversion PDF vers Markdown GFM (`docs/research/pdf-to-markdown-research.md`).**
- [x] **Step 2: Spécifier la restitution structurelle des tableaux, en-têtes, listes, normalisation et sécurité.**

### Task 55.2 : Consolidation Backend & Tests TDD
- [x] **Step 1: Mettre à jour `pdf_to_markdown.py` et `pdf-to-markdown-handler.ts` avec télémétrie JSON et conformité d'en-têtes.**
- [x] **Step 2: Vérifier et étendre la suite de tests unitaires backend (`pdf-to-markdown.test.ts`).**

### Task 55.3 : Adaptateur Frontend & Moteur Client
- [x] **Step 1: Nettoyer et mettre à jour le module logique `pdf-to-markdown-logic.ts` et tests unitaires (`pdf-to-markdown-logic.test.ts`).**
- [x] **Step 2: Moderniser le moteur client `pdf-to-markdown-engine.ts` avec contrat unifié et tests unitaires.**

### Task 55.4 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `PdfToMarkdownOptions.tsx` et `PdfToMarkdownScenes.tsx` (< 300 LOC).**
- [x] **Step 2: Refondre `apps/everydaytools/src/pages/pdf-to-markdown.tsx` avec `useToolWorkflow`, copie rapide, aperçu et `DocumentNextActionModal`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`pdf-to-markdown.test.tsx` et `pdf-to-markdown.test.ts`).**

### Task 55.5 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #53.**

---

## Phase 56: Tool #54 — `image-to-pdf` (Sprint 9)

### Contexte & Problématique
`image-to-pdf.tsx` (185 LOC) utilise actuellement un hook personnalisé obsolète `use-image-to-pdf-workflow.ts` (210 LOC) au lieu du contrat d'orchestration standardisé `useToolWorkflow<File[], Blob>`.
Les scènes sont rédigées de manière inline sans découpage en composants modulaires `ImageToPdfOptions.tsx` et `ImageToPdfScenes.tsx`.
Il n'existe pas de moteur client formalisé `imageToPdfEngine` implémentant `ToolEngineContract<File[], ImageToPdfExecuteEngineOptions, Blob>` avec gestion fine de la progression (`onProgress`), cycle d'annulation `AbortSignal` et options configurables (taille de page : Fit / A4, orientation : auto / portrait / landscape, marges : none / small / normal).
Le module logique existant `image-to-pdf-logic.ts` (134 LOC) ne prend pas en charge les calculs d'orientation A4 ou de marges personnalisées et effectue des appels vers un endpoint `/api/convert/image` non aligné.
Une recherche d'état de l'art formalisée doit être rédigée dans `docs/research/image-to-pdf-research.md`.

**Objectif du Deep-Dive :**
Moteur Image to PDF haute fidélité (combinaison multi-images in-browser via pdf-lib avec fallback normalisé Sharp, dimensions A4/Fit, orientation adaptative et marges réglables) :
1. Recherche d'état de l'art sur la compilation d'images vers PDF (2026) : encodages supportés en natif (JPEG/PNG), décodage Canvas/WebWorker (WebP, BMP, GIF), conversion serveur Sharp (HEIC, TIFF), géométrie de page A4 et calculs d'échelle (`docs/research/image-to-pdf-research.md`).
2. Module logique enrichi `image-to-pdf-logic.ts` (< 300 LOC) avec support des formats de page ('fit' | 'a4'), orientations ('auto' | 'portrait' | 'landscape'), marges ('none' | 'small' | 'normal') et tests unitaires complets.
3. Moteur client `image-to-pdf-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File[], ImageToPdfExecuteEngineOptions, Blob>` avec progression granulaire (10%, 40%, 75%, 100%) et cycle d'annulation `AbortSignal`.
4. Composants modulaires `ImageToPdfOptions.tsx` (< 300 LOC) et `ImageToPdfScenes.tsx` (< 300 LOC).
5. Refonte de `apps/everydaytools/src/pages/image-to-pdf.tsx` (< 300 LOC) sur `useToolWorkflow` avec préservation stricte des 4 scènes canoniques Awwwards, suppression de `use-image-to-pdf-workflow.ts` et continuum `DocumentNextActionModal`.
6. Tests complets TDD RED-GREEN (formatters, engine, options, UI integration).

### Task 56.1 : Recherche d'État de l'Art Image to PDF (2026)
- [x] **Step 1: Rédiger le benchmark empirique et la spécification géométrique (`docs/research/image-to-pdf-research.md`).**
- [x] **Step 2: Définir les matrices de compatibilité (JPEG, PNG, WebP, HEIC, TIFF, AVIF, BMP, SVG).**

### Task 56.2 : Logique Métier & Moteur Client TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour les calculs de géométrie et le moteur (`image-to-pdf-logic.test.ts` et `image-to-pdf-engine.test.ts`).**
- [x] **Step 2: Implémenter les options de mise en page et normalisation dans `image-to-pdf-logic.ts` (< 300 LOC).**
- [x] **Step 3: Implémenter `image-to-pdf-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 56.3 : Composants Modulaires & Page UI (Awwwards 4 Scènes)
- [x] **Step 1: Créer `ImageToPdfOptions.tsx` (< 300 LOC) avec sélecteurs tactiles de format, marges et orientation.**
- [x] **Step 2: Créer `ImageToPdfScenes.tsx` (< 300 LOC) intégrant `ImageToPdfFileList` et les 4 scènes canoniques.**
- [x] **Step 3: Refondre `apps/everydaytools/src/pages/image-to-pdf.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 4: Supprimer le hook obsolète `use-image-to-pdf-workflow.ts`.**
- [x] **Step 5: Mettre à jour et valider les tests UI (`image-to-pdf.test.tsx` et `image-to-pdf-options.test.tsx`).**

### Task 56.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #54.**

---

## Phase 57: Tool #55 — `image-compress` (Sprint 9)

### Contexte & Problématique
`image-compress.tsx` (222 LOC) utilise actuellement un hook personnalisé `use-image-compress-workflow.ts` (116 LOC) effectuant directement des appels réseau et gérant l'état local au lieu du contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `imageCompressEngine` implémentant `ToolEngineContract<File, ImageCompressExecuteEngineOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal` et typage strict des options (préréglages `light`, `balanced`, `strong`, ou qualité personnalisée).
Le backend Express 5 dispose d'un endpoint optimisé `POST /api/tools/image-compress` avec Sharp libvips 0.34 (`compressImageBuffer`, MozJPEG progressif, PNG quantize/deflate, WebP, AVIF) et en-têtes télémétriques symétriques (`X-Original-Size`, `X-Compressed-Size`, `X-Compression-Gain`).
Le hook obsolète `use-image-compress-workflow.ts` doit être supprimé et `image-compress.tsx` doit être refondu sur `useToolWorkflow` avec préservation intégrale des 4 scènes canoniques Awwwards (`ConversionDropzone`, `ImageCompressWorkbench`, `ProcessingAperture`, `ImageCompressResultView`, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Compress haute fidélité (Sharp libvips 0.34, compression intelligente selon le format JPEG/PNG/WebP/AVIF, préréglages Pareto, télémétrie temps réel et préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur la compression d'image en 2026 : MozJPEG avec trellis quantisation, PNG8 quantize avec dithering Floyd-Steinberg, WebP libwebp effort 6, AVIF rav1e/libaom, stripping de métadonnées EXIF/ICC et respect du plafond de 50 Mo (`docs/research/image-compress-research.md`).
2. Moteur client `image-compress-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ImageCompressExecuteEngineOptions, Blob>` branché sur `/api/tools/image-compress` avec progression fine et support `AbortSignal`.
3. Module logique `image-compress-logic.ts` (< 300 LOC) avec validation de fichiers (JPEG, PNG, WebP, AVIF), calculs de gain, et assainissement d'erreurs bilingue.
4. Refonte de `apps/everydaytools/src/pages/image-compress.tsx` (< 300 LOC) sur `useToolWorkflow`, suppression de `use-image-compress-workflow.ts`.
5. Tests complets TDD RED-GREEN (formatters, engine, workbench, result-view, UI page).

### Task 57.1 : Recherche d'État de l'Art Image Compress (2026)
- [x] **Step 1: Rédiger le benchmark empirique et la stratégie de compression Pareto (`docs/research/image-compress-research.md`).**
- [x] **Step 2: Documenter la matrice des codecs (JPEG MozJPEG, PNG8/Deflate, WebP, AVIF) et la télémétrie.**

### Task 57.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour le moteur client (`image-compress-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `image-compress-logic.ts` (< 300 LOC) avec validation et désinfection des erreurs.**
- [x] **Step 3: Implémenter `image-compress-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 57.3 : Raccordement UI & Awwwards 4 Scènes
- [x] **Step 1: Refondre `apps/everydaytools/src/pages/image-compress.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-image-compress-workflow.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`image-compress.test.tsx` et suites existantes).**

### Task 57.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #55.**

---

## Phase 58: Tool #56 — `image-resize` (Sprint 9)

### Contexte & Problématique
`image-resize.tsx` (179 LOC) utilise actuellement un hook personnalisé `use-image-resize-workflow.ts` (251 LOC) gérant l'orchestration, les appels API et l'état de résultat au lieu du contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `imageResizeEngine` implémentant `ToolEngineContract<File, ImageResizeExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser Canvas 2D haute fidélité (`imageSmoothingQuality = 'high'`) avec fallback serveur Express 5 `POST /api/tools/image-resize` (Sharp libvips 0.34 avec kernel Lanczos3), et validation stricte des dimensions (1 à 10 000 px, max 50 Mo).
Le hook obsolète `use-image-resize-workflow.ts` doit être supprimé et `image-resize.tsx` doit être refondu sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, `ImageResizeWorkbench` avec canvas réactif et panneau de contrôles, `ImageResizeResultScene` avec `StudioGeometryResult`, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Resize haute fidélité (In-browser Canvas 2D bicubique/Lanczos, fallback Sharp libvips 0.34, validation stricte, préservation du ratio d'aspect, préréglages standard et formats sociaux, et préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur le redimensionnement d'image en 2026 : algorithmes d'interpolation (Lanczos3, bicubique, Mitchell-Netravali), gestion de la mémoire, limitation stricte à 10 000 px et 50 Mo, fallback transparent in-browser -> serveur (`docs/research/image-resize-research.md`).
2. Moteur client `image-resize-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ImageResizeExecuteOptions, Blob>` avec support in-browser Canvas et fallback serveur `/api/tools/image-resize`, suivi de progression et `AbortSignal`.
3. Module logique `image-resize-logic.ts` (< 300 LOC) avec validation de dimensions, sanitization d'erreurs bilingue (zéro fuite Sharp/libvips).
4. Refonte de `apps/everydaytools/src/pages/image-resize.tsx` (< 300 LOC) sur `useToolWorkflow`, suppression de `use-image-resize-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, workbench, result-scene, UI page).

### Task 58.1 : Recherche d'État de l'Art Image Resize (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/image-resize-research.md`).**
- [x] **Step 2: Documenter la matrice des interpolations et le protocole hybride in-browser/serveur.**

### Task 58.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour le moteur client (`image-resize-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `image-resize-logic.ts` (< 300 LOC) avec validation et assainissement des erreurs.**
- [x] **Step 3: Implémenter `image-resize-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 58.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Refondre `apps/everydaytools/src/pages/image-resize.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-image-resize-workflow.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`image-resize.test.tsx` et suites existantes).**

### Task 58.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #56.**

---

## Phase 59: Tool #57 — `image-crop` (Sprint 9)

### Contexte & Problématique
`image-crop.tsx` (195 LOC) utilise actuellement un hook personnalisé `use-image-crop-workflow.ts` (291 LOC) gérant l'orchestration, le drag & drop, les calculs de ratios, et les appels API direct au lieu du contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `imageCropEngine` implémentant `ToolEngineContract<File, ImageCropExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser Canvas 2D haute fidélité (`imageSmoothingQuality = 'high'`) avec fallback serveur Express 5 `POST /api/tools/image-crop` (Sharp libvips 0.34 avec auto-orientation EXIF, color management sRGB et coordonnées clampées), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++).
De plus, `image-crop-logic.ts` (294 LOC) flirte avec le plafond strict des 300 LOC et doit être modularisé via `image-crop-presets.ts` (< 100 LOC) pour isoler les définitions de formats et ratios, tout en intégrant `cleanErrorMessage` et la validation sans franchir le seuil anti-monolithe.
Le hook obsolète `use-image-crop-workflow.ts` et le service `image-crop-api.ts` doivent être supprimés et `image-crop.tsx` doit être refondu sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, `ImageCropWorkbench` avec canvas interactif, poignées tactiles et inspecteur, `ImageCropResultShowcase` avec `StudioGeometryResult`, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Crop universel et haute fidélité (In-browser Canvas 2D avec blit 1:1, fallback Sharp libvips 0.34, validation stricte, coordonnées normalisées, préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur le recadrage photographique en 2026 : blit Canvas 2D sans perte de résolution, respect de l'espace colorimétrique sRGB, orientation EXIF mobile (tags 5 à 8), gestion des limites de mémoire sur mobile et protocole hybride in-browser/serveur (`docs/research/image-crop-research.md`).
2. Modularisation des presets et formats via `image-crop-presets.ts` (< 100 LOC) et durcissement de `image-crop-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs bilingue.
3. Moteur client `image-crop-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ImageCropExecuteOptions, Blob>` avec support in-browser Canvas et fallback serveur `/api/tools/image-crop`, suivi de progression et `AbortSignal`.
4. Refonte de `apps/everydaytools/src/pages/image-crop.tsx` (< 300 LOC) sur `useToolWorkflow`, suppression de `use-image-crop-workflow.ts` et `image-crop-api.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, workbench, result-showcase, UI page).

### Task 59.1 : Recherche d'État de l'Art Image Crop (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/image-crop-research.md`).**
- [x] **Step 2: Documenter la matrice des coordonnées et le protocole hybride in-browser/serveur.**

### Task 59.2 : Modularisation Presets & Logique Métier TDD
- [x] **Step 1: Créer `image-crop-presets.ts` (< 100 LOC) et mettre à jour `image-crop-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 2: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`image-crop-logic.test.ts`, `image-crop-engine.test.ts`).**
- [x] **Step 3: Implémenter `image-crop-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 59.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Refondre `apps/everydaytools/src/pages/image-crop.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-image-crop-workflow.ts`, le service `image-crop-api.ts` et leurs tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`image-crop.test.tsx` et suites existantes).**

### Task 59.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #57.**

---

## Phase 60: Tool #58 — `flip-rotate-image` (Sprint 9)

### Contexte & Problématique
`flip-rotate-image.tsx` (155 LOC) utilise actuellement un hook personnalisé `use-flip-rotate-workflow.ts` (272 LOC) qui gère directement les transformations, les raccourcis clavier, les appels API et l'état de résultat au lieu du contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `flipRotateEngine` implémentant `ToolEngineContract<File, FlipRotateExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser Canvas 2D haute fidélité (`imageSmoothingQuality = 'high'`, bounding box recalculée trigonométriquement) avec fallback serveur Express 5 `POST /api/tools/flip-rotate` (Sharp libvips 0.34 avec auto-orientation EXIF, rotation arbitraire avec gestion d'arrière-plan blanc pour JPEG / transparent pour PNG/WebP, et miroirs horizontal/vertical), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++ ni de chemins absolus).
Le hook obsolète `use-flip-rotate-workflow.ts` doit être supprimé et remplacé par une séparation propre entre le moteur client d'exécution `flip-rotate-engine.ts` (< 300 LOC), un hook léger de contrôles d'interaction `use-flip-rotate-state.ts` (< 150 LOC) et la page `flip-rotate-image.tsx` (< 300 LOC) refondue sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, `FlipRotateWorkbench` avec manipulation tactile de l'angle, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Flip & Rotate universel et haute fidélité (In-browser Canvas 2D avec recalcul trigonométrique, fallback Sharp libvips 0.34, validation stricte, raccourcis clavier, et préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur la rotation et retournement d'image en 2026 : transformations matricielles Canvas 2D, calculs de bounding box pour angles arbitraires, gestion de la mémoire, compatibilité formats (PNG, JPEG, WebP, AVIF) et protocole hybride in-browser/serveur (`docs/research/flip-rotate-image-research.md`).
2. Moteur client `flip-rotate-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, FlipRotateExecuteOptions, Blob>` avec support in-browser Canvas et fallback serveur `/api/tools/flip-rotate`, suivi de progression et `AbortSignal`.
3. Module logique `flip-rotate-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks C++/Sharp/libvips).
4. Hook d'interaction léger `use-flip-rotate-state.ts` (< 150 LOC) et refonte de `apps/everydaytools/src/pages/flip-rotate-image.tsx` (< 300 LOC) sur `useToolWorkflow`, suppression de `use-flip-rotate-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, format, workbench, in-browser, UI page).

### Task 60.1 : Recherche d'État de l'Art Flip & Rotate Image (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/flip-rotate-image-research.md`).**
- [x] **Step 2: Documenter la trigonométrie des bounding boxes et le protocole hybride in-browser/serveur.**

### Task 60.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`flip-rotate-logic.test.ts`, `flip-rotate-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `flip-rotate-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `flip-rotate-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 60.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-flip-rotate-state.ts` (< 150 LOC) et refondre `apps/everydaytools/src/pages/flip-rotate-image.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-flip-rotate-workflow.ts` et son test obsolète `use-flip-rotate-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`flip-rotate-image.test.tsx` et suites existantes).**

### Task 60.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #58.**

---

## Phase 61: Tool #59 — `watermark-image` (Sprint 9)

### Contexte & Problématique
`watermark-image.tsx` (294 LOC) utilise actuellement un hook monolithique personnalisé `use-watermark-workflow.ts` (261 LOC) qui orchestre directement les événements fichiers, les raccourcis clavier, les appels de rendu et le cycle de vie modal au lieu du contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `watermarkImageEngine` implémentant `ToolEngineContract<File, WatermarkImageExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser Canvas 2D haute fidélité (`imageSmoothingQuality = 'high'`, support des polices système/locales, contraste ombre/lumière `isColorLight`, matrice 9 points et trame diagonale mosaïque) avec fallback serveur Express 5 `POST /api/tools/watermark-image` (Sharp libvips 0.34 avec composition SVG vectorielle, préservation de transparence alpha et normalisation sRGB), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++ ni de chemins absolus).
Le hook obsolète `use-watermark-workflow.ts` doit être supprimé et remplacé par une séparation propre entre le moteur client d'exécution `watermark-image-engine.ts` (< 300 LOC), un hook léger de contrôles d'interaction `use-watermark-image-state.ts` (< 150 LOC) et la page `watermark-image.tsx` (< 300 LOC) refondue sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, `WatermarkStudio` avec `StudioCommandBar`, prévisualisation en temps réel avec maintien Espace pour l'original, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Watermark universel et haute fidélité (In-browser Canvas 2D avec matrice 9-points et trame diagonale, fallback Sharp libvips 0.34, validation stricte, raccourcis clavier, et préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur le filigrane d'image en 2026 : typographie vectorielle Canvas 2D, calculs de matrices 9 points et trames diagonales anti-vol, gestion du contraste d'ombre, compatibilité formats (PNG, JPEG, WebP, AVIF, TIFF) et protocole hybride in-browser/serveur (`docs/research/watermark-image-research.md`).
2. Moteur client `watermark-image-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, WatermarkImageExecuteOptions, Blob>` avec support in-browser Canvas et fallback serveur `/api/tools/watermark-image`, suivi de progression et `AbortSignal`.
3. Module logique `watermark-logic.ts` (< 300 LOC) avec constantes de taille/mimes, validation et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks C++/Sharp/libvips).
4. Hook d'interaction léger `use-watermark-image-state.ts` (< 150 LOC) et refonte de `apps/everydaytools/src/pages/watermark-image.tsx` (< 300 LOC) sur `useToolWorkflow`, suppression de `use-watermark-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, format, workbench, in-browser, UI page).

### Task 61.1 : Recherche d'État de l'Art Watermark Image (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/watermark-image-research.md`).**
- [x] **Step 2: Documenter la géométrie matricielle 9 points, le carrelage diagonal et le protocole hybride in-browser/serveur.**

### Task 61.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`watermark-image-logic.test.ts`, `watermark-image-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `watermark-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `watermark-image-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 61.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-watermark-image-state.ts` (< 150 LOC) et refondre `apps/everydaytools/src/pages/watermark-image.tsx` (< 300 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-watermark-workflow.ts` et son test obsolète `use-watermark-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`watermark-image.test.tsx` et suites existantes).**

### Task 61.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #59.**

---

## Phase 62: Tool #60 — `image-filters` (Sprint 9)

### Contexte & Problématique
`image-filters.tsx` (190 LOC) utilise un hook monolithique personnalisé `use-image-filters-workflow.ts` (262 LOC) qui orchestre directement les événements de fichiers, l'état de filmstrip, les raccourcis clavier, les appels de rendu in-browser et l'export manuel sans passer par le contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `imageFiltersEngine` implémentant `ToolEngineContract<File, ImageFiltersExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution primaire in-browser Canvas 2D haute fidélité (`imageSmoothingQuality = 'high'`, support des 27 presets esthétiques et canaux individuels de color grading) avec fallback serveur Express 5 `POST /api/tools/image-filter` (Sharp libvips 0.34 avec modulate, recomb, grayscale, negate, blur, sharpen), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++ ni de chemins absolus).
Le hook obsolète `use-image-filters-workflow.ts` doit être supprimé et remplacé par une séparation propre entre le moteur client d'exécution `image-filters-engine.ts` (< 300 LOC), un hook léger de contrôles d'interaction `use-image-filters-state.ts` (< 200 LOC) et la page `image-filters.tsx` (< 250 LOC) refondue sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, Darkroom Studio pleine largeur avec `FiltersTopBar`, `FiltersViewport`, `FiltersConsoleSection` avec filmstrip interactif et console de color grading tactile, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Filters universel et haute fidélité (In-browser Canvas 2D avec 27 presets argentiques et canaux RGB/HSL, fallback Sharp libvips 0.34, validation stricte, raccourcis clavier, et préservation 100% de la vitrine Awwwards) :
1. Recherche d'état de l'art sur le color grading et filtres d'image en 2026 : matrices CSS filter, interpolation de presets, accélération matérielle Canvas 2D, compatibilité formats (PNG, JPEG, WebP, AVIF, TIFF) et protocole hybride in-browser/serveur (`docs/research/image-filters-research.md`).
2. Moteur client `image-filters-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ImageFiltersExecuteOptions, Blob>` avec support in-browser Canvas et fallback serveur `/api/tools/image-filter`, suivi de progression et `AbortSignal`.
3. Module logique `image-filters-logic.ts` (< 300 LOC) avec constantes de taille/mimes, validation et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks C++/Sharp/libvips).
4. Hook d'interaction léger `use-image-filters-state.ts` (< 200 LOC) et refonte de `apps/everydaytools/src/pages/image-filters.tsx` (< 250 LOC) sur `useToolWorkflow`, suppression de `use-image-filters-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, format, filmstrip, workbench, in-browser, UI page).

### Task 62.1 : Recherche d'État de l'Art Image Filters (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/image-filters-research.md`).**
- [x] **Step 2: Documenter la colorimétrie des 27 presets, l'interpolation d'intensité et le protocole hybride in-browser/serveur.**

### Task 62.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`image-filters-logic.test.ts`, `image-filters-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `image-filters-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `image-filters-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 62.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-image-filters-state.ts` (< 200 LOC) et refondre `apps/everydaytools/src/pages/image-filters.tsx` (< 250 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-image-filters-workflow.ts` et son test obsolète `use-image-filters-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`image-filters.test.tsx` et suites existantes).**

### Task 62.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #60.**

---

## Phase 63: Tool #61 — `image-upscale` (Sprint 9)

### Contexte & Problématique
`image-upscale.tsx` (176 LOC) utilise un hook monolithique personnalisé `use-image-upscale-workflow.ts` (263 LOC) qui gère de front les événements de drag-and-drop, le dimensionnement, les appels directs `fetch('/api/tools/image-upscale')`, le fallback client manuel et le cycle de vie sans se conformer au contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `imageUpscaleEngine` implémentant `ToolEngineContract<File, ImageUpscaleExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution primaire serveur Express 5 `POST /api/tools/image-upscale` (Sharp libvips 0.34 avec rééchantillonnage Lanczos3, normalisation sRGB, masque de netteté unsharp mask sigma 0.8 / m1 0.8 / m2 0.3, plafonnement 8000px maxDimension) et couche de résilience in-browser Canvas 2D (`imageSmoothingQuality = 'high'`), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++ ni de chemins système).
Le hook obsolète `use-image-upscale-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `image-upscale-engine.ts` (< 300 LOC), un hook léger de contrôles d'interaction `use-image-upscale-state.ts` (< 200 LOC) et la page `image-upscale.tsx` (< 200 LOC) refondue sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, Atelier Studio pleine largeur avec `StudioCommandBar`, `ImageUpscaleStage` avec loupe optique de détail et toggle unsharp mask, `ImageUpscaleResultView` avec curseur split-screen `CompareReveal`, vue côte à côte ou image finale, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Image Upscale universel et haute fidélité (Sharp Lanczos3 serveur, fallback Canvas 2D haute qualité, facteurs 2x et 4x avec plafonnement 8000px, masque de netteté, loupe interactive et vitrine Awwwards préservée) :
1. Recherche d'état de l'art sur l'agrandissement d'image et le super-sampling en 2026 : rééchantillonnage Lanczos3 vs Bicubique multi-étapes, masque flou (unsharp mask), limitations de mémoire GPU/Canvas, gestion des formats (PNG, JPEG, WebP, AVIF, TIFF) et protocole hybride serveur/in-browser (`docs/research/image-upscale-research.md`).
2. Moteur client `image-upscale-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ImageUpscaleExecuteOptions, Blob>` avec support serveur primaire `/api/tools/image-upscale`, fallback in-browser Canvas 2D, suivi de progression et `AbortSignal`.
3. Module logique `image-upscale-logic.ts` (< 300 LOC) avec constantes de taille/mimes, validation, calculs de mégapixels et d'échelle, et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks C++/Sharp/libvips).
4. Hook d'interaction léger `use-image-upscale-state.ts` (< 200 LOC) et refonte de `apps/everydaytools/src/pages/image-upscale.tsx` (< 200 LOC) sur `useToolWorkflow`, suppression de `use-image-upscale-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, dimensioning, workbench, in-browser, UI page).

### Task 63.1 : Recherche d'État de l'Art Image Upscale (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/image-upscale-research.md`).**
- [x] **Step 2: Documenter les algorithmes Lanczos3, l'unsharp masking adaptatif, et le protocole hybride serveur/client.**

### Task 63.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`image-upscale-logic.test.ts`, `image-upscale-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `image-upscale-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `image-upscale-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 63.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-image-upscale-state.ts` (< 200 LOC) et refondre `apps/everydaytools/src/pages/image-upscale.tsx` (< 200 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-image-upscale-workflow.ts` et son test obsolète `use-image-upscale-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`image-upscale.test.tsx` et suites existantes).**

### Task 63.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #61.**

---

## Phase 64: Tool #62 — `favicon-generator` (Sprint 9)

### Contexte & Problématique
`favicon-generator.tsx` (184 LOC) utilise un hook monolithique personnalisé `use-favicon-workflow.ts` (256 LOC) qui orchestre directement les événements de drag-and-drop, le dimensionnement, les appels directs `fetch('/api/tools/favicon-generate')`, la génération client ZIP/ICO et le cycle de vie sans se conformer au contrat universel `useToolWorkflow<File, Blob>`.
Il n'existe pas de moteur client dédié `faviconGeneratorEngine` implémentant `ToolEngineContract<File, FaviconGeneratorExecuteOptions, Blob>` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution primaire serveur Express 5 `POST /api/tools/favicon-generate` (Sharp libvips 0.34 avec génération multi-résolution 16x16, 32x32, 48x48, 180x180, 192x192, 512x512, ICO multi-images standard, `site.webmanifest`, `favicon-snippet.html` et empaquetage ZIP fflate) et couche de résilience in-browser Canvas 2D (`renderCompositedCanvas` + `buildClientFaviconZip`), et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Sharp/libvips/C++ ni de chemins système).
Le hook obsolète `use-favicon-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `favicon-generator-engine.ts` (< 300 LOC), un hook léger de contrôles d'interaction `use-favicon-state.ts` (< 200 LOC) et la page `favicon-generator.tsx` (< 250 LOC) refondue sur `useToolWorkflow` avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, Atelier Studio pleine largeur avec `FaviconTopBar`, `FaviconControlBar`, `FaviconAlerts`, prévisualisations multi-écrans `FaviconBrowserPreview`, `FaviconMobilePreview`, `FaviconSearchPreview`, grille `FaviconSizesGrid`, et panneau de code `FaviconCodePanel`).

**Objectif du Deep-Dive :**
Moteur Favicon Generator universel et haute fidélité (Sharp + png2ico serveur, fallback Canvas 2D + JSZip haute qualité, export complet ZIP / ICO / PNG, 5 vues interactives et vitrine Awwwards préservée) :
1. Recherche d'état de l'art sur la génération de favicons en 2026 : spécifications modernes Web App Manifest, Apple Touch Icons (180x180), conteneurs ICO multi-tailles (16, 32, 48), SVG vectoriels `mask-icon`, normalisation sRGB, padding/rayonnement de forme (squircle, rounded, circle) et protocole hybride serveur/in-browser (`docs/research/favicon-generator-research.md`).
2. Moteur client `favicon-generator-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, FaviconGeneratorExecuteOptions, Blob>` avec support serveur primaire `/api/tools/favicon-generate`, fallback in-browser Canvas 2D / JSZip, suivi de progression et `AbortSignal`.
3. Module logique `favicon-logic.ts` (< 300 LOC) avec constantes de taille/mimes, validation de fichiers, génération de snippets (HTML, WebManifest, Next.js Metadata), calculs de formats et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks C++/Sharp/libvips).
4. Hook d'interaction léger `use-favicon-state.ts` (< 200 LOC) et refonte de `apps/everydaytools/src/pages/favicon-generator.tsx` (< 250 LOC) sur `useToolWorkflow`, suppression de `use-favicon-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, snippets, in-browser, UI page).

### Task 64.1 : Recherche d'État de l'Art Favicon Generator (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/favicon-generator-research.md`).**
- [x] **Step 2: Documenter la matrice de résolutions (ICO 16/32/48, Touch Icon 180, PWA 192/512), les calculs de padding/squircle et le protocole hybride serveur/client.**

### Task 64.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`favicon-logic.test.ts`, `favicon-generator-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `favicon-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `favicon-generator-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 64.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-favicon-state.ts` (< 200 LOC) et refondre `apps/everydaytools/src/pages/favicon-generator.tsx` (< 250 LOC) sur `useToolWorkflow`.**
- [x] **Step 2: Supprimer le hook obsolète `use-favicon-workflow.ts` et son test obsolète `use-favicon-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`favicon-control-bar.test.ts`, `favicon.test.ts` et suites existantes).**

### Task 64.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #62.**

---

## Phase 65: Tool #63 — `background-remover` (Sprint 10 Kickoff)

### Contexte & Problématique
`background-remover.tsx` (145 LOC) s'appuie sur un hook d'orchestration personnalisé `use-background-remover-workflow.ts` (154 LOC) et `use-background-remover-queue.ts` (188 LOC) qui effectuent des appels directs `fetch(apiUrl('/api/remove-background'))` sans se conformer au contrat universel `ToolEngineContract<File, BackgroundRemoverExecuteOptions, Blob>`.
Il n'existe pas de moteur client dédié `backgroundRemoverEngine` implémentant `ToolEngineContract<File, BackgroundRemoverExecuteOptions, Blob>` avec suivi de progression (`onProgress`), cycle d'annulation `AbortSignal`, exécution primaire serveur Express 5 `POST /api/remove-background` (daemon rembg Python 3.12 / ONNX en mémoire persistante `isnet-general-use` ou `u2net`) et couche de résilience in-browser WASM via `@imgly/background-removal`, et assainissement strict des erreurs (zéro fuite de détails d'infrastructure Python, rembg, onnx, u2net ni de chemins système `/tmp/`, `/home/`).
Le hook obsolète `use-background-remover-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `background-remover-engine.ts` (< 300 LOC), un hook d'interaction et de file d'attente `use-background-remover-state.ts` (< 300 LOC) et la page `background-remover.tsx` (< 200 LOC) avec préservation intégrale des scènes Awwwards (`ConversionDropzone`, Atelier Studio pleine largeur avec `RemoverStudioScene`, sélecteur de fond `RemoverBackdropSelector`, curseur split-screen `RemoverStudioViewport`, galerie par lot `RemoverBatchGallery`, et `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Background Remover universel et haute fidélité (daemon rembg ONNX serveur, fallback client in-browser `@imgly/background-removal`, gestion single et batch, composition de fond et vitrine Awwwards préservée) :
1. Recherche d'état de l'art sur la suppression d'arrière-plan par IA en 2026 : modèles d'estimation de masque (IS-Net, U2-Net, BiRefNet), performances onnxruntime, matting alpha, pipelines in-browser WASM et protocole hybride serveur/client (`docs/research/background-remover-research.md`).
2. Moteur client `background-remover-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, BackgroundRemoverExecuteOptions, Blob>` avec support serveur primaire `POST /api/remove-background`, fallback in-browser `@imgly/background-removal`, suivi de progression et `AbortSignal`.
3. Module logique `background-remover-logic.ts` (< 300 LOC) avec constantes de taille/mimes, validation de fichiers, fonctions de composition (`compositeImage`), et assainissement d'erreurs bilingue (neutralisation des chemins système et leaks python/rembg/onnx).
4. Hook d'interaction léger `use-background-remover-state.ts` (< 300 LOC) et refonte de `apps/everydaytools/src/pages/background-remover.tsx` (< 200 LOC), suppression de `use-background-remover-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, compositing, state, UI page).

### Task 65.1 : Recherche d'État de l'Art Background Remover (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/background-remover-research.md`).**
- [x] **Step 2: Documenter les architectures IS-Net/U2-Net, le matting alpha, et le protocole hybride serveur/client WASM.**

### Task 65.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`background-remover-logic.test.ts`, `background-remover-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `background-remover-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `background-remover-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 65.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-background-remover-state.ts` (< 300 LOC) et refondre `apps/everydaytools/src/pages/background-remover.tsx` (< 200 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-background-remover-workflow.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`background-remover.test.tsx` et suites existantes).**

### Task 65.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #63.**

---

## Phase 66: Tool #64 — `metadata-cleaner` (Sprint 10)

### Contexte & Problématique
`metadata-cleaner.tsx` (157 LOC) s'appuie sur un hook d'orchestration personnalisé `use-metadata-cleaner-workflow.ts` (225 LOC) qui mélange la gestion du drag-and-drop, l'inspection en direct via `inspectFileMetadata`, le nettoyage en local (Canvas 2D / in-browser `pdf-lib`) sans jamais faire appel à la route backend dédiée `POST /metadata/clean` (qui gère pourtant le stripping sans perte EXIF via `piexif.remove()`, le recalibrage sRGB sous Sharp, et le stripping de stream XMP + linéarisation QPDF pour les PDFs).
Il n'existe pas de moteur client universel `metadataCleanerEngine` implémentant `ToolEngineContract<File, MetadataCleanerExecuteOptions, Blob>` avec suivi de progression (`onProgress`), cycle d'annulation `AbortSignal`, exécution primaire serveur Express 5 `POST /metadata/clean` et couche de résilience in-browser (Canvas 2D pour images, `pdf-lib` pour PDF), et assainissement strict des erreurs bilingues (zéro fuite de détails d'infrastructure Sharp, piexif, pdf-lib, C++ ni de chemins système `/tmp/`, `/home/`).
Le hook obsolète `use-metadata-cleaner-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `metadata-cleaner-engine.ts` (< 300 LOC), un hook d'état léger `use-metadata-cleaner-state.ts` (< 250 LOC) et la page `metadata-cleaner.tsx` (< 200 LOC) câblée sur `useToolWorkflow` + `useFileDrop`, avec préservation intégrale des scènes Awwwards (`ConversionDropzone` max-w-5xl, `MetadataCleanerWorkbench` avec commande bar et tags all/sensitive, et `ConversionResult` avec `NextActionModal` ou `ImageNextActionModal`).

**Objectif du Deep-Dive :**
Moteur Metadata Cleaner universel et haute fidélité (serveur Express 5 `POST /metadata/clean` lossless/Sharp/QPDF, fallback client in-browser, inspection de tags réactive et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur le nettoyage de métadonnées de fichiers (EXIF, IPTC, XMP, PDF catalogs, ICC color profiles, fuites de géolocalisation et vie privée) et protocole hybride serveur/client (`docs/research/metadata-cleaner-research.md`).
2. Moteur client `metadata-cleaner-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, MetadataCleanerExecuteOptions, Blob>` avec support serveur primaire `POST /metadata/clean`, fallback in-browser Canvas/pdf-lib, suivi de progression et `AbortSignal`.
3. Module logique `metadata-cleaner-logic.ts` (< 300 LOC) avec constantes de taille (50MB)/mimes, validation de fichiers (`validateMetadataFile`), fonctions d'anonymisation et assainissement d'erreurs bilingue (`cleanErrorMessage`).
4. Hook d'interaction léger `use-metadata-cleaner-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/metadata-cleaner.tsx` (< 200 LOC) sur `useToolWorkflow` + `useFileDrop`, suppression de `use-metadata-cleaner-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, state, UI page).

### Task 66.1 : Recherche d'État de l'Art Metadata Cleaner (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/metadata-cleaner-research.md`).**
- [x] **Step 2: Documenter les formats de métadonnées (EXIF, IPTC, XMP, PDF DocInfo/Catalog), les risques de fuite de données personnelles, et le protocole hybride serveur/client.**

### Task 66.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`metadata-cleaner-logic.test.ts`, `metadata-cleaner-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `metadata-cleaner-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `metadata-cleaner-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 66.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-metadata-cleaner-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/metadata-cleaner.tsx` (< 200 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-metadata-cleaner-workflow.ts` et son test obsolète `use-metadata-cleaner-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`metadata-cleaner.test.ts`, `use-metadata-cleaner-state.test.ts`).**

### Task 66.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #64.**

---

## Phase 67: Tool #65 — `ai-text-scrubber` (Sprint 10)

### Contexte & Problématique
`ai-text-scrubber.tsx` (44 LOC) s'appuie sur un hook d'orchestration personnalisé `use-ai-scrubber-workflow.ts` (249 LOC) qui mélange la gestion du drag-and-drop de fichiers texte (max 5 Mo), l'analyse syntaxique en direct (`analyzeText`), l'historique d'annulation (`undoStack`), les raccourcis clavier (Ctrl/Cmd+Enter, Escape) et le nettoyage local via `executeTextScrubbing` sans se conformer au contrat universel `ToolEngineContract<string | File, AiScrubberExecuteOptions, AiScrubberResultData>`.
Il n'existe pas de moteur client universel `aiTextScrubberEngine` implémentant `ToolEngineContract` avec suivi de progression (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser haute performance (< 5ms, 100% privé, détection fine des filigranes invisibles Unicode, tirets cadratins IA, clichés stylistiques FR/EN, symboles décoratifs et espaces superflus) avec intégration de la route backend Express 5 `POST /text/scrub` (`scrubText` avec dictionnaire étendu de clichés), et assainissement strict des erreurs bilingues (zéro fuite de détails d'infrastructure serveur ni de chemins système `/tmp/`, `/home/`).
Le hook obsolète `use-ai-scrubber-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `ai-text-scrubber-engine.ts` (< 300 LOC), un hook d'état léger `use-ai-scrubber-state.ts` (< 250 LOC) et la page `ai-text-scrubber.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`AiScrubberWorkbench`, `AiScrubberCommandBar`, `AiScrubberInputPane`, `AiScrubberOutputPane`).

**Objectif du Deep-Dive :**
Moteur AI Text Scrubber universel et haute fidélité (In-browser synchrone/WebWorker 100% privé, passerelle backend Express 5 `POST /text/scrub`, suppression des filigranes stéganographiques zero-width, normalisation typographique suisse et humanisation des clichés IA) :
1. Recherche d'état de l'art sur la détection et neutralisation des filigranes IA stéganographiques (caractères invisibles zero-width U+200B..U+200F, U+FEFF, U+2060..U+2064, U+00AD), surcharge de tirets cadratins, clichés lexicaux et protocole hybride in-browser/serveur (`docs/research/ai-text-scrubber-research.md`).
2. Moteur client `ai-text-scrubber-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<string | File, AiScrubberExecuteOptions, AiScrubberResultData>` avec support in-browser ultra-rapide et fallback/complément serveur `POST /text/scrub`, suivi de progression et `AbortSignal`.
3. Module logique `ai-text-scrubber-logic.ts` (< 300 LOC) avec constantes de taille (100k caractères / 5 Mo), validation de fichiers texte, assainissement d'erreurs bilingue (`cleanErrorMessage`).
4. Hook d'interaction léger `use-ai-scrubber-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/ai-text-scrubber.tsx` (< 100 LOC), suppression de `use-ai-scrubber-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, export, state, UI page).

### Task 67.1 : Recherche d'État de l'Art AI Text Scrubber (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/ai-text-scrubber-research.md`).**
- [x] **Step 2: Documenter les formats de filigranes invisibles Unicode, la surreprésentation des tirets cadratins, les matrices de clichés FR/EN et le protocole hybride serveur/client.**

### Task 67.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`ai-text-scrubber-logic.test.ts`, `ai-text-scrubber-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `ai-text-scrubber-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `ai-text-scrubber-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 67.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-ai-scrubber-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/ai-text-scrubber.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-ai-scrubber-workflow.ts` et son test obsolète `use-ai-scrubber-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`ai-text-scrubber.test.ts`, `use-ai-scrubber-state.test.ts`).**

### Task 67.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #65.**

---

## Phase 68: Tool #66 — `checksum` (Sprint 10)

### Contexte & Problématique
`checksum.tsx` (85 LOC) s'appuie sur un hook d'orchestration personnalisé `use-checksum-workflow.ts` (180 LOC) qui mélange la gestion du drag-and-drop, la lecture binaire du fichier entier en RAM via `file.arrayBuffer()`, le calcul direct des empreintes sans passer par le contrat universel `ToolEngineContract<File, ChecksumExecuteOptions, ChecksumResultData>`.
Il n'existe pas de moteur client universel `checksumEngine` implémentant `ToolEngineContract` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, exécution in-browser haute performance (SubtleCrypto matériel pour SHA-256, SHA-512, SHA-384, SHA-1 et MD5 pur sans débordement de mémoire), validation préalable des fichiers (`validateChecksumFile`, protection anti-freeze mémoire 500 Mo), et assainissement strict des erreurs bilingues (zéro fuite de détails d'infrastructure ni de chemins système `/tmp/`, `/home/`).
Le hook obsolète `use-checksum-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `checksum-engine.ts` (< 300 LOC), un hook d'état léger `use-checksum-state.ts` (< 250 LOC) et la page `checksum.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`ConversionDropzone` max-w-5xl, `ChecksumWorkbench`, `ChecksumCommandBar`, `ChecksumCardsGrid`, `ChecksumCompareSection`).

**Objectif du Deep-Dive :**
Moteur Checksum universel et haute fidélité (In-browser SubtleCrypto matériel + MD5 pure JS, 100% privé, zéro transmission réseau, suivi de progression, export direct UNIX/rapport et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur le calcul d'empreintes cryptographiques en 2026 : performances SubtleCrypto, résistance aux collisions, gestion mémoire des fichiers volumineux (> 100 Mo), formats de rapport d'intégrité et protocole 100% in-browser (`docs/research/checksum-research.md`).
2. Moteur client `checksum-engine.ts` (< 300 LOC) conforme à `ToolEngineContract<File, ChecksumExecuteOptions, ChecksumResultData>` avec support multithread/WebCrypto, calcul parallèle, suivi de progression et `AbortSignal`.
3. Module logique `checksum-logic.ts` (< 300 LOC) avec constantes de taille (500 Mo), validation de fichiers (`validateChecksumFile`), fonctions de comparaison et assainissement d'erreurs bilingue (`cleanErrorMessage`).
4. Hook d'interaction léger `use-checksum-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/checksum.tsx` (< 100 LOC), suppression de `use-checksum-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, export, state, UI page).

### Task 68.1 : Recherche d'État de l'Art Checksum (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/checksum-research.md`).**
- [x] **Step 2: Documenter les algorithmes (SHA-256, SHA-512, SHA-384, SHA-1, MD5), les seuils de mémoire vive (100 Mo / 500 Mo), et la politique 100% in-browser.**

### Task 68.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`checksum-logic.test.ts`, `checksum-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `checksum-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `checksum-engine.ts` (< 300 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 68.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-checksum-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/checksum.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-checksum-workflow.ts` et son test obsolète `use-checksum-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`checksum-workbench.test.ts`, `use-checksum-state.test.ts`).**

### Task 68.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #66.**

---

## Phase 69: Tool #67 — `base64` (Sprint 11 Kickoff)

### Contexte & Problématique
`base64.tsx` (137 LOC) s'appuie sur le hook custom `use-base64-workflow.ts` (286 LOC) qui mélange la gestion du drag-and-drop, l'encodage/décodage texte inline, la conversion asynchrone de fichiers binaires via `FileReader`, la gestion de l'historique d'annulation et le téléchargement direct de Blob sans passer par le contrat universel `ToolEngineContract<Base64EngineInput, Base64ExecuteOptions, Base64ResultData>`.
Il n'existe pas de moteur client universel `base64Engine` implémentant `ToolEngineContract` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, validation préalable de fichiers binaires (plafond strict 50 Mo pour prévenir les crashs d'allocation de chaînes V8 dans le thread UI), protection mémoire sur les chaînes de décodage (> 100M caractères), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-base64-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `base64-engine.ts` (< 150 LOC), un hook d'état léger `use-base64-state.ts` (< 250 LOC) et la page `base64.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`Base64TopBar`, `Base64Workbench`, `Base64SourcePane`, `Base64ResultPane`).

**Objectif du Deep-Dive :**
Moteur Base64 universel et haute fidélité (In-browser TextEncoder/TextDecoder UTF-8 natif, URL-safe RFC 4648 §5, détection binaire via magic bytes PNG/JPEG/GIF/WebP/PDF/SVG, Data URI, suivi de progression, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur l'encodage/décodage Base64 en 2026 : performances `TextEncoder`/`TextDecoder` vs `btoa`/`atob`, support RFC 4648 standard et URL-safe, plafonds de taille de mémoire V8 (50 Mo max fichier, 100M caractères texte), gestion des erreurs d'encodage invalide (`InvalidCharacterError`, `URIError`), et protocole 100% in-browser (`docs/research/base64-research.md`).
2. Moteur client `base64-engine.ts` (< 150 LOC) conforme à `ToolEngineContract<Base64EngineInput, Base64ExecuteOptions, Base64ResultData>` avec support de progression (10%, 40%, 85%, 100%) et `AbortSignal`.
3. Module logique `base64-logic.ts` (< 300 LOC) enrichi avec constante de plafond (50 Mo), validation de fichiers (`validateBase64File`), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-base64-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/base64.tsx` (< 100 LOC), suppression de `use-base64-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, file-helpers, state, UI workbench).

### Task 69.1 : Recherche d'État de l'Art Base64 (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/base64-research.md`).**
- [x] **Step 2: Documenter les spécifications RFC 4648, les plafonds mémoire V8 (50 Mo fichier), la détection de formats binaires et la politique 100% in-browser.**

### Task 69.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`base64.test.ts`, `base64-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `base64-logic.ts` (< 300 LOC) avec validation de fichiers et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `base64-engine.ts` (< 150 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 69.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-base64-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/base64.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-base64-workflow.ts` et son test obsolète `use-base64-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`base64-workbench.test.ts`, `use-base64-state.test.ts`).**

### Task 69.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #67.**

---

## Phase 70: Tool #68 — `url-encoder` (Sprint 11)

### Contexte & Problématique
`url-encoder.tsx` (34 LOC) s'appuie sur le hook custom `use-url-encoder-workflow.ts` (224 LOC) qui effectue les conversions de manière synchrone dans un `useMemo` inline sans passer par le contrat universel `ToolEngineContract<UrlEngineInput, UrlExecuteOptions, UrlResultData>`.
Il n'existe pas de moteur client universel `urlEncoderEngine` implémentant `ToolEngineContract` avec suivi de progression fine (`onProgress`), cycle d'annulation `AbortSignal`, validation préalable des données (plafonds stricts de 50 Mo pour les fichiers texte/url et 50M caractères pour les entrées batch), et assainissement strict des erreurs d'encodage bilingues (`cleanErrorMessage` gérant `URIError: URI malformed`, `DOMException: AbortError`, et masquant les chemins système).
Le hook obsolète `use-url-encoder-workflow.ts` doit être remplacé par un hook d'état léger `use-url-encoder-state.ts` (< 250 LOC) pilotant le moteur client `url-encoder-engine.ts` (< 200 LOC), avec préservation intégrale de la vitrine Awwwards (`UrlWorkbench`, `UrlCommandBar`, `UrlInputPane`, `UrlOutputPane`, `UrlQueryInspector`).

**Objectif du Deep-Dive :**
Moteur URL Encoder/Decoder universel et haute fidélité (In-browser `encodeURIComponent`, `encodeURI`, `application/x-www-form-urlencoded`, parsing AST des paramètres de requête `URLSearchParams`, suppression chirurgicale de paramètres, conversion batch multilignes, suivi de progression, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur l'encodage/décodage d'URL en 2026 : spécifications RFC 3986 vs RFC 1738 / WHATWG URL Standard, gestion des paires de substitution isolées (Lone Surrogates) et `URIError`, plafonds de mémoire vive (50 Mo / 50M caractères), et politique 100% in-browser (`docs/research/url-encoder-research.md`).
2. Moteur client `url-encoder-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<UrlEngineInput, UrlExecuteOptions, UrlResultData>` avec support de progression (10%, 40%, 80%, 100%) et `AbortSignal`.
3. Module logique `url-logic.ts` (< 300 LOC) enrichi avec validation (`validateUrlInput`), constantes de plafonds (50 Mo, 50M chars), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-url-encoder-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/url-encoder.tsx` (< 100 LOC), suppression de `use-url-encoder-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, export, query inspector, state, UI workbench).

### Task 70.1 : Recherche d'État de l'Art URL Encoder (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/url-encoder-research.md`).**
- [x] **Step 2: Documenter les spécifications RFC 3986 / WHATWG, les modes (component, full, form), les limites mémoires (50 Mo) et la politique 100% in-browser.**

### Task 70.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`url.test.ts`, `url-encoder-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `url-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `url-encoder-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 70.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-url-encoder-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/url-encoder.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-url-encoder-workflow.ts` et son test obsolète `use-url-encoder-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`url-workbench.test.ts`, `use-url-encoder-state.test.ts`).**

### Task 70.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #68.**

---

## Phase 71: Tool #69 — `word-counter` (Sprint 11)

### Contexte & Problématique
`word-counter.tsx` (120 LOC) s'appuie sur le hook custom `use-word-counter-workflow.ts` (190 LOC) effectuant les calculs textuels (mots, caractères, phrases, paragraphes, temps de lecture/parole, densité de mots-clés) de manière synchrone sans passer par le contrat universel `ToolEngineContract<WordCounterEngineInput, WordCounterExecuteOptions, WordCounterResultData>`.
Il n'existe pas de moteur client universel `wordCounterEngine` implémentant `ToolEngineContract` avec cycle d'annulation `AbortSignal`, suivi de progression fine (`onProgress`), segmentation multilingue avancée (Intl.Segmenter pour les langues CJK et graphèmes complexes), plafonds stricts de mémoire (50 Mo fichier texte, 50M caractères), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-word-counter-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `word-counter-engine.ts` (< 200 LOC), un hook d'état léger `use-word-counter-state.ts` (< 250 LOC) et la page `word-counter.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`WordCounterWorkbench`, `WordCounterCommandBar`, `WordCounterStatsGrid`, `WordCounterKeywordDensitySection`).

**Objectif du Deep-Dive :**
Moteur Word Counter universel et haute fidélité (In-browser `Intl.Segmenter` granulaire pour mots/phrases/graphèmes, détection de langue, densité n-grammes, temps de parole et de lecture configurables, suivi de progression, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur l'analyse de texte et comptage de mots en 2026 : support `Intl.Segmenter` standard WHATWG/ECMA-402, traitement des langues sans espaces (chinois, japonais, thaï), calculs des scores de lisibilité (Flesch-Kincaid, Gunning fog), plafonds de mémoire vive (50 Mo / 50M caractères), et politique 100% in-browser (`docs/research/word-counter-research.md`).
2. Moteur client `word-counter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<WordCounterEngineInput, WordCounterExecuteOptions, WordCounterResultData>` avec support de progression (10%, 40%, 80%, 100%) et `AbortSignal`.
3. Module logique `word-counter-logic.ts` (< 300 LOC) enrichi avec validation (`validateWordCounterInput`), constantes de plafonds (50 Mo, 50M chars), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-word-counter-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/word-counter.tsx` (< 100 LOC), suppression de `use-word-counter-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, stats, density, state, UI workbench).

### Task 71.1 : Recherche d'État de l'Art Word Counter (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/word-counter-research.md`).**
- [x] **Step 2: Documenter les spécifications `Intl.Segmenter`, métriques de lisibilité, limites mémoires (50 Mo) et la politique 100% in-browser.**

### Task 71.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`word-counter-logic.test.ts`, `word-counter-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `word-counter-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `word-counter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 71.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-word-counter-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/word-counter.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-word-counter-workflow.ts` et son test obsolète `use-word-counter-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`word-counter.test.ts`, `use-word-counter-state.test.ts`).**

### Task 71.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #69.**

---

## Phase 72: Tool #70 — `lorem-ipsum` (Sprint 11)

### Contexte & Problématique
`lorem-ipsum.tsx` s'appuie sur le hook `use-lorem-ipsum-workflow.ts` pour générer du faux texte (paragraphes, phrases, mots, listes) sans passer par le contrat universel `ToolEngineContract<LoremIpsumEngineInput, LoremIpsumExecuteOptions, LoremIpsumResultData>`.
Il n'existe pas de moteur client universel `loremIpsumEngine` implémentant `ToolEngineContract` avec cycle d'annulation `AbortSignal`, suivi de progression (`onProgress`), contrôle fin des dictionnaires (Latin classique, Cicero 45 av. J.-C., Kafkaesque, hipster/moderne, HTML tags wrapper `<p>`, `<li>`), plafonds stricts de génération (10 000 mots / 1 000 paragraphes max), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-lorem-ipsum-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `lorem-ipsum-engine.ts` (< 200 LOC), un hook d'état léger `use-lorem-ipsum-state.ts` (< 250 LOC) et la page `lorem-ipsum.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`LoremIpsumWorkbench`, `LoremIpsumControlsBar`, `LoremIpsumOutputCanvas`).

**Objectif du Deep-Dive :**
Moteur Lorem Ipsum universel et haute fidélité (In-browser dictionary generator, options paragraphes/phrases/mots/listes, wrapper HTML optionnel, "Start with Lorem ipsum...", cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur la génération de placeholder text en 2026 : corpus Latin originel de Cicéron (*De finibus bonorum et malorum*), distribution pseudo-aléatoire de Markov pour des longueurs de phrases réalistes, plafonds de calcul in-browser, et politique 100% in-browser (`docs/research/lorem-ipsum-research.md`).
2. Moteur client `lorem-ipsum-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<LoremIpsumEngineInput, LoremIpsumExecuteOptions, LoremIpsumResultData>` avec support de progression (10%, 50%, 100%) et `AbortSignal`.
3. Module logique `lorem-ipsum-logic.ts` (< 300 LOC) enrichi avec validation (`validateLoremIpsumInput`), constantes de plafonds, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-lorem-ipsum-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/lorem-ipsum.tsx` (< 100 LOC), suppression de `use-lorem-ipsum-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, generator, state, UI workbench).

### Task 72.1 : Recherche d'État de l'Art Lorem Ipsum (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/lorem-ipsum-research.md`).**
- [x] **Step 2: Documenter les spécifications des corpus, distributions markoviennes, plafonds et politique in-browser.**

### Task 72.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`lorem-ipsum.test.ts`, `lorem-ipsum-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `lorem-ipsum-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `lorem-ipsum-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 72.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-lorem-ipsum-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/lorem-ipsum.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-lorem-ipsum-workflow.ts` et son test obsolète `use-lorem-ipsum-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`lorem-ipsum.test.ts`, `use-lorem-ipsum-state.test.ts`).**

### Task 72.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #70.**

---

## Phase 73: Tool #71 — `password-generator` (Sprint 12)

### Contexte & Problématique
`password-generator.tsx` s'appuie sur le hook legacy `use-password-generator-workflow.ts` et `passwordService.ts` sans passer par le contrat universel `ToolEngineContract<PasswordGeneratorEngineInput, PasswordGeneratorExecuteOptions, PasswordGeneratorResultData>`.
Il n'existe pas de moteur client universel `passwordGeneratorEngine` implémentant `ToolEngineContract` avec sécurité cryptographique in-browser (`crypto.getRandomValues`), calcul d'entropie Shannon standardisée (NIST SP 800-63B), presets avancés (Passphrase Diceware EFF, PIN, Alphanumérique, Clé API hexadécimale/base64), audit de force (estimation de temps de craquage par force brute), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-password-generator-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `password-generator-engine.ts` (< 200 LOC), un hook d'état léger `use-password-generator-state.ts` (< 250 LOC) et la page `password-generator.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`PasswordControlsBar`, `PasswordSecurityEntropyMeter`, `PasswordHistoryDrawer`).

**Objectif du Deep-Dive :**
Moteur Password Generator universel et cryptographiquement sûr (CSPRNG `crypto.getRandomValues`, entropy calculator NIST SP 800-63B, presets Diceware / Alphanumeric / PIN / API Key, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur la génération cryptographique de mots de passe en 2026 : CSPRNG moderne (`crypto.getRandomValues`), élimination de modulo bias (rejection sampling), liste EFF Large Wordlist pour passphrases, calcul d'entropie en bits, et politique 100% in-browser (`docs/research/password-generator-research.md`).
2. Moteur client `password-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<PasswordGeneratorEngineInput, PasswordGeneratorExecuteOptions, PasswordGeneratorResultData>` avec support de progression (10%, 50%, 100%) et `AbortSignal`.
3. Module logique `password-generator-logic.ts` (< 300 LOC) enrichi avec validation (`validatePasswordGeneratorInput`), constantes de plafonds (longueur 128 max, 100 mots max pour passphrases), et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-password-generator-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/password-generator.tsx` (< 100 LOC), suppression de `use-password-generator-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, entropy, presets, state, UI workbench).

### Task 73.1 : Recherche d'État de l'Art Password Generator (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/password-generator-research.md`).**
- [x] **Step 2: Documenter les spécifications CSPRNG, rejection sampling, entropie NIST SP 800-63B et politique in-browser.**

### Task 73.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`password.test.ts`, `password-generator-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `password-generator-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `password-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 73.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-password-generator-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/password-generator.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-password-generator-workflow.ts` et son test obsolète `use-password-generator-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`password-generator-page.test.ts`, `use-password-generator-state.test.ts`).**

### Task 73.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #71.**

---

## Phase 74: Tool #72 — `unit-converter` (Sprint 12)

### Contexte & Problématique
`unit-converter.tsx` s'appuie sur le hook legacy `use-unit-converter-workflow.ts` et `unitConverterService.ts` sans passer par le contrat universel `ToolEngineContract<UnitConverterEngineInput, UnitConverterExecuteOptions, UnitConverterResultData>`.
Il n'existe pas de moteur client universel `unitConverterEngine` implémentant `ToolEngineContract` avec conversion mathématique haute précision (BigNumber / décimale exacte sans dérive en virgule flottante IEEE 754), 13 catégories physiques standardisées (longueur, masse, température, aire, volume, vitesse, temps, pression, énergie, puissance, données numériques, consommation carburant, angle), table de conversion dimensionnelle bidirectionnelle, cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-unit-converter-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur client d'exécution `unit-converter-engine.ts` (< 200 LOC), un hook d'état léger `use-unit-converter-state.ts` (< 250 LOC) et la page `unit-converter.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`UnitCategoryTabs`, `UnitConversionWorkbench`, `UnitPrecisionSelector`).

**Objectif du Deep-Dive :**
Moteur Unit Converter universel et haute fidélité (In-browser precision converter, 13 catégories, 200+ unités, formats scientifiques, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur la conversion d'unités physiques et métrologie en 2026 : standards SI (BIPM), formules affines (température Kelvin/Celsius/Fahrenheit), arithmétique de précision décimale, et politique 100% in-browser (`docs/research/unit-converter-research.md`).
2. Moteur client `unit-converter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<UnitConverterEngineInput, UnitConverterExecuteOptions, UnitConverterResultData>` avec support de progression (10%, 50%, 100%) et `AbortSignal`.
3. Module logique `unit-converter-logic.ts` (< 300 LOC) enrichi avec validation (`validateUnitConverterInput`), dictionnaires dimensionnels, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-unit-converter-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/unit-converter.tsx` (< 100 LOC), suppression de `use-unit-converter-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, precision, affine conversions, state, UI workbench).

### Task 74.1 : Recherche d'État de l'Art Unit Converter (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/unit-converter-research.md`).**
- [x] **Step 2: Documenter les spécifications métrologiques BIPM/SI, conversions affines, précision décimale et politique in-browser.**

### Task 74.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`unit-converter.test.ts`, `unit-converter-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `unit-converter-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `unit-converter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 74.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-unit-converter-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/unit-converter.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-unit-converter-workflow.ts` et son test obsolète `use-unit-converter-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`unit-converter-page.test.ts`, `use-unit-converter-state.test.ts`).**

### Task 74.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Double revue `code-reviewer` & `spec-reviewer`.**
- [x] **Step 3: Validation Awwwards et verrouillage de l'outil #72.**

---

## Phase 75: Tool #73 — `currency-converter` (Sprint 12)

### Contexte & Problématique
`currency-converter.tsx` s'appuie sur le hook legacy `use-currency-converter-workflow.ts` et le fetcher direct de taux sans passer par le contrat universel `ToolEngineContract<CurrencyConverterEngineInput, CurrencyConverterExecuteOptions, CurrencyConverterResultData>`.
Il n'existe pas de moteur client universel `currencyConverterEngine` implémentant `ToolEngineContract` avec cache résilient multi-niveaux (IndexedDB / localStorage / fallback offline statique 170+ devises), gestion des devises cryptos et fiat (ISO 4217), cycle d'annulation `AbortSignal`, rafraîchissement en arrière-plan, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-currency-converter-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur d'exécution `currency-converter-engine.ts` (< 200 LOC), un hook d'état réactif `use-currency-converter-state.ts` (< 250 LOC) et la page `currency-converter.tsx` (< 100 LOC) avec préservation intégrale de la vitrine Awwwards (`CurrencyTelemetryBar`, `CurrencySourceInput`, `CurrencyTargetOutput`, `CurrencySwapDivider`).

**Objectif du Deep-Dive :**
Moteur Currency Converter universel et résilient (Live rates + Offline fallback, 170+ devises ISO 4217, cache multi-niveaux, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur les API de taux de change et cache résilient hors-ligne en 2026 (`docs/research/currency-converter-research.md`).
2. Moteur client `currency-converter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<CurrencyConverterEngineInput, CurrencyConverterExecuteOptions, CurrencyConverterResultData>` avec support de progression (10%, 50%, 100%) et `AbortSignal`.
3. Module logique `currency-converter-logic.ts` (< 300 LOC) enrichi avec validation (`validateCurrencyConverterInput`), calculs croisés, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
4. Hook d'interaction léger `use-currency-converter-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/currency-converter.tsx` (< 100 LOC), suppression de `use-currency-converter-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, cache fallback, state, UI).

### Task 75.1 : Recherche d'État de l'Art Currency Converter (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/currency-converter-research.md`).**
- [x] **Step 2: Documenter l'architecture de cache multi-niveaux, devises ISO 4217, fallback hors-ligne et résilience réseau.**

### Task 75.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`currency-converter-engine.test.ts`).**
- [x] **Step 2: Mettre à jour `currency-converter-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `currency-converter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 75.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-currency-converter-state.ts` (< 250 LOC) et refondre `apps/everydaytools/src/pages/currency-converter.tsx` (< 100 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-currency-converter-workflow.ts` et son test obsolète `use-currency-converter-workflow.test.ts`.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`currency-converter-page.test.ts`, `use-currency-converter-state.test.ts`).**

### Task 75.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #73.**

---

## Phase 76: Tool #74 — `uuid-generator` (Sprint 12)

### Contexte & Problématique
`uuid-generator.tsx` s'appuie sur le hook legacy `use-uuid-generator-workflow.ts` et n'implémente pas le contrat universel `ToolEngineContract<UuidGeneratorEngineInput, UuidGeneratorExecuteOptions, UuidGeneratorResultData>`.
Il n'existe pas de moteur client universel `uuidGeneratorEngine` implémentant `ToolEngineContract` avec support complet des standards modernes RFC 9562 (UUID v4 CSPRNG `crypto.getRandomValues`, UUID v7 ordonné par timestamp Unix milliseconde, UUID v1 basé sur timestamp horloge), génération par lots (1 à 10 000 identifiants sans gel du thread principal), options de mise en forme (casse majuscule/minuscule, suppression des tirets, accolades `{...}`, préfixe URN `urn:uuid:`), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-uuid-generator-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur d'exécution `uuid-generator-engine.ts` (< 200 LOC), un hook d'état réactif `use-uuid-generator-state.ts` (< 250 LOC) et la page `uuid-generator.tsx` (< 150 LOC) avec préservation intégrale de la vitrine Awwwards.

**Objectif du Deep-Dive :**
Moteur UUID Generator universel et conforme RFC 9562 (UUID v4, v7, v1, CSPRNG in-browser, génération par lot haute performance, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur la spécification RFC 9562, UUID v7 timestamp-ordered, entropie cryptographique et génération par lot non bloquante (`docs/research/uuid-generator-research.md`).
2. Moteur client `uuid-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<UuidGeneratorEngineInput, UuidGeneratorExecuteOptions, UuidGeneratorResultData>` avec support de progression et `AbortSignal`.
3. Module logique `uuid-generator-logic.ts` (< 300 LOC) enrichi avec validation, parsing, formatage et assainissement strict des erreurs (`cleanErrorMessage`).
4. Hook d'interaction léger `use-uuid-generator-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/uuid-generator.tsx` (< 150 LOC), suppression de `use-uuid-generator-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, formatting, state, UI).

### Task 76.1 : Recherche d'État de l'Art UUID Generator (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/uuid-generator-research.md`).**
- [x] **Step 2: Documenter les spécifications RFC 9562 (v4, v7, v1), CSPRNG in-browser et benchmarking par lot.**

### Task 76.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`uuid-generator-engine.test.ts`).**
- [x] **Step 2: Mettre à jour ou créer `uuid-generator-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `uuid-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 76.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-uuid-generator-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/uuid-generator.tsx` (< 150 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-uuid-generator-workflow.ts` et ses tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`use-uuid-generator-state.test.ts`).**

### Task 76.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #74.**

---

## Phase 77: Tool #75 — `hash-generator` (Sprint 12)

### Contexte & Problématique
`hash-generator.tsx` s'appuie sur le hook legacy `use-hash-generator-workflow.ts` sans passer par le contrat universel `ToolEngineContract<HashGeneratorEngineInput, HashGeneratorExecuteOptions, HashGeneratorResultData>`.
Il n'existe pas de moteur client universel `hashGeneratorEngine` implémentant `ToolEngineContract` avec calcul cryptographique Web Crypto natif in-browser (`crypto.subtle.digest` pour SHA-256, SHA-512, SHA-384, SHA-1), implémentation pure JS sans dépendance externe pour MD5, support du hachage de texte brut et de fichiers binaires volumineux par streaming/chunks, mode HMAC (Hash-based Message Authentication Code), comparateur d'intégrité (checksum matching), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-hash-generator-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur d'exécution `hash-generator-engine.ts` (< 200 LOC), un hook d'état réactif `use-hash-generator-state.ts` (< 250 LOC) et la page `hash-generator.tsx` (< 150 LOC) avec préservation intégrale de la vitrine Awwwards (`HashGeneratorHeader`, `HashGeneratorSourceArea`, `HashIntegrityCommandBar`, `HashResultsMatrix`).

**Objectif du Deep-Dive :**
Moteur Hash Generator universel et haute performance (Web Crypto API SHA-256/384/512/1 + Pure JS MD5, texte et streaming de fichier, HMAC, comparateur d'intégrité, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur le hachage cryptographique in-browser : Web Crypto API vs Pure JS fallback, algorithmes supportés (SHA-2, SHA-1, MD5), complexité et streaming pour gros fichiers (`docs/research/hash-generator-research.md`).
2. Moteur client `hash-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<HashGeneratorEngineInput, HashGeneratorExecuteOptions, HashGeneratorResultData>` avec support de progression et `AbortSignal`.
3. Module logique `hash-generator-logic.ts` (< 300 LOC) enrichi avec validation, matrice de hachage, comparateur et assainissement strict des erreurs (`cleanErrorMessage`).
4. Hook d'interaction léger `use-hash-generator-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/hash-generator.tsx` (< 150 LOC), suppression de `use-hash-generator-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, MD5/SHA algorithms, HMAC, state, UI).

### Task 77.1 : Recherche d'État de l'Art Hash Generator (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/hash-generator-research.md`).**
- [x] **Step 2: Documenter les spécifications Web Crypto API, chunks streaming, HMAC et matrice d'intégrité.**

### Task 77.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`hash-generator-engine.test.ts`).**
- [x] **Step 2: Mettre à jour ou créer `hash-generator-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `hash-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 77.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-hash-generator-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/hash-generator.tsx` (< 150 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-hash-generator-workflow.ts` et ses tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`use-hash-generator-state.test.ts`).**

### Task 77.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #75.**

---

## Phase 78: Tool #76 — `jwt-decoder` (Sprint 13)

### Contexte & Problématique
`jwt-decoder.tsx` s'appuie sur le hook legacy `use-jwt-decoder-workflow.ts` sans passer par le contrat universel `ToolEngineContract<JwtDecoderEngineInput, JwtDecoderExecuteOptions, JwtDecoderResultData>`.
Il n'existe pas de moteur client universel `jwtDecoderEngine` implémentant `ToolEngineContract` avec décodage RFC 7519 Base64URL in-browser (gestion propre des caractères UTF-8 multilignes et emojis), validation de structure (en-tête JOSE, corps des revendications claims, signature), vérification cryptographique de signatures HMAC (HS256, HS384, HS512 via SubtleCrypto avec support clé texte et Base64), audit de sécurité temporel (revendications `exp`, `nbf`, `iat` avec statut d'expiration en temps réel), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-jwt-decoder-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur d'exécution `jwt-decoder-engine.ts` (< 200 LOC), un hook d'état réactif `use-jwt-decoder-state.ts` (< 250 LOC) et la page `jwt-decoder.tsx` (< 150 LOC) avec préservation intégrale de la vitrine Awwwards (`JwtCommandBar`, `JwtWorkbench`).

**Objectif du Deep-Dive :**
Moteur JWT Decoder universel, sécurisé et conforme RFC 7519 (Base64URL decoding UTF-8, vérification de signature SubtleCrypto HS256/384/512, validation d'expiration exp/nbf, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur le décodage et la validation locale de JWT : spécification RFC 7519, parsing Base64URL sans padding, vérification de signature HMAC in-browser (`docs/research/jwt-decoder-research.md`).
2. Moteur client `jwt-decoder-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<JwtDecoderEngineInput, JwtDecoderExecuteOptions, JwtDecoderResultData>` avec support de progression et `AbortSignal`.
3. Module logique `jwt-decoder-logic.ts` (< 300 LOC) enrichi avec parsing, validation de structure, vérification cryptographique et assainissement strict des erreurs (`cleanErrorMessage`).
4. Hook d'interaction léger `use-jwt-decoder-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/jwt-decoder.tsx` (< 150 LOC), suppression de `use-jwt-decoder-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, logic, signature verification, expiration checks, state, UI).

### Task 78.1 : Recherche d'État de l'Art JWT Decoder (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/jwt-decoder-research.md`).**
- [x] **Step 2: Documenter les spécifications RFC 7519, Base64URL, vérification de signature et claims standards.**

### Task 78.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`jwt-decoder-engine.test.ts`).**
- [x] **Step 2: Mettre à jour ou créer `jwt-decoder-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `jwt-decoder-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 78.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-jwt-decoder-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/jwt-decoder.tsx` (< 150 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-jwt-decoder-workflow.ts` et ses tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`use-jwt-decoder-state.test.ts`).**

### Task 78.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #76.**

---

## Phase 79: Tool #77 — `barcode-generator` (Sprint 13)

### Contexte & Problématique
`barcode-generator.tsx` s'appuie sur le hook legacy ou une logique locale sans passer par le contrat universel `ToolEngineContract<BarcodeGeneratorEngineInput, BarcodeGeneratorExecuteOptions, BarcodeGeneratorResultData>`.
Il n'existe pas de moteur client universel `barcodeGeneratorEngine` implémentant `ToolEngineContract` avec génération vectorielle SVG et matricielle Canvas/PNG pour les symbologies standardisées (CODE128, EAN-13, EAN-8, UPC-A, UPC-E, CODE39, ITF-14, MSI, Pharmacode, Codabar), calcul de clé de contrôle (checksum modulo 10/11/103), gestion fine des marges (quiet zones) et dimensions (bar width, height, text positioning), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
La page doit être branchée sur un moteur d'exécution `barcode-generator-engine.ts` (< 200 LOC), un hook d'état réactif `use-barcode-generator-state.ts` (< 250 LOC) et la page `barcode-generator.tsx` (< 150 LOC) avec préservation intégrale de la vitrine Awwwards.

**Objectif du Deep-Dive :**
Moteur Barcode Generator universel et vectoriel (symbologies CODE128/EAN/UPC/CODE39, validation de payload et checksums, export SVG/PNG haute résolution, cycle d'annulation, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur la génération et validation de codes-barres 1D (2026) : normes GS1, checksums EAN/UPC, formats vectoriels SVG vs raster PNG (`docs/research/barcode-generator-research.md`).
2. Moteur client `barcode-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<BarcodeGeneratorEngineInput, BarcodeGeneratorExecuteOptions, BarcodeGeneratorResultData>` avec support de progression et `AbortSignal`.
3. Module logique `barcode-logic.ts` (< 300 LOC) enrichi avec validation de payload par symbologie et calcul de checksum.
4. Hook d'interaction léger `use-barcode-generator-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/barcode-generator.tsx` (< 150 LOC).
5. Tests complets TDD RED-GREEN (engine, symbologies, checksum validation, state, UI).

### Task 79.1 : Recherche d'État de l'Art Barcode Generator (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/barcode-generator-research.md`).**
- [x] **Step 2: Documenter les symbologies, algorithmes de checksum et contraintes GS1.**

### Task 79.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`barcode-generator-engine.test.ts`).**
- [x] **Step 2: Mettre à jour ou créer `barcode-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `barcode-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 79.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-barcode-generator-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/barcode-generator.tsx` (< 150 LOC).**
- [x] **Step 2: Supprimer le hook obsolète le cas échéant et ses tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`use-barcode-generator-state.test.ts`).**

### Task 79.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #77.**

---

## Phase 80: Tool #78 — `regex-tester` (Sprint 13)

### Contexte & Problématique
`regex-tester.tsx` s'appuie sur le hook legacy `use-regex-tester-workflow.ts` sans passer par le contrat universel `ToolEngineContract<RegexTesterEngineInput, RegexTesterExecuteOptions, RegexTesterResultData>`.
Il n'existe pas de moteur client universel `regexTesterEngine` implémentant `ToolEngineContract` avec analyse de motifs RegExp conforme ECMAScript 2026, extraction de correspondances (match, group capture avec nom de groupe, index de début/fin), protection anti-ReDoS (timeout de sécurité ou validation de complexité de backtracking), remplacement avec tokens (`$1`, `$&`), génération de snippets de code (JavaScript, Python, Go, Rust), cycle d'annulation `AbortSignal`, et assainissement strict des erreurs bilingues (`cleanErrorMessage`).
Le hook obsolète `use-regex-tester-workflow.ts` doit être supprimé et remplacé par une séparation stricte entre le moteur d'exécution `regex-tester-engine.ts` (< 200 LOC), un hook d'état réactif `use-regex-tester-state.ts` (< 250 LOC) et la page `regex-tester.tsx` (< 150 LOC) avec préservation intégrale de la vitrine Awwwards (`RegexTopBar`, `RegexMatchesTab`, `RegexReplaceTab`, `RegexCheatsheetTab`).

**Objectif du Deep-Dive :**
Moteur Regex Tester universel, sécurisé et performant (moteur RegExp in-browser, extraction de groupes, protection anti-ReDoS, export snippets, et vitrine Awwwards sanctuarisée) :
1. Recherche d'état de l'art sur l'évaluation sécurisée d'expressions régulières in-browser (2026) : drapeaux standards (`g`, `i`, `m`, `s`, `u`, `v`, `y`), protection contre le backtracking catastrophique (ReDoS), tokens de substitution (`docs/research/regex-tester-research.md`).
2. Moteur client `regex-tester-engine.ts` (< 200 LOC) conforme à `ToolEngineContract<RegexTesterEngineInput, RegexTesterExecuteOptions, RegexTesterResultData>` avec support de progression et `AbortSignal`.
3. Module logique `regex-tester-logic.ts` (< 300 LOC) enrichi avec validation et assainissement d'erreurs (`cleanErrorMessage`).
4. Hook d'interaction léger `use-regex-tester-state.ts` (< 250 LOC) et refonte de `apps/everydaytools/src/pages/regex-tester.tsx` (< 150 LOC), suppression de `use-regex-tester-workflow.ts`.
5. Tests complets TDD RED-GREEN (engine, flags, match groups, substitution, state, UI).

### Task 80.1 : Recherche d'État de l'Art Regex Tester (2026)
- [x] **Step 1: Rédiger le document de recherche d'architecture (`docs/research/regex-tester-research.md`).**
- [x] **Step 2: Documenter les spécifications ECMAScript RegExp, drapeaux, groupes et protection ReDoS.**

### Task 80.2 : Moteur Client & Logique Métier TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED pour la logique et le moteur client (`regex-tester-engine.test.ts`).**
- [x] **Step 2: Mettre à jour ou créer `regex-tester-logic.ts` (< 300 LOC) avec validation et assainissement d'erreurs.**
- [x] **Step 3: Implémenter `regex-tester-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 4: Valider que 100% des tests logiques et moteur passent GREEN.**

### Task 80.3 : Raccordement UI & Awwwards Scènes
- [x] **Step 1: Créer le hook léger `use-regex-tester-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/regex-tester.tsx` (< 150 LOC).**
- [x] **Step 2: Supprimer le hook obsolète `use-regex-tester-workflow.ts` et ses tests obsolètes.**
- [x] **Step 3: Mettre à jour et valider les tests UI (`use-regex-tester-state.test.ts`).**

### Task 80.4 : Pipeline Mécanique, Audits & Certification
- [x] **Step 1: Pipeline de vérification mécanique (clean, check:rules, typecheck, test).**
- [x] **Step 2: Validation et certification de conformité du moteur et de la vitrine Awwwards.**
- [x] **Step 3: Verrouillage de l'outil #78.**

---

## Phase 81 : Sprint 14 — Moteur Matriciel Image Universel (28 Routes Matricielles)

### Contexte & Problématique
Les 28 routes matricielles d'images (telles que `jpg-to-png`, `png-to-jpg`, `webp-to-jpg`, `heic-to-pdf`, `avif-to-png`, etc.) appellent toutes le composant générique partagé `ImageConvertPage.tsx` et le hook `use-image-batch-convert.ts`.
Actuellement, `use-image-batch-convert.ts` effectue des conversions directes sans passer par le contrat universel `ToolEngineContract<ImageConvertEngineInput, ImageConvertExecuteOptions, ImageConvertResultData>`.
Il convient d'encapsuler la logique de conversion (arbitrage client Canvas/jSquash/PDF-lib et fallback serveur Sharp/LibreOffice/Python) dans un moteur standardisé `image-convert-engine.ts` (< 200 LOC) et de moderniser `use-image-batch-convert.ts` (< 250 LOC) afin que les 28 routes bénéficient de l'architecture universelle en une seule fois.

**Objectif :**
1. Recherche d'état de l'art sur la matrice de conversion multi-formats (Canvas, Sharp, jSquash, PDF-lib) (`docs/research/image-matrix-engine-research.md`).
2. Moteur client `image-convert-engine.ts` (< 200 LOC) implémentant `ToolEngineContract`.
3. Tests TDD unitaires RED-GREEN (`image-convert-engine.test.ts`).
4. Modernisation de `use-image-batch-convert.ts` (< 250 LOC) avec conservation à 100% du design Awwwards 4-scènes et des modales de continuum.
5. Vérification mécanique complète (`clean:codebase`, `check:rules`, `typecheck`, `test`).

### Task 81.1 : Recherche d'Architecture Image Matrix
- [x] **Step 1: Rédiger le document de recherche (`docs/research/image-matrix-engine-research.md`).**
- [x] **Step 2: Documenter les arbitrages client-side vs backend pour les 28 formats d'images.**

### Task 81.2 : Moteur Universel `image-convert-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`image-convert-engine.test.ts`).**
- [x] **Step 2: Implémenter `image-convert-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 81.3 : Câblage du Hook `use-image-batch-convert.ts` & Validation des 28 Routes
- [x] **Step 1: Câbler `imageConvertEngine` dans `use-image-batch-convert.ts` (< 250 LOC).**
- [x] **Step 2: Vérifier la compatibilité avec `ImageConvertPage.tsx` et les 28 routes matricielles.**
- [x] **Step 3: Valider les tests d'intégration des conversions d'images.**

### Task 81.4 : Pipeline Mécanique & Verrouillage du Sprint 14
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et `pnpm test image`.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller le Sprint 14.**

---

## Phase 82 : Sprint 15 — Tool 1 : `json-formatter`

### Contexte & Problématique
`json-formatter.tsx` utilise actuellement le hook legacy `use-json-formatter-workflow.ts` sans passer par un moteur universel conforme à `ToolEngineContract<JsonFormatterEngineInput, JsonFormatterExecuteOptions, JsonFormatterResultData>`.
Il convient d'extraire la logique de formatage, minification, tri récursif des clés, réparation syntaxique et export YAML dans `json-formatter-engine.ts` (< 200 LOC), de remplacer le hook par `use-json-formatter-state.ts` (< 250 LOC), tout en sanctuarisant la vitrine Awwwards (`JsonFormatterToolbar`, `JsonErrorBanner`, `JsonFormatterWorkbench`).

### Task 82.1 : Recherche d'Architecture JSON Formatter
- [x] **Step 1: Rédiger le document de recherche (`docs/research/json-formatter-research.md`).**
- [x] **Step 2: Documenter les algorithmes d'auto-réparation et de parsing d'erreur.**

### Task 82.2 : Moteur `json-formatter-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`json-formatter-engine.test.ts`).**
- [x] **Step 2: Implémenter `json-formatter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 82.3 : Hook `use-json-formatter-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook léger `use-json-formatter-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/json-formatter.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-json-formatter-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 82.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et `pnpm test json`.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `json-formatter`.**

---

## Phase 83 : Sprint 15 — Tool 2 : `json-diff`

### Contexte & Problématique
`json-diff.tsx` utilisait actuellement le hook legacy `use-json-diff-workflow.ts` sans passer par un moteur universel conforme à `ToolEngineContract<JsonDiffInput, JsonDiffExecuteOptions, JsonDiffResult>`.
Il convient d'encapsuler la logique de comparaison sémantique AST, diff de lignes alignées (split view) et patch unifié dans `json-diff-engine.ts` (< 200 LOC), de remplacer le hook par `use-json-diff-state.ts` (< 250 LOC), tout en sanctuarisant la vitrine Awwwards (`JsonDiffToolbar`, `JsonDiffErrorBanners`, `JsonDiffInputWorkbench`, `JsonDiffResultsWorkbench`).

### Task 83.1 : Recherche d'Architecture JSON Diff
- [x] **Step 1: Rédiger le document de recherche (`docs/research/json-diff-research.md`).**
- [x] **Step 2: Documenter les algorithmes de diff sémantique, split aligné et patch unifié.**

### Task 83.2 : Moteur `json-diff-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`json-diff-engine.test.ts`).**
- [x] **Step 2: Implémenter `json-diff-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 83.3 : Hook `use-json-diff-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook léger `use-json-diff-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/json-diff.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-json-diff-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 83.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et `pnpm test json-diff`.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `json-diff`.**

---

## Phase 84 : Sprint 15 — Tool 3 : `html-formatter`

### Contexte & Problématique
`html-formatter.tsx` utilisait actuellement le hook legacy `use-html-formatter-workflow.ts` sans passer par un moteur universel conforme à `ToolEngineContract<HtmlFormatterEngineInput, HtmlFormatterExecuteOptions, HtmlFormatterResultData>`.
Il convient d'encapsuler la logique de tokenization HTML, formatage avec indentation contrôlée, minification avec préservation verbatim des blocs spéciaux (`<pre>`, `<script>`, `<style>`) et détection des erreurs de balisage dans `html-formatter-engine.ts` (< 200 LOC), de remplacer le hook par `use-html-formatter-state.ts` (< 250 LOC), tout en sanctuarisant la vitrine Awwwards (`HtmlFormatterTopBar`, `HtmlFormatterWorkbench`).

### Task 84.1 : Recherche d'Architecture HTML Formatter
- [x] **Step 1: Rédiger le document de recherche (`docs/research/html-formatter-research.md`).**
- [x] **Step 2: Documenter les algorithmes de formatage, minification et détection d'erreurs.**

### Task 84.2 : Moteur `html-formatter-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`html-formatter-engine.test.ts`).**
- [x] **Step 2: Implémenter `html-formatter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 84.3 : Hook `use-html-formatter-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook léger `use-html-formatter-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/html-formatter.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-html-formatter-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 84.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et `pnpm test html-formatter`.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `html-formatter`.**

---

## Phase 85 : Sprint 15 — Tool 4 : `css-formatter`

### Contexte & Problématique
`css-formatter.tsx` utilisait actuellement le hook legacy `use-css-formatter-workflow.ts` sans passer par un moteur universel conforme à `ToolEngineContract<CssFormatterEngineInput, CssFormatterExecuteOptions, CssFormatterResultData>`.
Il convient d'encapsuler la logique de tokenization CSS, parsing AST de règles/déclarations, tri alphabétique des propriétés, minification préservant `calc()` et détection d'anomalies structurelles dans `css-formatter-engine.ts` (< 200 LOC), de remplacer le hook par `use-css-formatter-state.ts` (< 250 LOC), tout en sanctuarisant la vitrine Awwwards (`CssFormatterToolbar`, `CssFormatterWorkbench`).

### Task 85.1 : Recherche d'Architecture CSS Formatter
- [x] **Step 1: Rédiger le document de recherche (`docs/research/css-formatter-research.md`).**
- [x] **Step 2: Documenter les algorithmes de parsing AST, tri des propriétés et minification calc().**

### Task 85.2 : Moteur `css-formatter-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`css-formatter-engine.test.ts`).**
- [x] **Step 2: Implémenter `css-formatter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 85.3 : Hook `use-css-formatter-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook léger `use-css-formatter-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/css-formatter.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-css-formatter-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 85.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et `pnpm test css-formatter`.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `css-formatter`.**

---

## Phase 86 : Sprint 15 — Tool 5 : `js-formatter`

### Contexte & Problématique
`js-formatter.tsx` s'appuyait sur le hook legacy `use-js-formatter-workflow.ts` sans passer par un moteur universel conforme à `ToolEngineContract<JsFormatterEngineInput, JsFormatterExecuteOptions, JsFormatterResultData>`.
Il convient d'encapsuler la logique de tokenization lexicale JavaScript & TypeScript, l'indentation hiérarchique, la transformation des styles de guillemets, la minification avec suppression des commentaires et la détection d'anomalies de parenthèses/accolades non fermées dans `js-formatter-engine.ts` (< 200 LOC, 107 LOC réels), d'adapter le hook `use-js-formatter-state.ts` (< 250 LOC, 246 LOC réels), tout en sanctuarisant la vitrine Awwwards (`JsFormatterToolbar`, `JsFormatterWorkbench`).

### Task 86.1 : Recherche d'Architecture JS/TS Formatter
- [x] **Step 1: Rédiger le document de recherche (`docs/research/js-formatter-research.md`).**
- [x] **Step 2: Documenter les flux lexicaux, le sandbox d'exécution et les règles de minification.**

### Task 86.2 : Moteur `js-formatter-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`js-formatter-engine.test.ts`).**
- [x] **Step 2: Implémenter `js-formatter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 86.3 : Hook `use-js-formatter-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-js-formatter-state.ts` (< 250 LOC) et adapter `apps/everydaytools/src/pages/js-formatter.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-js-formatter-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 86.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `js-formatter`.**

---

## Phase 87 : Sprint 15 — Tool 6 : `diff-checker`

### Contexte & Problématique
`diff-checker.tsx` s'appuyait sur le hook legacy `use-diff-checker-workflow.ts` sans passer par un moteur universel standardisé conforme à `ToolEngineContract<DiffCheckerEngineInput, DiffCheckerExecuteOptions, DiffCheckerResultData>`.
Il convient d'encapsuler le calcul de diff LCS bi-flux, les options d'espacement/casse, la détection des modifications intra-lignes avec surlignage par tokens et la génération de patch unifié (.diff) dans `diff-checker-engine.ts` (< 200 LOC, 100 LOC réels), de remplacer le hook par `use-diff-checker-state.ts` (< 300 LOC, 272 LOC réels), tout en sanctuarisant la vitrine Awwwards (`DiffCheckerTopBar`, `DiffCheckerTelemetry`, `DiffWorkbench`).

### Task 87.1 : Recherche d'Architecture Diff Checker
- [x] **Step 1: Rédiger le document de recherche (`docs/research/diff-checker-research.md`).**
- [x] **Step 2: Documenter les algorithmes LCS, inline token highlighting et génération patch unifié.**

### Task 87.2 : Moteur `diff-checker-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`diff-checker-engine.test.ts`).**
- [x] **Step 2: Implémenter `diff-checker-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 87.3 : Hook `use-diff-checker-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-diff-checker-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/diff-checker.tsx`.**
- [x] **Step 2: Supprimer le hook obsolète `use-diff-checker-workflow.ts` et adapter les tests.**
- [x] **Step 3: Valider les tests UI & workflow.**

### Task 87.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et clôturer le Sprint 15.**

---

## Phase 88 : Sprint 16 — Tool 1 : `qr-code-generator`

### Contexte & Problématique
`qr-code-generator.tsx` utilisait un hook direct sans encapsulation dans un moteur universel `ToolEngineContract<QrCodeGeneratorEngineInput, QrCodeGeneratorExecuteOptions, QrCodeGeneratorResultData>`.
Il convient d'encapsuler la génération vectorielle SVG/Canvas, l'encodage multi-formats (URL, Texte, Wi-Fi, vCard), l'évaluation colorimétrique du contraste et le rendu stylisé (dots, eyeStyles, logo injection) dans `qr-code-generator-engine.ts` (< 200 LOC, 145 LOC réels), de moderniser le hook d'état `use-qr-code-generator-state.ts` (< 300 LOC, 278 LOC réels) avec exécution synchrone, tout en sanctuarisant la vitrine Awwwards (`QrViewport`, `QrInputForms`, `QrStylingConfig`, `QrColorPalette`, `QrIconPickerModal`).

### Task 88.1 : Recherche d'Architecture QR Code Generator
- [x] **Step 1: Rédiger le document de recherche (`docs/research/qr-code-generator-research.md`).**
- [x] **Step 2: Documenter les algorithmes d'assemblage de payload, les styles vectoriels et l'évaluation de contraste.**

### Task 88.2 : Moteur `qr-code-generator-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`qr-code-generator-engine.test.ts`).**
- [x] **Step 2: Implémenter `qr-code-generator-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 88.3 : Hook `use-qr-code-generator-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-qr-code-generator-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/qr-code-generator.tsx`.**
- [x] **Step 2: Conserver le ré-export transparent dans `use-qr-code-generator.ts` pour rétro-compatibilité totale.**
- [x] **Step 3: Valider les tests UI & hook d'état.**

### Task 88.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `qr-code-generator`.**

---

## Phase 89 : Sprint 16 — Tool 2 : `color-converter`

### Contexte & Problématique
`color-converter.tsx` s'appuyait sur le hook legacy `use-color-converter-workflow.ts` sans découplage formel avec un moteur universel `ToolEngineContract<ColorConverterEngineInput, ColorConverterExecuteOptions, ColorConverterResultData>`.
Il convient d'encapsuler la conversion bidirectionnelle de colorimétrie de précision (HEX, RGB, HSL, HSV, CMYK), l'analyse de luminance perçue, les ratios de contraste d'accessibilité WCAG avec le noir et le blanc, et la génération de spectres harmoniques (tints & shades) dans `color-converter-engine.ts` (< 200 LOC, 139 LOC réels), de moderniser le hook `use-color-converter-state.ts` (< 300 LOC, 183 LOC réels) avec exécution synchrone `executeSync`, tout en sanctuarisant la vitrine Awwwards (`ColorConverterHeader`, `ColorVisualMonolith`, `ColorPrecisionSliders`, `ColorFormatsList`).

### Task 89.1 : Recherche d'Architecture Color Converter
- [x] **Step 1: Rédiger le document de recherche (`docs/research/color-converter-research.md`).**
- [x] **Step 2: Documenter les flux colorimétriques, la normalisation des entrées et les calculs de contraste.**

### Task 89.2 : Moteur `color-converter-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`color-converter-engine.test.ts`).**
- [x] **Step 2: Implémenter `color-converter-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 89.3 : Hook `use-color-converter-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-color-converter-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/color-converter.tsx`.**
- [x] **Step 2: Conserver le ré-export transparent dans `use-color-converter-workflow.ts` pour rétro-compatibilité totale.**
- [x] **Step 3: Valider les tests UI & hook d'état.**

### Task 89.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `color-converter`.**

---

## Phase 90 : Sprint 16 — Tool 3 : `color-palette`

### Contexte & Problématique
`color-palette.tsx` s'appuyait sur le hook legacy `use-color-palette-workflow.ts` sans découplage formel avec un moteur universel `ToolEngineContract<ColorPaletteEngineInput, ColorPaletteExecuteOptions, ColorPaletteResultData>`.
Il convient d'encapsuler la génération d'harmonies chromatiques (trending, monochromatic, analogous, complementary, triadic, pastel, dark-ui), la préservation des swatches verrouillés et l'exportation de design tokens dans `color-palette-engine.ts` (< 200 LOC, 75 LOC réels), de moderniser le hook `use-color-palette-state.ts` (< 300 LOC, 278 LOC réels) avec exécution synchrone `executeSync`, tout en sanctuarisant la vitrine Awwwards (`ColorPaletteToolbar`, `ColorPaletteSwatchesGrid`, `ColorPaletteFooter`, `ColorPaletteMockupModal`).

### Task 90.1 : Recherche d'Architecture Color Palette
- [x] **Step 1: Rédiger le document de recherche (`docs/research/color-palette-research.md`).**
- [x] **Step 2: Documenter les flux harmoniques, la gestion du verrouillage de swatches et les exports de tokens.**

### Task 90.2 : Moteur `color-palette-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`color-palette-engine.test.ts`).**
- [x] **Step 2: Implémenter `color-palette-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 90.3 : Hook `use-color-palette-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-color-palette-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/color-palette.tsx`.**
- [x] **Step 2: Conserver le ré-export transparent dans `use-color-palette-workflow.ts` pour rétro-compatibilité totale.**
- [x] **Step 3: Valider les tests UI & hook d'état.**

### Task 90.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `color-palette`.**

---

## Phase 91 : Sprint 16 — Tool 4 : `csv-viewer`

### Contexte & Problématique
`csv-viewer.tsx` s'appuyait sur le hook legacy `use-csv-viewer-workflow.ts` qui gérait directement Papa.parse et XLSX sans moteur unifié `ToolEngineContract<CsvViewerEngineInput, CsvViewerExecuteOptions, CsvViewerResultData>`.
Il convient d'encapsuler l'analyse et la structuration tabulaire (détection automatique de séparateur, extraction de colonnes/lignes, gestion binaire Excel XLSX/XLS, métadonnées de volumétrie) dans `csv-viewer-engine.ts` (< 200 LOC, 181 LOC réels), d'unifier l'état dans `use-csv-viewer-state.ts` (< 300 LOC, 226 LOC réels) avec exécution synchrone `executeSync`, d'unifier les téléchargements via l'autorité SSOT `@/lib/download` (`downloadBlob`) dans `use-csv-viewer-export.ts`, tout en sanctuarisant la scène Awwwards à deux scènes (`CsvViewerDropzoneScene`, `CsvViewerWorkbench`).

### Task 91.1 : Recherche d'Architecture CSV Viewer
- [x] **Step 1: Rédiger le document de recherche (`docs/research/csv-viewer-research.md`).**
- [x] **Step 2: Documenter les flux tabulaires, la détection de délimiteurs et le parsing binaire Excel.**

### Task 91.2 : Moteur `csv-viewer-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`csv-viewer-engine.test.ts`).**
- [x] **Step 2: Implémenter `csv-viewer-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 91.3 : Hook `use-csv-viewer-state.ts`, SSOT Export & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-csv-viewer-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/csv-viewer.tsx`.**
- [x] **Step 2: Aligner `use-csv-viewer-export.ts` sur `@/lib/download` (`downloadBlob`) et conserver l'alias `useCsvViewerWorkflow`.**
- [x] **Step 3: Valider les tests UI, data logic, export & hook d'état.**

### Task 91.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `csv-viewer`.**

---

## Phase 92 : Sprint 16 — Tool 5 : `csv-editor`

### Contexte & Problématique
`csv-editor.tsx` s'appuyait sur le hook legacy `use-csv-editor-workflow.ts` qui gérait les interactions, l'historique et des créations manuelles de liens d'ancrage pour le téléchargement sans moteur unifié `ToolEngineContract<CsvEditorEngineInput, CsvEditorExecuteOptions, CsvEditorResultData>`.
Il convient d'encapsuler la création de feuilles vierges, le chargement d'échantillons, l'analyse bidirectionnelle (CSV/TSV/Excel) et l'exportation de blobs dans `csv-editor-engine.ts` (< 200 LOC, 178 LOC réels), d'unifier l'état dans `use-csv-editor-state.ts` (< 300 LOC, 288 LOC réels) avec exécution synchrone `executeSync`, d'unifier les téléchargements via l'autorité SSOT `@/lib/download` (`downloadBlob`), tout en sanctuarisant la scène Awwwards à double état (`CsvEditorTopBar`, `CsvEditorTable`, `CsvEditorUndoToast`, `ConversionDropzone`).

### Task 92.1 : Recherche d'Architecture CSV Editor
- [x] **Step 1: Rédiger le document de recherche (`docs/research/csv-editor-research.md`).**
- [x] **Step 2: Documenter les flux tabulaires, la création vierge/échantillon et les exports CSV/Excel.**

### Task 92.2 : Moteur `csv-editor-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`csv-editor-engine.test.ts`).**
- [x] **Step 2: Implémenter `csv-editor-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 92.3 : Hook `use-csv-editor-state.ts`, SSOT Export & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-csv-editor-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/csv-editor.tsx`.**
- [x] **Step 2: Aligner les exports sur `@/lib/download` (`downloadBlob`) et conserver l'alias `useCsvEditorWorkflow`.**
- [x] **Step 3: Valider les tests UI, topbar, export & hook d'état.**

### Task 92.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `csv-editor`.**

---

## Phase 93 : Sprint 16 — Tool 6 : `markdown-preview`

### Contexte & Problématique
`markdown-preview.tsx` s'appuyait sur le hook legacy `use-markdown-preview-workflow.ts` qui gérait directement le parsing marked/hljs, le calcul des métriques et des téléchargements manuels par injection de balises d'ancrage sans moteur unifié `ToolEngineContract<MarkdownPreviewEngineInput, MarkdownPreviewExecuteOptions, MarkdownPreviewResultData>`.
Il convient d'encapsuler le parsing GFM, la coloration syntaxique, les blocs d'alerte, la génération HTML autonome et le calcul des métriques statistiques dans `markdown-preview-engine.ts` (< 200 LOC, 140 LOC réels), d'unifier l'état dans `use-markdown-preview-state.ts` (< 300 LOC, 283 LOC réels) avec exécution synchrone `executeSync`, d'unifier les téléchargements (.md et .html) via l'autorité SSOT `@/lib/download` (`downloadBlob`), tout en sanctuarisant la scène Awwwards à double volet studio (`MarkdownToolbarLayout`, `MarkdownFormattingBar`, `MarkdownWorkbench`).

### Task 93.1 : Recherche d'Architecture Markdown Preview
- [x] **Step 1: Rédiger le document de recherche (`docs/research/markdown-preview-research.md`).**
- [x] **Step 2: Documenter les flux de rendu GFM, le calcul des métriques et les exports HTML/MD.**

### Task 93.2 : Moteur `markdown-preview-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`markdown-preview-engine.test.ts`).**
- [x] **Step 2: Implémenter `markdown-preview-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 93.3 : Hook `use-markdown-preview-state.ts`, SSOT Export & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-markdown-preview-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/markdown-preview.tsx`.**
- [x] **Step 2: Aligner les exports sur `@/lib/download` (`downloadBlob`) et conserver l'alias `useMarkdownPreviewWorkflow`.**
- [x] **Step 3: Valider les tests UI, toolbar, parser & hook d'état.**

### Task 93.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `markdown-preview`.**

---

## Phase 94 : Sprint 16 — Tool 7 : `speed-test`

### Contexte & Problématique
`speed-test.tsx` s'appuyait sur le hook legacy `use-speed-test-workflow.ts` qui gérait directement l'exécution réseau et l'évaluation sans moteur unifié `ToolEngineContract<SpeedTestEngineInput, SpeedTestExecuteOptions, SpeedTestResultData>`.
Il convient d'encapsuler le banc d'essai réseau (ping, gigue, bande passante descendante, débit montant multi-paliers), l'évaluation de qualité réseau et la génération de rapports de diagnostic dans `speed-test-engine.ts` (< 200 LOC, 169 LOC réels), d'unifier l'état dans `use-speed-test-state.ts` (< 300 LOC, 184 LOC réels) avec exécution synchrone `executeSync`, d'assurer la gestion d'annulation avec pré-vérification du signal d'interruption (`AbortSignal`), tout en sanctuarisant la scène Awwwards à cockpit d'instruments (`SpeedTestInstrumentPanel`, `SpeedTestDiagnosticCockpit`, `SpeedTestDial`, `SpeedTestWaveform`).

### Task 94.1 : Recherche d'Architecture Speed Test
- [x] **Step 1: Rédiger le document de recherche (`docs/research/speed-test-research.md`).**
- [x] **Step 2: Documenter les flux de mesure multi-paliers, l'évaluation de qualité et la génération de rapport.**

### Task 94.2 : Moteur `speed-test-engine.ts` TDD
- [x] **Step 1: Écrire les tests unitaires TDD RED (`speed-test-engine.test.ts`).**
- [x] **Step 2: Implémenter `speed-test-engine.ts` (< 200 LOC) conforme à `ToolEngineContract`.**
- [x] **Step 3: Valider que 100% des tests du moteur passent GREEN.**

### Task 94.3 : Hook `use-speed-test-state.ts` & Raccordement Page
- [x] **Step 1: Créer le hook unifié `use-speed-test-state.ts` (< 300 LOC) et adapter `apps/everydaytools/src/pages/speed-test.tsx`.**
- [x] **Step 2: Conserver l'alias `useSpeedTestWorkflow` pour rétro-compatibilité totale.**
- [x] **Step 3: Valider les tests UI, dial logic, network runner & hook d'état.**

### Task 94.4 : Pipeline Mécanique & Verrouillage
- [x] **Step 1: Exécuter `clean:codebase`, `check:rules`, `typecheck` et 100% des tests unitaires.**
- [x] **Step 2: Mettre à jour `AGENTS.md` et verrouiller `speed-test`.**
















