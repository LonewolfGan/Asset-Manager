import * as yaml from 'js-yaml';
import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  autoRepairJsonString,
  sortObjectKeysRecursively,
  parseJsonError,
  type IndentSize,
  type JsonErrorInfo,
} from '@/lib/json-repair-logic';

export type JsonFormatterMode = 'format' | 'minify' | 'sort' | 'repair' | 'yaml';

export interface JsonFormatterEngineInput {
  text?: string;
  mode?: JsonFormatterMode;
  indentSize?: IndentSize;
}

export interface JsonFormatterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface JsonFormatterResultData {
  output: string;
  isValid: boolean;
  error?: JsonErrorInfo | null;
  stats: {
    rawBytes: number;
    outBytes: number;
    compressionRatio: number;
  };
}

export function cleanErrorMessage(error: unknown, isFr: boolean = false): string {
  if (!error) return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
}

export function validateJsonFormatterInput(
  input: JsonFormatterEngineInput,
  isFr: boolean = false
): { isValid: boolean; error?: string } {
  if (!input) {
    return { isValid: false, error: isFr ? 'Entrée invalide' : 'Invalid input' };
  }
  return { isValid: true };
}

export class JsonFormatterEngine
  implements
    ToolEngineContract<
      JsonFormatterEngineInput,
      JsonFormatterExecuteOptions,
      JsonFormatterResultData
    >
{
  readonly id = 'json-formatter';
  readonly name = 'JSON Formatter, Validator & AST Repair Engine';
  readonly description =
    'High-performance in-browser JSON formatter, minifier, key sorter, syntax repair and YAML converter';

  async execute(
    input: JsonFormatterEngineInput = {},
    options: JsonFormatterExecuteOptions = {}
  ): Promise<ToolResult<JsonFormatterResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const validation = validateJsonFormatterInput(input, isFr);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      options.onProgress?.({ percent: 10, stage: 'init' });

      let text = (input.text ?? '').trim();
      const mode = input.mode ?? 'format';
      const indentSize = input.indentSize ?? 2;
      const space = indentSize === 'tab' ? '\t' : indentSize;

      if (!text) {
        return {
          data: {
            output: '',
            isValid: true,
            error: null,
            stats: { rawBytes: 0, outBytes: 0, compressionRatio: 0 },
          },
          filename: 'data.json',
          mimeType: 'application/json',
          resultSize: 0,
        };
      }

      options.onProgress?.({ percent: 40, stage: 'processing' });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      if (mode === 'repair') {
        const { repaired } = autoRepairJsonString(text);
        text = repaired;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        const errInfo = parseJsonError(
          err instanceof Error ? err : new Error('JSON error'),
          text,
          isFr
        );
        return {
          data: {
            output: '',
            isValid: false,
            error: errInfo,
            stats: {
              rawBytes: new Blob([text]).size,
              outBytes: 0,
              compressionRatio: 0,
            },
          },
          filename: 'error.json',
          mimeType: 'application/json',
        };
      }

      options.onProgress?.({ percent: 70, stage: 'formatting' });

      let output = '';
      let mimeType = 'application/json';
      let filename = 'data.json';

      switch (mode) {
        case 'yaml':
          output = yaml.dump(parsed, { indent: 2, lineWidth: -1 });
          mimeType = 'text/yaml';
          filename = 'data.yaml';
          break;
        case 'minify':
          output = JSON.stringify(parsed);
          break;
        case 'sort': {
          const sorted = sortObjectKeysRecursively(parsed);
          output = JSON.stringify(sorted, null, space);
          break;
        }
        case 'format':
        case 'repair':
        default:
          output = JSON.stringify(parsed, null, space);
          break;
      }

      options.onProgress?.({ percent: 100, stage: 'complete' });

      const rawBytes = new Blob([text]).size;
      const outBytes = new Blob([output]).size;
      const compressionRatio =
        rawBytes > 0 && outBytes > 0 ? Math.round(((rawBytes - outBytes) / rawBytes) * 100) : 0;

      return {
        data: {
          output,
          isValid: true,
          error: null,
          stats: { rawBytes, outBytes, compressionRatio },
        },
        filename,
        mimeType,
        resultSize: outBytes,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const jsonFormatterEngine = new JsonFormatterEngine();
