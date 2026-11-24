# Word Counter Architecture & State-of-the-Art Research (2026)

## 1. Executive Summary
Text metrics analysis in modern web engineering requires high throughput, support for non-Latin writing systems (such as CJK and Thai, which lack whitespace delimiters), accurate grapheme cluster analysis (Unicode surrogate pairs and emoji sequences), and resilience against memory-exhaustion attacks when analyzing large documents.

The EverydayTools Word Counter operates under a **100% client-side privacy guarantee**, ensuring that sensitive documents, articles, and legal texts never leave the user's browser.

---

## 2. Text Segmentation Standards: ECMA-402 `Intl.Segmenter` vs Regex
Historically, word counting relied on naive regular expressions like `text.trim().split(/\s+/)`. While fast for western European languages, this approach fails dramatically on:
1. **CJK Scripts (Chinese, Japanese, Korean)**: Sentences like `"这是一段测试文本"` contain 0 spaces but 8 words. Regex returns 1 word.
2. **Emoji & Grapheme Clusters**: Emoji modifiers and zero-width joiners (`👨‍👩‍👧‍👦`) must be treated as single characters/graphemes rather than 7 UTF-16 code units.
3. **Punctuation & Contractions**: Words like `l'arbre`, `state-of-the-art`, `don't` require locale-sensitive boundary detection.

### ECMA-402 `Intl.Segmenter`
Modern browsers provide native support for `Intl.Segmenter`:
```typescript
const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
const segments = Array.from(segmenter.segment(text));
const wordCount = segments.filter(s => s.isWordLike).length;
```
For universal browser safety, our architecture implements `Intl.Segmenter` with an optimized fallback to regex for environments without full ECMA-402 coverage.

---

## 3. Readability & Metric Calculation Formulas
1. **Reading Time**:
   - Standard adult silent reading speed: ~200–250 words per minute (WPM).
   - Target benchmark: **220 WPM** ($T_{sec} = \lceil \frac{words}{220} \times 60 \rceil$).
2. **Speaking Time**:
   - Standard conversational/presentation speech: ~130–150 WPM.
   - Target benchmark: **130 WPM** ($T_{sec} = \lceil \frac{words}{130} \times 60 \rceil$).
3. **Lexical Density (Stop Words Filtering)**:
   - Filters high-frequency functional stop words in English and French (articles, prepositions, auxiliary verbs) to extract the top 6 meaningful keywords and compute their relative frequency.

---

## 4. Memory Boundaries & Safety Ceilings
To protect the V8 engine and browser UI thread from freezing or crashing due to string reallocation and multi-pass iterations:
- **Maximum File Upload Size**: `MAX_WORD_COUNTER_FILE_BYTES = 50 * 1024 * 1024` (50MB).
- **Maximum Text Character Count**: `MAX_WORD_COUNTER_TEXT_CHARS = 50 * 1024 * 1024` (50M characters).
- **Empty File Validation**: Immediate rejection of 0-byte files with localized feedback.
- **Error Sanitization**: `cleanErrorMessage` guarantees zero leakage of host filesystem paths (`/home/`, `/tmp/`, `api-server`, stack traces).

---

## 5. Universal Client Engine Contract
The client engine implements `ToolEngineContract<WordCounterEngineInput, WordCounterExecuteOptions, WordCounterResultData>`:
- **Progress Milestones**:
  - `10%`: Initialization of text analyzer.
  - `40%`: Reading input (file or text string).
  - `80%`: Computing text metrics, reading/speaking times, and keyword density.
  - `100%`: Final statistics packaged into typed `ToolResult`.
- **Cancellation**: Systematic verification of `AbortSignal.aborted` at every processing boundary.
