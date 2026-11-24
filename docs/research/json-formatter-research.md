# Research: JSON Formatter & Transformer Engine

## Executive Summary
The JSON Formatter validates, indents, minifies, sorts keys alphabetically, performs AST auto-repair for common malformed syntax (unquoted keys, trailing commas, Python literals), and converts to YAML.

## Architecture & Logic
1. **Engine Contract**:
   - Implements `ToolEngineContract<JsonFormatterEngineInput, JsonFormatterExecuteOptions, JsonFormatterResultData>`.
   - Supports modes: `format`, `minify`, `sort`, `repair`, `yaml`.
   - Indent control: 2 spaces, 4 spaces, or tab indentation.
2. **Auto-Repair Engine**:
   - Strips comments (C-style line & block comments) while protecting string literals.
   - Converts Python literals (`True`, `False`, `None`) into ECMAScript JSON tokens (`true`, `false`, `null`).
   - Quotes unquoted property names.
   - Cleans trailing commas before closing braces/brackets.
3. **Error Pinpointing**:
   - Parses regex error locations (`at line X, column Y` or `at position Z`) to yield snippets with context lines.
4. **Unified State Hook (`useJsonFormatterState`)**:
   - Handles reactive undo/redo history, syntax highlighted output, tree/table view states, drag-and-drop, and continuum modal transitions.
