# Research: Tool #78 — Regex Tester Engine & State Hook

## Executive Summary
The Regex Tester evaluates ECMAScript regular expressions in real-time, providing match extraction, capture group breakdown (numbered and named), interactive syntax highlighting, substitution preview, and quick cheatsheet references.

## Technical Architecture
1. **ECMAScript RegExp Engine**:
   - Supports standard flags: `g` (global), `i` (ignore case), `m` (multiline), `s` (dotAll), `u` (unicode).
   - Named and numbered capture groups extraction with index and length offsets.
   - Zero-length match advance protection (`re.lastIndex++`) to prevent infinite evaluation loops.
   - Match execution cap (`MAX_MATCHES = 3000`) guarding against catastrophic backtracking / thread lock.
2. **Text Chunk Segmentation**:
   - Slices target text into matched and non-matched chunks for high-performance visual highlighting in the UI without heavy DOM manipulations.
3. **Engine Contract Conformance**:
   - `RegexTesterEngine` implements `ToolEngineContract<RegexTesterEngineInput, RegexTesterExecuteOptions, RegexTesterResultData>`.
   - Synchronous/asynchronous execution with progress tracking, AbortSignal support, and error normalization.
4. **Unified State Hook (`useRegexTesterState`)**:
   - Replaces `useRegexTesterWorkflow` with streamlined state management (< 250 LOC), debounced history tracking, preset loading, file import/export, and responsive dual-pane layout controls.
