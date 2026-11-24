import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  formatCssAdvanced,
  minifyCssAdvanced,
  calculateCssMetrics,
  detectCssIssues,
  type Mode,
  type IndentSize,
  type CssMetrics,
  type CssIssue,
} from '@/lib/css-formatter-logic';

export interface CssFormatterEngineInput {
  css?: string;
  mode?: Mode;
  indent?: IndentSize;
  stripComments?: boolean;
  sortProperties?: boolean;
}

export interface CssFormatterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface CssFormatterResultData {
  output: string;
  metrics: CssMetrics;
  issues: CssIssue[];
}

export class CssFormatterEngine
  implements
    ToolEngineContract<
      CssFormatterEngineInput,
      CssFormatterExecuteOptions,
      CssFormatterResultData
    >
{
  readonly id = 'css-formatter';
  readonly name = 'CSS Formatter & Minifier Engine';
  readonly description =
    'CSS formatting and minification engine with property sorting and syntax integrity checks';

  executeSync(
    input: CssFormatterEngineInput = {},
    options: CssFormatterExecuteOptions = {}
  ): CssFormatterResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const raw = input.css ?? '';
    const mode = input.mode ?? 'format';
    const indent = input.indent ?? 2;
    const stripComments = Boolean(input.stripComments);
    const sortProps = Boolean(input.sortProperties);

    let output = '';
    if (raw.trim()) {
      output =
        mode === 'format'
          ? formatCssAdvanced(raw, indent, stripComments, sortProps)
          : minifyCssAdvanced(raw, stripComments);
    }

    const metrics = calculateCssMetrics(raw, output);
    const issues = detectCssIssues(raw);

    return {
      output,
      metrics,
      issues,
    };
  }

  async execute(
    input: CssFormatterEngineInput = {},
    options: CssFormatterExecuteOptions = {}
  ): Promise<ToolResult<CssFormatterResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const ext = input.mode === 'minify' ? 'min.css' : 'css';
    return {
      data,
      filename: `style.${ext}`,
      mimeType: 'text/css;charset=utf-8',
      originalSize: data.metrics.inputBytes,
      resultSize: data.metrics.outputBytes,
    };
  }
}

export const cssFormatterEngine = new CssFormatterEngine();
