import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  computeTextDiff,
  generateUnifiedPatch,
  type DiffOptions,
  type DiffLine,
  type DiffStats,
} from '@/lib/diff-checker-logic';

export interface DiffCheckerEngineInput {
  textA?: string;
  textB?: string;
  options?: DiffOptions;
}

export interface DiffCheckerExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface DiffCheckerResultData {
  lines: DiffLine[];
  stats: DiffStats;
  unifiedPatchText: string;
}

export class DiffCheckerEngine
  implements
    ToolEngineContract<
      DiffCheckerEngineInput,
      DiffCheckerExecuteOptions,
      DiffCheckerResultData
    >
{
  readonly id = 'diff-checker';
  readonly name = 'Text Diff & Unified Patch Engine';
  readonly description =
    'Dual-stream LCS text diff engine with intra-line token diffing and unified patch generation';

  executeSync(
    input: DiffCheckerEngineInput = {},
    options: DiffCheckerExecuteOptions = {}
  ): DiffCheckerResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const textA = input.textA ?? '';
    const textB = input.textB ?? '';
    const diffOptions = input.options ?? {};

    if (!textA && !textB) {
      return {
        lines: [],
        stats: {
          additions: 0,
          deletions: 0,
          modifications: 0,
          unchanged: 0,
          totalLinesA: 0,
          totalLinesB: 0,
          similarityPct: 100,
        },
        unifiedPatchText: '',
      };
    }

    const diffResult = computeTextDiff(textA, textB, diffOptions);
    const unifiedPatchText = generateUnifiedPatch(textA, textB, diffResult.lines);

    return {
      lines: diffResult.lines,
      stats: diffResult.stats,
      unifiedPatchText,
    };
  }

  async execute(
    input: DiffCheckerEngineInput = {},
    options: DiffCheckerExecuteOptions = {}
  ): Promise<ToolResult<DiffCheckerResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const textA = input.textA ?? '';
    const textB = input.textB ?? '';

    return {
      data,
      filename: 'changes.patch',
      mimeType: 'text/x-diff',
      originalSize: new Blob([textA + textB]).size,
      resultSize: new Blob([data.unifiedPatchText]).size,
    };
  }
}

export const diffCheckerEngine = new DiffCheckerEngine();
