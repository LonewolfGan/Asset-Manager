import { describe, it, expect, beforeEach } from 'vitest';
import { createHtmlToMarkdownEngine } from '@/engine/engines/html-to-markdown-engine';

describe('HTML to Markdown Client Engine (TDD)', () => {
  let engine: ReturnType<typeof createHtmlToMarkdownEngine>;

  beforeEach(() => {
    engine = createHtmlToMarkdownEngine();
  });

  it('converts basic HTML document into Markdown with correct metadata', async () => {
    const htmlContent = '<h1>Welcome</h1><p>This is a <strong>test</strong> document.</p>';
    const file = new File([htmlContent], 'page.html', { type: 'text/html' });

    const result = await engine.execute(file);

    expect(result.filename).toBe('page.md');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.metadata.stats).toBeDefined();

    const mdText = result.metadata.textOutput as string;
    expect(mdText).toContain('# Welcome');
    expect(mdText).toContain('**test**');
  });

  it('converts HTML tables into GitHub Flavored Markdown (GFM)', async () => {
    const htmlContent = `
      <table>
        <tr><th>Header A</th><th>Header B</th></tr>
        <tr><td>Val 1</td><td>Val 2</td></tr>
      </table>
    `;
    const file = new File([htmlContent], 'table.html', { type: 'text/html' });

    const result = await engine.execute(file, { gfmTables: true });
    const mdText = result.metadata.textOutput as string;

    expect(mdText).toContain('| Header A | Header B |');
    expect(mdText).toContain('| --- | --- |');
    expect(mdText).toContain('| Val 1 | Val 2 |');
  });

  it('converts strikethrough tags into ~~content~~', async () => {
    const htmlContent = '<p><del>Old price</del> <strong>New price</strong></p>';
    const file = new File([htmlContent], 'price.html', { type: 'text/html' });

    const result = await engine.execute(file);
    const mdText = result.metadata.textOutput as string;

    expect(mdText).toContain('~~Old price~~');
  });

  it('preserves code blocks with language annotations', async () => {
    const htmlContent = '<pre><code class="language-js">console.log("hello");</code></pre>';
    const file = new File([htmlContent], 'code.html', { type: 'text/html' });

    const result = await engine.execute(file, { codeBlockStyle: 'fenced' });
    const mdText = result.metadata.textOutput as string;

    expect(mdText).toContain('```js');
    expect(mdText).toContain('console.log("hello");');
  });

  it('supports custom headingStyle and bulletListMarker', async () => {
    const htmlContent = '<h1>Section</h1><ul><li>First</li><li>Second</li></ul>';
    const file = new File([htmlContent], 'list.html', { type: 'text/html' });

    const result = await engine.execute(file, {
      headingStyle: 'setext',
      bulletListMarker: '*',
    });
    const mdText = result.metadata.textOutput as string;

    expect(mdText).toContain('Section\n=======');
    expect(mdText).toMatch(/\*\s+First/);
  });

  it('reports progress stages from reading to done', async () => {
    const progressUpdates: any[] = [];
    const htmlContent = '<p>Simple paragraph</p>';
    const file = new File([htmlContent], 'test.html', { type: 'text/html' });

    await engine.execute(file, {
      onProgress: (p) => progressUpdates.push(p),
    });

    expect(progressUpdates.length).toBeGreaterThanOrEqual(3);
    expect(progressUpdates[0].stage).toBe('reading');
    expect(progressUpdates[progressUpdates.length - 1].stage).toBe('done');
    expect(progressUpdates[progressUpdates.length - 1].percent).toBe(100);
  });

  it('respects AbortSignal and aborts cleanly', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['<p>Aborted</p>'], 'test.html', { type: 'text/html' });

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow(
      'Operation aborted'
    );
  });
});
