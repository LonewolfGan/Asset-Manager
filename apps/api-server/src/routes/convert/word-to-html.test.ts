import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel } from 'docx';
import {
  convertWordToHtml,
  handleWordToHtml,
  cleanBOM,
  computeStats,
  wrapStandaloneHtml,
} from './word-to-html-handler.js';

describe('Word to HTML High-Fidelity Engine & Handler (TDD RED)', () => {
  it('cleanBOM removes leading UTF-8 BOM byte sequence', () => {
    assert.equal(cleanBOM('\ufeff<h1>Title</h1>'), '<h1>Title</h1>');
    assert.equal(cleanBOM('<h1>Title</h1>'), '<h1>Title</h1>');
  });

  it('wrapStandaloneHtml generates a valid HTML5 document with viewport and CSS', () => {
    const snippet = '<h1>Hello World</h1><p>Test paragraph</p>';
    const doc = wrapStandaloneHtml(snippet, 'Test Title');
    assert.ok(doc.includes('<!DOCTYPE html>'));
    assert.ok(doc.includes('<html lang="en">'));
    assert.ok(doc.includes('<meta charset="utf-8">'));
    assert.ok(doc.includes('<title>Test Title</title>'));
    assert.ok(doc.includes('<h1>Hello World</h1>'));
    assert.ok(doc.includes('</html>'));

    const escapedDoc = wrapStandaloneHtml('<p>Body</p>', '</title><script>alert(1)</script>');
    assert.ok(!escapedDoc.includes('<script>alert(1)</script>'));
    assert.ok(escapedDoc.includes('&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;'));
  });

  it('computeStats accurately calculates words, characters, headings, tables, and images', () => {
    const html = '<h1>Title</h1><p>This is five words text.</p><table><tr><td>Cell 1</td></tr></table><img src="data:image/png;base64,abc" />';
    const stats = computeStats(html);
    assert.equal(stats.headings, 1);
    assert.equal(stats.tables, 1);
    assert.equal(stats.images, 1);
    assert.ok(stats.words >= 6);
    assert.ok(stats.characters > 20);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertWordToHtml(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid DOCX buffer into semantic HTML5 with tables and styling', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'Annual Report 2026', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Important metric: ' }),
                new TextRun({ text: 'Revenue grew 40%', bold: true }),
                new TextRun({ text: ' with ' }),
                new TextRun({ text: 'high margin.', italics: true }),
              ],
            }),
            new Paragraph({ text: 'Key Data', heading: HeadingLevel.HEADING_2 }),
            new Table({
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ text: 'Metric' })] }),
                    new TableCell({ children: [new Paragraph({ text: 'Value' })] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ text: 'EBITDA' })] }),
                    new TableCell({ children: [new Paragraph({ text: '$5.2M' })] }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const result = await convertWordToHtml(docxBuffer, { filename: 'annual.docx', standalone: true });

    assert.ok(result.html.includes('<h1>Annual Report 2026</h1>'));
    assert.ok(result.html.includes('<strong>Revenue grew 40%</strong>'));
    assert.ok(result.html.includes('<em>high margin.</em>'));
    assert.ok(result.html.includes('<table>'));
    assert.ok(result.html.includes('<td><p>EBITDA</p></td>'));
    assert.equal(result.headingsCount, 2);
    assert.equal(result.tablesCount, 1);
    assert.ok(result.wordCount > 10);
    assert.ok(result.html.includes('<!DOCTYPE html>'));
  });

  it('handleWordToHtml returns 400 when req.file is missing', async () => {
    const req = { file: undefined, body: {}, headers: {} } as any;
    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleWordToHtml(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handleWordToHtml returns 415 when uploaded file is not a Word document', async () => {
    const req = {
      file: {
        originalname: 'script.sh',
        mimetype: 'application/x-sh',
        buffer: Buffer.from('echo test'),
      },
      body: {},
      headers: {},
    } as any;
    let statusCode = 0;
    let jsonBody: any = null;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    } as any;

    await handleWordToHtml(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleWordToHtml handles valid Express upload and returns HTML attachment with RFC 5987 headers', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'API Doc Header', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Exported HTML body content.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'doc-export.docx',
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: docxBuffer,
      },
      body: {},
      headers: {},
    } as any;

    const res = {
      set(keyOrObj: any, val?: string) {
        if (typeof keyOrObj === 'string') {
          headers[keyOrObj.toLowerCase()] = val ?? '';
        } else {
          for (const [k, v] of Object.entries(keyOrObj)) {
            headers[k.toLowerCase()] = String(v);
          }
        }
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    } as any;

    await handleWordToHtml(req, res);

    assert.ok(headers['content-type']?.includes('text/html'));
    assert.ok(headers['content-disposition']?.includes('doc-export.html'));
    assert.ok(Buffer.isBuffer(sentBuffer));
    assert.ok((sentBuffer as Buffer).toString('utf-8').includes('<h1>API Doc Header</h1>'));
  });

  it('handleWordToHtml returns JSON when requested via Accept: application/json', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'Web Component', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Paragraph in component.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    let jsonData: any = null;

    const req = {
      file: {
        originalname: 'component.docx',
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: docxBuffer,
      },
      body: {},
      headers: {
        accept: 'application/json',
      },
    } as any;

    const res = {
      json(data: any) {
        jsonData = data;
        return this;
      },
    } as any;

    await handleWordToHtml(req, res);

    assert.ok(jsonData !== null);
    assert.equal(jsonData.filename, 'component.html');
    assert.ok(jsonData.html.includes('<h1>Web Component</h1>'));
    assert.ok(jsonData.stats.words > 0);
  });
});
