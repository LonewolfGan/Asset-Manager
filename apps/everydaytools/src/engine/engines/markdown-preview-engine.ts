import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  createMarkdownRenderer,
  renderSafeHtml,
  highlightHtml,
  generateStandaloneHtml,
  MARKDOWN_SAMPLES,
} from '@/lib/markdown-preview-parser';

export interface MarkdownMetrics {
  chars: number;
  words: number;
  lines: number;
  headings: number;
  readMinutes: number;
}

export interface MarkdownPreviewEngineInput {
  markdown?: string;
  filename?: string;
  sampleKey?: string;
  exportType?: 'md' | 'html';
}

export interface MarkdownPreviewExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
  exportType?: 'md' | 'html';
}

export interface MarkdownPreviewResultData {
  markdown: string;
  safeHtml: string;
  highlightedHtmlSource: string;
  standaloneHtml: string;
  metrics: MarkdownMetrics;
  blob?: Blob;
}

export class MarkdownPreviewEngine
  implements
    ToolEngineContract<
      MarkdownPreviewEngineInput,
      MarkdownPreviewExecuteOptions,
      MarkdownPreviewResultData
    >
{
  readonly id = 'markdown-preview';
  readonly name = 'Universal Markdown Live Rendering & Processing Engine';
  readonly description =
    'Browser-native high-performance Markdown processing engine with GitHub Flavored Markdown (GFM), syntax highlighting, callout alert blocks, sanitized HTML generation, and statistical metrics';

  calculateMetrics(markdown: string): MarkdownMetrics {
    const text = markdown.trim();
    const chars = markdown.length;
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const lines = markdown ? markdown.split('\n').length : 0;
    const headings = (markdown.match(/^#{1,6}\s+/gm) || []).length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    return { chars, words, lines, headings, readMinutes };
  }

  exportBlob(
    markdown: string,
    format: 'md' | 'html' = 'md',
    isFr: boolean = false
  ): Blob {
    if (format === 'html') {
      const renderer = createMarkdownRenderer(isFr);
      const safeHtml = renderSafeHtml(markdown, renderer);
      const completeDoc = generateStandaloneHtml(safeHtml, isFr);
      return new Blob([completeDoc], { type: 'text/html;charset=utf-8' });
    }
    return new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  }

  executeSync(
    input: MarkdownPreviewEngineInput = {},
    options: MarkdownPreviewExecuteOptions = {}
  ): MarkdownPreviewResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const isFr = Boolean(options.isFr);
    let md = input.markdown ?? '';

    if (input.sampleKey && input.sampleKey in MARKDOWN_SAMPLES) {
      md = MARKDOWN_SAMPLES[input.sampleKey as keyof typeof MARKDOWN_SAMPLES];
    }

    const renderer = createMarkdownRenderer(isFr);
    const safeHtml = renderSafeHtml(md, renderer);
    const highlightedHtmlSource = highlightHtml(safeHtml);
    const standaloneHtml = generateStandaloneHtml(safeHtml, isFr);
    const metrics = this.calculateMetrics(md);

    return {
      markdown: md,
      safeHtml,
      highlightedHtmlSource,
      standaloneHtml,
      metrics,
    };
  }

  async execute(
    input: MarkdownPreviewEngineInput = {},
    options: MarkdownPreviewExecuteOptions = {}
  ): Promise<ToolResult<MarkdownPreviewResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 60, stage: 'compiling' });

    const isFr = Boolean(options.isFr);
    const exportType = input.exportType ?? options.exportType ?? 'md';
    const blob = this.exportBlob(data.markdown, exportType, isFr);

    options.onProgress?.({ percent: 100, stage: 'complete' });

    const filename =
      input.filename ?? (exportType === 'html' ? 'document.html' : 'document.md');
    const mimeType =
      exportType === 'html'
        ? 'text/html;charset=utf-8'
        : 'text/markdown;charset=utf-8';

    return {
      data: { ...data, blob },
      filename,
      mimeType,
      resultSize: blob.size,
    };
  }
}

export const markdownPreviewEngine = new MarkdownPreviewEngine();
