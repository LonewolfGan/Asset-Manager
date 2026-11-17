import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMarkdownFilename,
  computeMarkdownStats,
  convertHtmlToMarkdown,
  handleHtmlToMarkdown,
} from './html-to-markdown-handler.js';

describe('HTML to Markdown High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildMarkdownFilename sanitizes name and replaces extension with .md', () => {
    assert.equal(buildMarkdownFilename('article.html'), 'article.md');
    assert.equal(buildMarkdownFilename('page.htm'), 'page.md');
    assert.equal(buildMarkdownFilename('doc.xhtml'), 'doc.md');
    assert.equal(buildMarkdownFilename(''), 'document.md');
    assert.equal(buildMarkdownFilename(undefined), 'document.md');
    assert.equal(buildMarkdownFilename('../secret.html'), 'secret.md');
  });

  it('computeMarkdownStats accurately computes words, headings and tables', () => {
    const md = '# Main Title\n\nSome text with three words.\n\n| Col1 | Col2 |\n| --- | --- |\n| A | B |\n';
    const stats = computeMarkdownStats(md);

    assert.equal(stats.headings, 1);
    assert.equal(stats.tables, 1);
    assert.ok(stats.words >= 6);
    assert.ok(stats.lines >= 5);
  });

  it('rejects empty or whitespace-only HTML with a descriptive error', () => {
    assert.throws(
      () => convertHtmlToMarkdown(''),
      /Le contenu HTML est vide|HTML content is empty/
    );
    assert.throws(
      () => convertHtmlToMarkdown('   \n  \t  '),
      /Le contenu HTML est vide|HTML content is empty/
    );
  });

  it('converts basic HTML elements into valid ATX markdown', () => {
    const html = '<h1>Title</h1><p>Paragraph with <strong>bold</strong> and <em>italic</em>.</p>';
    const md = convertHtmlToMarkdown(html);

    assert.ok(md.includes('# Title'));
    assert.ok(md.includes('**bold**'));
    assert.ok(md.includes('_italic_') || md.includes('*italic*'));
  });

  it('converts HTML tables into GitHub Flavored Markdown (GFM) tables', () => {
    const html = `
      <table>
        <thead>
          <tr><th>Item</th><th>Price</th></tr>
        </thead>
        <tbody>
          <tr><td>Apple</td><td>$1.00</td></tr>
          <tr><td>Banana</td><td>$0.50</td></tr>
        </tbody>
      </table>
    `;
    const md = convertHtmlToMarkdown(html, { gfmTables: true });

    assert.ok(md.includes('| Item | Price |'));
    assert.ok(md.includes('| --- | --- |'));
    assert.ok(md.includes('| Apple | $1.00 |'));
    assert.ok(md.includes('| Banana | $0.50 |'));
  });

  it('converts strikethrough tags (del, s, strike) into ~~strikethrough~~', () => {
    const html = '<p>This is <del>deleted</del>, <s>obsolete</s> and <strike>removed</strike>.</p>';
    const md = convertHtmlToMarkdown(html);

    assert.ok(md.includes('~~deleted~~'));
    assert.ok(md.includes('~~obsolete~~'));
    assert.ok(md.includes('~~removed~~'));
  });

  it('preserves code blocks with language class', () => {
    const html = '<pre><code class="language-python">def add(a, b):\n    return a + b</code></pre>';
    const md = convertHtmlToMarkdown(html, { codeBlockStyle: 'fenced' });

    assert.ok(md.includes('```python'));
    assert.ok(md.includes('def add(a, b):'));
  });

  it('strips unwanted script and style elements', () => {
    const html = `
      <style>body { color: red; }</style>
      <script>alert("evil");</script>
      <h2>Safe Content</h2>
    `;
    const md = convertHtmlToMarkdown(html);

    assert.ok(!md.includes('color: red'));
    assert.ok(!md.includes('alert'));
    assert.ok(md.includes('## Safe Content'));
  });

  it('supports custom headingStyle and bulletListMarker', () => {
    const html = '<h1>Setext Title</h1><ul><li>One</li><li>Two</li></ul>';
    const md = convertHtmlToMarkdown(html, {
      headingStyle: 'setext',
      bulletListMarker: '*',
    });

    assert.ok(md.includes('Setext Title\n===='));
    assert.ok(md.includes('*   One') || md.includes('* One'));
    assert.ok(md.includes('*   Two') || md.includes('* Two'));
  });

  it('handleHtmlToMarkdown returns 400 when both file and htmlText are missing', async () => {
    const req = { body: {}, headers: {} } as any;
    let statusCode = 200;
    let responseData: any = null;
    const res = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: (data: any) => {
        responseData = data;
        return res;
      },
    } as any;

    await handleHtmlToMarkdown(req, res);
    assert.equal(statusCode, 400);
    assert.ok(responseData.error);
  });

  it('handleHtmlToMarkdown returns 415 when uploaded file is not HTML', async () => {
    const req = {
      file: {
        originalname: 'test.exe',
        mimetype: 'application/octet-stream',
        buffer: Buffer.from('binary data'),
      },
      body: {},
      headers: {},
    } as any;
    let statusCode = 200;
    let responseData: any = null;
    const res = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: (data: any) => {
        responseData = data;
        return res;
      },
    } as any;

    await handleHtmlToMarkdown(req, res);
    assert.equal(statusCode, 415);
  });

  it('handleHtmlToMarkdown converts uploaded HTML file and sets headers', async () => {
    const htmlContent = '<h1>Upload Test</h1><p>Working fine.</p>';
    const req = {
      file: {
        originalname: 'my-notes.html',
        mimetype: 'text/html',
        buffer: Buffer.from(htmlContent, 'utf-8'),
      },
      body: {},
      headers: {},
    } as any;

    let headersSet: Record<string, string> = {};
    let sentBuffer: any = null;
    const res = {
      setHeader: (name: string, value: string) => {
        headersSet[name] = value;
      },
      send: (data: Buffer) => {
        sentBuffer = data;
      },
    } as any;

    await handleHtmlToMarkdown(req, res);

    assert.equal(headersSet['Content-Type'], 'text/markdown; charset=utf-8');
    assert.ok(headersSet['Content-Disposition'].includes('my-notes.md'));
    assert.ok(sentBuffer !== null);
    const text = sentBuffer.toString('utf-8');
    assert.ok(text.includes('# Upload Test'));
  });

  it('handleHtmlToMarkdown converts pasted HTML body and returns markdown', async () => {
    const req = {
      body: {
        htmlText: '<h3>Pasted</h3><p>Content pasted directly.</p>',
        filename: 'pasted-snippet.html',
      },
      headers: {},
    } as any;

    let headersSet: Record<string, string> = {};
    let sentBuffer: any = null;
    const res = {
      setHeader: (name: string, value: string) => {
        headersSet[name] = value;
      },
      send: (data: Buffer) => {
        sentBuffer = data;
      },
    } as any;

    await handleHtmlToMarkdown(req, res);

    assert.equal(headersSet['Content-Type'], 'text/markdown; charset=utf-8');
    assert.ok(headersSet['Content-Disposition'].includes('pasted-snippet.md'));
    assert.ok(sentBuffer.toString('utf-8').includes('### Pasted'));
  });
});
