# Research & Technical Specification: Modern In-Browser Lorem Ipsum Generator (2026)

## 1. Executive Summary & Historical Context

"Lorem Ipsum" has served as the printing and typesetting industry's standard placeholder text since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.
The standard classical passage originates from sections 1.10.32 and 1.10.33 of Marcus Tullius Cicero's *De finibus bonorum et malorum* ("On the Ends of Good and Evil"), written in 45 BC.

In modern web application engineering (2026), placeholder generation requires more than naive static string repetition:
1. **Diverse Semantic Typographies**: Modern designers, copywriters, and front-end engineers need tailored lexicons (Classic Latin Cicero, Modern Cloud/Tech, Culinary gastronomy, Corporate/Business).
2. **Structural Formatting Outputs**: Seamless export to Plain Text, Semantic HTML (`<p>`, `<span>`, `<ul><li>`), GitHub Flavored Markdown (`- list`, `\n\n`), and structured JSON.
3. **Responsive Natural Distribution**: Varied sentence lengths (normal distribution between 6 and 18 words) avoiding robotic cadence.
4. **100% In-Browser & Ephemeral Execution**: Zero server roundtrips, zero latency, offline capability, and cryptographic privacy.
5. **Universal Tool Engine Decoupling**: Conforming to `ToolEngineContract` with cooperative `AbortSignal` checking and granular progress callbacks (`onProgress`).

---

## 2. Text Generation Architecture & Statistical Modeling

### 2.1 Lexical Corpora (Flavors)
- **Classic Latin**: Standard scrambled Cicero vocabulary (62 core words + canonical opening sentence *"Lorem ipsum dolor sit amet, consectetur adipiscing elit..."*).
- **Tech & Cloud**: 34 contemporary cloud architecture terms (*kubernetes, microservices, zero-trust, neural-network, observability, latency*).
- **Culinary**: 31 refined gastronomic and terroir terms (*croissant, veloute, patisserie, sommelier, effervescent, croustillant*).
- **Business**: 27 high-level executive and product terms (*synergie, alignement, indicateurs, scalabilite, disruptif, roadmap*).

### 2.2 Natural Sentence Construction
To mimic realistic human writing rhythms, sentence lengths are randomized using a Gaussian-like distribution around a target mean ($M = 10 \text{ words}$, variance $\pm 3$), ensuring that paragraphs do not feel monotonous or visually artificial.

### 2.3 Structural Units & Bounds
To ensure responsive in-browser performance and prevent browser tab freezes, strict generation ceilings are enforced:
- **Paragraphs**: Min 1, Max 50 (default: 3)
- **Sentences**: Min 1, Max 100 (default: 5)
- **Words**: Min 1, Max 5,000 (default: 50)
- **Lists**: Min 1, Max 50 (default: 5)

---

## 3. Tool Engine Decoupling & Contract Compliance

Following EverydayTools architectural hard-gates, generation is wrapped in a dedicated `LoremIpsumEngine`:
- **Input Type**:
  ```typescript
  export interface LoremIpsumEngineInput {
    flavor?: LoremFlavor;
    unit?: LoremUnit;
    count?: number;
    startWithClassic?: boolean;
    format?: LoremFormat;
  }
  ```
- **Options Type**:
  ```typescript
  export interface LoremIpsumExecuteOptions extends ToolExecuteOptions {
    isFr?: boolean;
  }
  ```
- **Output Type**:
  ```typescript
  export interface LoremIpsumResultData {
    blocks: string[];
    fullText: string;
    stats: {
      words: number;
      chars: number;
      lines: number;
    };
    unit: LoremUnit;
    flavor: LoremFlavor;
    format: LoremFormat;
  }
  ```
- **Lifecycle & Cooperative Abort**:
  Checks `options.signal?.aborted` before, during, and after block generation, throwing a standard `DOMException('Operation was aborted', 'AbortError')`.
- **Progress Reporting**:
  Dispatches `10%` (init/validation), `50%` (block generation), `90%` (formatting/stats), `100%` (completion) with bilingual messages.

---

## 4. Security & Sanitization

1. **Path & Host Leaks**: All error outputs pass through `cleanErrorMessage(err, isFr)` to strip local filesystem paths (`/home/`, `/tmp/`) and server markers.
2. **Boundary Validation**: `validateLoremIpsumInput` validates that counts are positive integers within the allowed boundaries, preventing `Infinity` or negative values from causing runaway loops.
3. **XSS Protection**: HTML formatting uses strict static tags (`<p>`, `<span>`, `<ul>`, `<li>`) wrapping sanitized string tokens without dangerous attributes.

---

## 5. Architectural Module Division (Anti-Monolith & SRP)

1. `apps/everydaytools/src/lib/lorem-ipsum-logic.ts` (< 300 LOC): Pure core functions (`generateLoremBlocks`, `generateLoremText`, `calculateLoremStats`, `validateLoremIpsumInput`, `cleanErrorMessage`, `clampLoremCount`).
2. `apps/everydaytools/src/engine/engines/lorem-ipsum-engine.ts` (< 200 LOC): Conforms to `ToolEngineContract`.
3. `apps/everydaytools/src/hooks/use-lorem-ipsum-state.ts` (< 250 LOC): State management, clipboard, download, keyboard shortcut (`Space` to regenerate), preset application.
4. `apps/everydaytools/src/pages/lorem-ipsum.tsx` (< 100 LOC): Clean layout binding UI components (`LoremCommandBar`, `LoremReadingCanvas`, `LoremTelemetryFooter`).
