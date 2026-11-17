import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDocxFilename,
  computeMarkdownStats,
  convertMarkdownToDocxBuffer,
  handleMarkdownToDocx,
} from './markdown-to-docx-handler.js';

describe('Markdown to DOCX High-Fidelity Engine & Handler (TDD RED)', () => {
  it('buildDocxFilename sanitizes filename and replaces extension with .docx', () => {
    assert.equal(buildDocxFilename('notes.md'), 'notes.docx');
    assert.equal(buildDocxFilename('report.markdown'), 'report.docx');
    assert.equal(buildDocxFilename('input.txt'), 'input.docx');
    assert.equal(buildDocxFilename(''), 'document.docx');
    assert.equal(buildDocxFilename(undefined), 'document.docx');
    assert.equal(buildDocxFilename('../secret.md'), 'secret.docx');
  });

  it('computeMarkdownStats accurately computes words, headings and tables', () => {
    const md = '# Main Title\n\nSome paragraph text.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n';
    const stats = computeMarkdownStats(md);

    assert.equal(stats.headings, 1);
    assert.equal(stats.tables, 1);
    assert.ok(stats.words >= 4);
    assert.ok(stats.lines >= 5);
  });

  it('rejects empty or whitespace-only markdown with descriptive error', async () => {
    await assert.rejects(
      async () => convertMarkdownToDocxBuffer(''),
      /Le contenu Markdown est vide|Markdown content is empty/
    );
    await assert.rejects(
      async () => convertMarkdownToDocxBuffer('   \n  \t '),
      /Le contenu Markdown est vide|Markdown content is empty/
    );
  });

  it('converts markdown with headings and inline runs into valid docx buffer', async () => {
    const md = '# Title\n\nParagraph with **bold**, *italic*, `code`, and [link](https://example.com).';
    const buffer = await convertMarkdownToDocxBuffer(md);

    assert.ok(buffer instanceof Buffer);
    assert.ok(buffer.length > 500);
    // DOCX ZIP signature: PK\x03\x04
    assert.equal(buffer[0], 0x50);
    assert.equal(buffer[1], 0x4b);
    assert.equal(buffer[2], 0x03);
    assert.equal(buffer[3], 0x04);
  });

  it('converts GFM tables into DOCX table elements in the buffer', async () => {
    const md = `
| Header 1 | Header 2 |
| :--- | :--- |
| Row 1 Col 1 | Row 1 Col 2 |
| Row 2 Col 1 | Row 2 Col 2 |
`;
    const buffer = await convertMarkdownToDocxBuffer(md, { tableBorders: true });

    assert.ok(buffer instanceof Buffer);
    assert.ok(buffer.length > 500);
  });

  it('converts lists, blockquotes, and code blocks into DOCX elements', async () => {
    const md = `
- Item 1
- Item 2

1. First
2. Second

> This is a quote.

\`\`\`typescript
const greeting = "Hello world";
\`\`\`
`;
    const buffer = await convertMarkdownToDocxBuffer(md, { font: 'Arial' });

    assert.ok(buffer instanceof Buffer);
    assert.ok(buffer.length > 500);
  });

  it('handleMarkdownToDocx returns 400 when both file and markdown are missing', async () => {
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

    await handleMarkdownToDocx(req, res);
    assert.equal(statusCode, 400);
    assert.ok(responseData.error);
  });

  it('handleMarkdownToDocx returns 415 when uploaded file is not Markdown', async () => {
    const req = {
      file: {
        originalname: 'image.png',
        mimetype: 'image/png',
        buffer: Buffer.from('fake image'),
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

    await handleMarkdownToDocx(req, res);
    assert.equal(statusCode, 415);
  });

  it('handleMarkdownToDocx converts uploaded markdown file and sets headers', async () => {
    const mdContent = '# Report\n\nSummary text with **metrics**.';
    const req = {
      file: {
        originalname: 'my-notes.md',
        mimetype: 'text/markdown',
        buffer: Buffer.from(mdContent, 'utf-8'),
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

    await handleMarkdownToDocx(req, res);

    assert.equal(
      headersSet['Content-Type'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    assert.ok(headersSet['Content-Disposition'].includes('my-notes.docx'));
    assert.ok(sentBuffer !== null);
    assert.equal(sentBuffer[0], 0x50); // PK
  });

  it('handleMarkdownToDocx converts pasted markdown body and returns docx', async () => {
    const req = {
      body: {
        markdown: '## Pasted\n\nContent pasted directly.',
        filename: 'pasted.md',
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

    await handleMarkdownToDocx(req, res);

    assert.equal(
      headersSet['Content-Type'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    assert.ok(headersSet['Content-Disposition'].includes('pasted.docx'));
    assert.ok(sentBuffer !== null);
  });
});
