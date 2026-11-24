import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  sortObjectKeysRecursively,
  parseJsonError,
  type JsonErrorInfo,
} from '@/lib/json-repair-logic';
import {
  computeSemanticDeltas,
  computeAlignedLineDiff,
  computeUnifiedDiff,
  type SemanticDelta,
  type AlignedLine,
  type UnifiedLine,
} from '@/lib/json-diff-aligned-logic';

export interface JsonDiffInput {
  left: string;
  right: string;
  isFr?: boolean;
}

export interface JsonDiffExecuteOptions extends ToolExecuteOptions {
  normalizeKeys?: boolean;
  filterOnlyDiffs?: boolean;
  isFr?: boolean;
}

export interface JsonDiffMetrics {
  added: number;
  removed: number;
  modified: number;
  total: number;
  isIdentical: boolean;
}

export interface JsonDiffParsedSide {
  ok: boolean;
  data: any;
  empty: boolean;
  error: JsonErrorInfo | null;
}

export interface JsonDiffResult {
  parseLeft: JsonDiffParsedSide;
  parseRight: JsonDiffParsedSide;
  deltas: SemanticDelta[];
  metrics: JsonDiffMetrics;
  alignedLines: AlignedLine[];
  unifiedLines: UnifiedLine[];
}

export class JsonDiffEngine
  implements ToolEngineContract<JsonDiffInput, JsonDiffExecuteOptions, JsonDiffResult>
{
  readonly id = 'json-diff-engine';
  readonly name = 'JSON Diff Engine';

  private parseSide(raw: string, isFr: boolean, sideName: string): JsonDiffParsedSide {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { ok: true, data: null, empty: true, error: null };
    }
    try {
      const data = JSON.parse(trimmed);
      return { ok: true, data, empty: false, error: null };
    } catch (e) {
      const msg = isFr ? `JSON ${sideName} invalide` : `Invalid ${sideName} JSON`;
      const err = e instanceof Error ? e : new Error(msg);
      return {
        ok: false,
        data: null,
        empty: false,
        error: parseJsonError(err, trimmed, isFr),
      };
    }
  }

  executeSync(
    input: JsonDiffInput,
    options: JsonDiffExecuteOptions = {}
  ): JsonDiffResult {
    const isFr = input.isFr ?? options.isFr ?? false;
    const normalizeKeys = options.normalizeKeys ?? true;
    const filterOnlyDiffs = options.filterOnlyDiffs ?? false;

    const parseLeft = this.parseSide(input.left, isFr, isFr ? 'original' : 'original');
    const parseRight = this.parseSide(input.right, isFr, isFr ? 'modifié' : 'modified');

    if (!parseLeft.ok || !parseRight.ok || parseLeft.data === null || parseRight.data === null) {
      return {
        parseLeft,
        parseRight,
        deltas: [],
        metrics: {
          added: 0,
          removed: 0,
          modified: 0,
          total: 0,
          isIdentical: false,
        },
        alignedLines: [],
        unifiedLines: [],
      };
    }

    const dataA = normalizeKeys ? sortObjectKeysRecursively(parseLeft.data) : parseLeft.data;
    const dataB = normalizeKeys ? sortObjectKeysRecursively(parseRight.data) : parseRight.data;

    const deltas = computeSemanticDeltas(dataA, dataB);

    let added = 0;
    let removed = 0;
    let modified = 0;
    for (const d of deltas) {
      if (d.type === 'add') added++;
      else if (d.type === 'remove') removed++;
      else if (d.type === 'modify') modified++;
    }

    const isIdentical =
      !parseLeft.empty &&
      !parseRight.empty &&
      deltas.length === 0;

    const metrics: JsonDiffMetrics = {
      added,
      removed,
      modified,
      total: deltas.length,
      isIdentical,
    };

    const formattedLeft = JSON.stringify(dataA, null, 2).split('\n');
    const formattedRight = JSON.stringify(dataB, null, 2).split('\n');

    let alignedLines = computeAlignedLineDiff(formattedLeft, formattedRight);
    if (filterOnlyDiffs) {
      alignedLines = alignedLines.filter(
        (l) => l.typeLeft !== 'same' || l.typeRight !== 'same'
      );
    }

    let unifiedLines = computeUnifiedDiff(formattedLeft, formattedRight);
    if (filterOnlyDiffs) {
      unifiedLines = unifiedLines.filter((l) => l.type !== 'same');
    }

    return {
      parseLeft,
      parseRight,
      deltas,
      metrics,
      alignedLines,
      unifiedLines,
    };
  }

  async execute(
    input: JsonDiffInput,
    options: JsonDiffExecuteOptions = {}
  ): Promise<ToolResult<JsonDiffResult>> {
    const data = this.executeSync(input, options);
    return {
      data,
      filename: 'json-diff.json',
    };
  }
}

export const jsonDiffEngine = new JsonDiffEngine();
