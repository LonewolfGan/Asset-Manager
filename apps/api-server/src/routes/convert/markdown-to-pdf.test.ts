import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPdfFilename,
  computeMarkdownStats,
  buildMarkdownHtmlDocument,
  convertMarkdownToPdfBuffer,
  handleMarkdownToPdf,
} from './markdown-to-pdf-handler.js';

describe('Markdown to PDF High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildPdfFilename sanitizes filename and replaces extension with .pdf', () => {
    assert.equal(buildPdfFilename('report.md'), 'report.pdf');
    assert.equal(buildPdfFilename('spec.markdown'), 'spec.pdf');
    assert.equal(buildPdfFilename('notes.txt'), 'notes.pdf');
    assert.equal(buildPdfFilename(''), 'document.pdf');
    assert.equal(buildPdfFilename(undefined), 'document.pdf');
    assert.equal(buildPdfFilename('../secret.md'), 'secret.pdf');
  });

  it('computeMarkdownStats accurately computes words, headings, lines and tables', () => {
    const md = `# Main Title

Some introductory paragraph text.

## Section 2

| Col 1 | Col 2 |
| :--- | :--- |
| Val A | Val B |
`;
    const stats = computeMarkdownStats(md);

    assert.equal(stats.headings, 2);
    assert.equal(stats.tables, 1);
    assert.ok(stats.words >= 8);
    assert.ok(stats.lines >= 6);
  });

  it('buildMarkdownHtmlDocument embeds CSS @page rules and themes accurately', () => {
    const html = buildMarkdownHtmlDocument('<p>Hello World</p>', {
      paperSize: 'Letter',
      orientation: 'landscape',
      margin: 'compact',
      theme: 'academic',
      title: 'Academic Doc',
    });

    assert.ok(html.includes('size: Letter landscape;'));
    assert.ok(html.includes('margin: 10mm 10mm;'));
    assert.ok(html.includes('Georgia') || html.includes('Times New Roman'));
    assert.ok(html.includes('<title>Academic Doc</title>'));
    assert.ok(html.includes('<p>Hello World</p>'));
  });

  it('buildMarkdownHtmlDocument supports minimalist and github themes', () => {
    const githubHtml = buildMarkdownHtmlDocument('<p>Test</p>', { theme: 'github' });
    assert.ok(githubHtml.includes('#24292f'));

    const minHtml = buildMarkdownHtmlDocument('<p>Test</p>', { theme: 'minimalist' });
    assert.ok(minHtml.includes('Inter') || minHtml.includes('Roboto'));
  });

  it('rejects empty or whitespace-only markdown with descriptive error', async () => {
    await assert.rejects(
      async () => convertMarkdownToPdfBuffer(''),
      /Le contenu Markdown est vide|Markdown content is empty/
    );
    await assert.rejects(
      async () => convertMarkdownToPdfBuffer('   \n  \t '),
      /Le contenu Markdown est vide|Markdown content is empty/
    );
  });

  it('converts markdown with headings and formatting into valid PDF buffer (%PDF)', async () => {
    const md = '# Title\n\nParagraph with **bold**, *italic*, `code`, and [link](https://example.com).';
    const buffer = await convertMarkdownToPdfBuffer(md, { paperSize: 'A4', orientation: 'portrait' });

    assert.ok(buffer instanceof Buffer);
    assert.ok(buffer.length > 500);
    // PDF magic bytes: %PDF- (0x25, 0x50, 0x44, 0x46)
    assert.equal(buffer[0], 0x25);
    assert.equal(buffer[1], 0x50);
    assert.equal(buffer[2], 0x44);
    assert.equal(buffer[3], 0x46);
  });

  it('converts GFM tables and blockquotes into PDF buffer', async () => {
    const md = `
| Header A | Header B |
| :--- | :--- |
| Value 1 | Value 2 |

> Important note about this conversion.
`;
    const buffer = await convertMarkdownToPdfBuffer(md, { theme: 'github', margin: 'wide' });

    assert.ok(buffer instanceof Buffer);
    assert.ok(buffer.length > 500);
    assert.equal(buffer.subarray(0, 4).toString('utf-8'), '%PDF');
  });

  it('handleMarkdownToPdf returns 400 when both file and markdown are missing', async () => {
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

    await handleMarkdownToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.ok(responseData.error);
  });

  it('handleMarkdownToPdf returns 415 when uploaded file is not Markdown', async () => {
    const req = {
      file: {
        originalname: 'archive.zip',
        mimetype: 'application/zip',
        buffer: Buffer.from('fake zip'),
      },
      body: {},
      headers: {},
    } as any;
    let statusCode = 200;
    const res = {
      status: (code: number) => {
        statusCode = code;
        return res;
      },
      json: () => res,
    } as any;

    await handleMarkdownToPdf(req, res);
    assert.equal(statusCode, 415);
  });

  it('handleMarkdownToPdf converts uploaded markdown file and sets headers', async () => {
    const mdContent = '# Uploaded Document\n\nTesting file upload conversion.';
    const req = {
      file: {
        originalname: 'my-notes.md',
        mimetype: 'text/markdown',
        buffer: Buffer.from(mdContent, 'utf-8'),
      },
      body: {
        paperSize: 'A4',
        theme: 'github',
      },
      headers: {},
    } as any;

    let headersSet: Record<string, string> = {};
    let sentBuffer: any = null;
    const res = {
      setHeader: (name: string, value: string) => {
        headersSet[name] = value;
      },
      set: (map: Record<string, string>) => {
        headersSet = { ...headersSet, ...map };
      },
      send: (data: Buffer) => {
        sentBuffer = data;
      },
    } as any;

    await handleMarkdownToPdf(req, res);

    assert.equal(headersSet['Content-Type'], 'application/pdf');
    assert.ok(headersSet['Content-Disposition'].includes('my-notes.pdf'));
    assert.ok(headersSet['X-Words-Count']);
    assert.ok(sentBuffer !== null);
    assert.equal(sentBuffer.subarray(0, 4).toString('utf-8'), '%PDF');
  });

  it('handleMarkdownToPdf converts pasted markdown body and returns pdf', async () => {
    const req = {
      body: {
        markdown: '## Pasted\n\nPasted markdown text.',
        filename: 'pasted.md',
        theme: 'minimalist',
      },
      headers: {},
    } as any;

    let headersSet: Record<string, string> = {};
    let sentBuffer: any = null;
    const res = {
      setHeader: (name: string, value: string) => {
        headersSet[name] = value;
      },
      set: (map: Record<string, string>) => {
        headersSet = { ...headersSet, ...map };
      },
      send: (data: Buffer) => {
        sentBuffer = data;
      },
    } as any;

    await handleMarkdownToPdf(req, res);

    assert.equal(headersSet['Content-Type'], 'application/pdf');
    assert.ok(headersSet['Content-Disposition'].includes('pasted.pdf'));
    assert.ok(sentBuffer !== null);
    assert.equal(sentBuffer.subarray(0, 4).toString('utf-8'), '%PDF');
  });

  it('sanitizes script tags, iframes, and SSRF vectors before Chromium rendering', async () => {
    let capturedHtml = '';
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (url: any, opts: any) => {
      const u = String(url);
      if (u.includes('/health')) return { ok: true } as any;
      if (u.includes('/forms/chromium/convert/html')) {
        const form = opts?.body as FormData;
        const file = form.get('files') as File;
        capturedHtml = await file.text();
        return {
          ok: true,
          arrayBuffer: async () => Buffer.from('%PDF-1.4 SAFE').buffer,
        } as any;
      }
      throw new Error(`Unexpected fetch: ${u}`);
    }) as any;

    try {
      const xssMd = '# Title\n\n<script>alert(1)</script><iframe src="http://redis:6379/"></iframe><img src="http://169.254.169.254/latest" onerror="alert(1)">\n\nSafe paragraph.';
      const buf = await convertMarkdownToPdfBuffer(xssMd);
      assert.ok(Buffer.isBuffer(buf));
      assert.ok(!capturedHtml.includes('<script'));
      assert.ok(!capturedHtml.includes('<iframe'));
      assert.ok(!capturedHtml.includes('onerror'));
      assert.ok(!capturedHtml.includes('169.254.169.254'));
      assert.ok(!capturedHtml.includes('redis:6379'));
      assert.ok(capturedHtml.includes('Safe paragraph.'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
