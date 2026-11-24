import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  evaluateRegex,
  computeHighlightedChunks,
  type RegexEvaluation,
  type TextChunk,
} from '@/lib/regex-tester-logic';

export interface RegexTesterEngineInput {
  pattern?: string;
  flags?: string;
  testString?: string;
  replaceWith?: string;
}

export interface RegexTesterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface RegexTesterResultData {
  evaluation: RegexEvaluation;
  highlightedChunks: TextChunk[];
  executionTimeMs: number;
}

export function cleanErrorMessage(error: unknown, isFr: boolean = false): string {
  if (!error) return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
}

export function validateRegexTesterInput(
  input: RegexTesterEngineInput,
  isFr: boolean = false
): { isValid: boolean; error?: string } {
  if (!input) {
    return { isValid: false, error: isFr ? 'Entrée invalide' : 'Invalid input' };
  }
  const pattern = input.pattern ?? '';
  const flags = input.flags ?? 'g';
  if (!pattern) return { isValid: true };

  try {
    new RegExp(pattern, flags);
    return { isValid: true };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : isFr ? 'Motif regex invalide' : 'Invalid regex pattern',
    };
  }
}

export class RegexTesterEngine
  implements
    ToolEngineContract<
      RegexTesterEngineInput,
      RegexTesterExecuteOptions,
      RegexTesterResultData
    >
{
  readonly id = 'regex-tester';
  readonly name = 'Regex Tester & RegExp Real-time Evaluation Engine';
  readonly description =
    'ECMAScript compliant real-time regular expression evaluation engine with capture groups and highlighting';

  async execute(
    input: RegexTesterEngineInput = {},
    options: RegexTesterExecuteOptions = {}
  ): Promise<ToolResult<RegexTesterResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      options.onProgress?.({ percent: 10, stage: 'init' });

      const pattern = input.pattern ?? '';
      const flags = input.flags ?? 'g';
      const testString = input.testString ?? '';
      const replaceWith = input.replaceWith ?? '';

      const validation = validateRegexTesterInput(input, isFr);
      options.onProgress?.({ percent: 40, stage: 'validating' });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      const startTime = performance.now();
      const evaluation = evaluateRegex(pattern, flags, testString, replaceWith);
      const highlightedChunks = computeHighlightedChunks(testString, evaluation.matches);
      const endTime = performance.now();

      options.onProgress?.({ percent: 100, stage: 'complete' });

      const executionTimeMs = Math.round((endTime - startTime) * 100) / 100;

      return {
        data: {
          evaluation,
          highlightedChunks,
          executionTimeMs,
        },
        filename: 'regex-matches.txt',
        mimeType: 'text/plain',
        resultSize: new Blob([evaluation.replacedText]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const regexTesterEngine = new RegexTesterEngine();
