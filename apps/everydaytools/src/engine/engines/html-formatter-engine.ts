import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  formatHtml,
  minifyHtml,
  calculateHtmlMetrics,
  detectHtmlIssues,
  type Mode,
  type IndentSize,
  type HtmlMetrics,
  type HtmlIssue,
} from '@/lib/html-formatter-logic';

export interface HtmlFormatterEngineInput {
  html?: string;
  mode?: Mode;
  indent?: IndentSize;
  stripComments?: boolean;
}

export interface HtmlFormatterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface HtmlFormatterResultData {
  output: string;
  metrics: HtmlMetrics;
  issues: HtmlIssue[];
}

export class HtmlFormatterEngine
  implements
    ToolEngineContract<
      HtmlFormatterEngineInput,
      HtmlFormatterExecuteOptions,
      HtmlFormatterResultData
    >
{
  readonly id = 'html-formatter';
  readonly name = 'HTML Formatter & Minifier Engine';
  readonly description =
    'Standards-compliant HTML formatting and minification engine preserving verbatim blocks';

  executeSync(
    input: HtmlFormatterEngineInput = {},
    options: HtmlFormatterExecuteOptions = {}
  ): HtmlFormatterResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const raw = input.html ?? '';
    const mode = input.mode ?? 'format';
    const indent = input.indent ?? 2;
    const stripComments = Boolean(input.stripComments);

    let output = '';
    if (raw.trim()) {
      output =
        mode === 'format'
          ? formatHtml(raw, indent, stripComments)
          : minifyHtml(raw, stripComments);
    }

    const metrics = calculateHtmlMetrics(raw, output);
    const issues = detectHtmlIssues(raw);

    return {
      output,
      metrics,
      issues,
    };
  }

  async execute(
    input: HtmlFormatterEngineInput = {},
    options: HtmlFormatterExecuteOptions = {}
  ): Promise<ToolResult<HtmlFormatterResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const ext = input.mode === 'minify' ? 'min.html' : 'html';
    return {
      data,
      filename: `formatted.${ext}`,
      mimeType: 'text/html;charset=utf-8',
      originalSize: data.metrics.inputBytes,
      resultSize: data.metrics.outputBytes,
    };
  }
}

export const htmlFormatterEngine = new HtmlFormatterEngine();
