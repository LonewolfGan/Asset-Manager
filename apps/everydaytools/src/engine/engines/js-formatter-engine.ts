import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  beautifyJs,
  minifyJs,
  computeJsMetrics,
  detectJsIssues,
  type Mode,
  type Language,
  type IndentSize,
  type QuotesStyle,
  type JsMetrics,
  type JsIssue,
} from '@/lib/js-formatter-logic';

export interface JsFormatterEngineInput {
  code?: string;
  mode?: Mode;
  language?: Language;
  indent?: IndentSize;
  semicolons?: boolean;
  quotes?: QuotesStyle;
  stripComments?: boolean;
}

export interface JsFormatterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface JsFormatterResultData {
  output: string;
  metrics: JsMetrics;
  issues: JsIssue[];
}

export class JsFormatterEngine
  implements
    ToolEngineContract<
      JsFormatterEngineInput,
      JsFormatterExecuteOptions,
      JsFormatterResultData
    >
{
  readonly id = 'js-formatter';
  readonly name = 'JavaScript & TypeScript Beautifier Engine';
  readonly description =
    'Fast lexical tokenizer and beautifier engine for JavaScript and TypeScript';

  executeSync(
    input: JsFormatterEngineInput = {},
    options: JsFormatterExecuteOptions = {}
  ): JsFormatterResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const raw = input.code ?? '';
    const mode = input.mode ?? 'format';
    const indent = input.indent ?? 2;
    const semicolons = input.semicolons ?? true;
    const quotes = input.quotes ?? 'preserve';
    const stripComments = Boolean(input.stripComments);

    let output = '';
    if (raw.trim()) {
      output =
        mode === 'format'
          ? beautifyJs(raw, indent, stripComments, semicolons, quotes)
          : minifyJs(raw, stripComments);
    }

    const metrics = computeJsMetrics(raw, output);
    const issues = detectJsIssues(raw);

    return {
      output,
      metrics,
      issues,
    };
  }

  async execute(
    input: JsFormatterEngineInput = {},
    options: JsFormatterExecuteOptions = {}
  ): Promise<ToolResult<JsFormatterResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const isTs = input.language === 'typescript';
    const baseExt = isTs ? 'ts' : 'js';
    const ext = input.mode === 'minify' ? `min.${baseExt}` : baseExt;

    return {
      data,
      filename: `script.${ext}`,
      mimeType: isTs ? 'application/x-typescript' : 'application/javascript',
      originalSize: data.metrics.inputBytes,
      resultSize: data.metrics.outputBytes,
    };
  }
}

export const jsFormatterEngine = new JsFormatterEngine();
