import { describe, it, expect } from 'vitest';
import {
  MarkdownPreviewEngine,
  markdownPreviewEngine,
} from '@/engine/engines/markdown-preview-engine';

describe('MarkdownPreviewEngine (TDD RED/GREEN Phase)', () => {
  it('exposes contract properties correctly', () => {
    expect(markdownPreviewEngine.id).toBe('markdown-preview');
    expect(markdownPreviewEngine.name).toBeTruthy();
    expect(markdownPreviewEngine.description).toBeTruthy();
  });

  it('handles empty markdown in executeSync gracefully', () => {
    const res = markdownPreviewEngine.executeSync({ markdown: '' });
    expect(res.markdown).toBe('');
    expect(res.safeHtml).toBe('');
    expect(res.highlightedHtmlSource).toBe('');
    expect(res.standaloneHtml).toContain('<!DOCTYPE html>');
    expect(res.metrics).toEqual({
      chars: 0,
      words: 0,
      lines: 0,
      headings: 0,
      readMinutes: 1,
    });
  });

  it('compiles markdown headings, tables, callouts, and code blocks in executeSync', () => {
    const md = `# Title
Here is a paragraph with [link](https://example.com).

| Col A | Col B |
|-------|-------|
| 1     | 2     |

> [!NOTE]
> This is a callout note.

\`\`\`javascript
const x = 42;
\`\`\`
`;
    const res = markdownPreviewEngine.executeSync({ markdown: md }, { isFr: true });

    expect(res.safeHtml).toContain('<h1');
    expect(res.safeHtml).toContain('<table');
    expect(res.safeHtml).toContain('Note');
    expect(res.safeHtml).toContain('javascript');
    expect(res.highlightedHtmlSource).toBeTruthy();
    expect(res.standaloneHtml).toContain('<!DOCTYPE html>');
    expect(res.standaloneHtml).toContain('<h1');

    expect(res.metrics.chars).toBe(md.length);
    expect(res.metrics.headings).toBe(1);
    expect(res.metrics.lines).toBeGreaterThan(5);
    expect(res.metrics.words).toBeGreaterThan(10);
    expect(res.metrics.readMinutes).toBe(1);
  });

  it('loads sample templates via sampleKey in executeSync', () => {
    const res = markdownPreviewEngine.executeSync({ sampleKey: 'welcomeDoc' });
    expect(res.markdown.length).toBeGreaterThan(50);
    expect(res.safeHtml).toBeTruthy();
    expect(res.metrics.headings).toBeGreaterThan(0);
  });

  it('aborts when signal is aborted', () => {
    const controller = new AbortController();
    controller.abort();

    expect(() =>
      markdownPreviewEngine.executeSync(
        { markdown: '# Hello' },
        { signal: controller.signal }
      )
    ).toThrow('aborted');
  });

  it('asynchronously executes and returns a ToolResult with Markdown blob', async () => {
    const result = await markdownPreviewEngine.execute({
      markdown: '# Project README\nContent goes here.',
      exportType: 'md',
    });

    expect(result.data.markdown).toContain('Project README');
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('text/markdown;charset=utf-8');
    expect(result.filename).toBe('document.md');
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('asynchronously executes and returns a ToolResult with Standalone HTML blob', async () => {
    const result = await markdownPreviewEngine.execute(
      {
        markdown: '# Guide\nStep 1: Do something.',
        exportType: 'html',
      },
      { isFr: true }
    );

    expect(result.data.safeHtml).toContain('<h1');
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('text/html;charset=utf-8');
    expect(result.filename).toBe('document.html');
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('exports Markdown and HTML blobs correctly using exportBlob helper', async () => {
    const md = '# Quick Test';
    const mdBlob = markdownPreviewEngine.exportBlob(md, 'md');
    expect(mdBlob.type).toContain('text/markdown');
    expect(await mdBlob.text()).toBe(md);

    const htmlBlob = markdownPreviewEngine.exportBlob(md, 'html', true);
    expect(htmlBlob.type).toContain('text/html');
    expect(await htmlBlob.text()).toContain('<!DOCTYPE html>');
  });
});
