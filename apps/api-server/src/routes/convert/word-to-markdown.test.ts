import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel } from 'docx';
import {
  convertWordToMarkdown,
  handleWordToMarkdown,
  cleanBOM,
  computeStats,
} from './word-to-markdown-handler.js';

describe('Word to Markdown High-Fidelity Engine & Handler (TDD RED)', () => {
  it('cleanBOM removes leading UTF-8 BOM byte sequence', () => {
    assert.equal(cleanBOM('\ufeff# Title\nContent'), '# Title\nContent');
    assert.equal(cleanBOM('# Title\nContent'), '# Title\nContent');
  });

  it('computeStats accurately calculates word, character, and line counts', () => {
    const text = '# Document Title\n\nThis is a paragraph with four words.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |';
    const stats = computeStats(text);
    assert.equal(stats.headings, 1);
    assert.equal(stats.tables, 1);
    assert.ok(stats.words > 10);
    assert.ok(stats.characters > 50);
    assert.ok(stats.lines >= 5);
  });

  it('rejects empty or under-sized buffer with descriptive error', async () => {
    await assert.rejects(
      async () => {
        await convertWordToMarkdown(Buffer.alloc(0));
      },
      (err: any) => {
        assert.equal(err.code, 'INVALID_BUFFER');
        return true;
      }
    );
  });

  it('converts a valid DOCX buffer into GFM markdown with tables and formatting', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'Project Overview', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({
              children: [
                new TextRun({ text: 'This text is ' }),
                new TextRun({ text: 'strongly emphasized', bold: true }),
                new TextRun({ text: ' and ' }),
                new TextRun({ text: 'styled italic', italics: true }),
                new TextRun({ text: '.' }),
              ],
            }),
            new Paragraph({ text: 'Key Deliverables', heading: HeadingLevel.HEADING_2 }),
            new Table({
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ text: 'Milestone' })] }),
                    new TableCell({ children: [new Paragraph({ text: 'Target Date' })] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ text: 'Phase 1' })] }),
                    new TableCell({ children: [new Paragraph({ text: '2026-Q1' })] }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const result = await convertWordToMarkdown(docxBuffer, { filename: 'project.docx' });

    assert.ok(result.markdown.includes('# Project Overview'));
    assert.ok(result.markdown.includes('## Key Deliverables'));
    assert.ok(result.markdown.includes('**strongly emphasized**'));
    assert.ok(result.markdown.includes('*styled italic*') || result.markdown.includes('_styled italic_'));
    // Verify table structure with pipes and separator
    assert.ok(result.markdown.includes('| Milestone | Target Date |'));
    assert.ok(result.markdown.includes('| --- | --- |'));
    assert.ok(result.markdown.includes('| Phase 1 | 2026-Q1 |'));
    assert.ok(result.wordCount > 10);
    assert.equal(result.headingsCount, 2);
    assert.equal(result.tablesCount, 1);
  });

  it('handleWordToMarkdown returns 400 when req.file is missing', async () => {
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

    await handleWordToMarkdown(req, res);
    assert.equal(statusCode, 400);
    assert.equal(jsonBody?.code, 'NO_FILE');
  });

  it('handleWordToMarkdown returns 415 when uploaded file is not a Word document', async () => {
    const req = {
      file: {
        originalname: 'malicious.exe',
        mimetype: 'application/octet-stream',
        buffer: Buffer.from('not a docx'),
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

    await handleWordToMarkdown(req, res);
    assert.equal(statusCode, 415);
    assert.equal(jsonBody?.code, 'UNSUPPORTED_TYPE');
  });

  it('handleWordToMarkdown handles valid Express upload and returns markdown attachment with RFC 5987 headers', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'API Integration Note', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Testing attachment response.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: 'api-note.docx',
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

    await handleWordToMarkdown(req, res);

    assert.ok(headers['content-type']?.includes('text/markdown'));
    assert.ok(headers['content-disposition']?.includes('api-note.md'));
    assert.ok(Buffer.isBuffer(sentBuffer));
    assert.ok((sentBuffer as Buffer).toString('utf-8').includes('# API Integration Note'));
  });

  it('handleWordToMarkdown returns JSON when requested via Accept: application/json', async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: 'JSON Response Header', heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ text: 'Checking json accept header.' }),
          ],
        },
      ],
    });

    const docxBuffer = await Packer.toBuffer(doc);
    let jsonData: any = null;

    const req = {
      file: {
        originalname: 'spec.docx',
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

    await handleWordToMarkdown(req, res);

    assert.ok(jsonData !== null);
    assert.equal(jsonData.filename, 'spec.md');
    assert.ok(jsonData.markdown.includes('# JSON Response Header'));
    assert.ok(jsonData.stats.words > 0);
  });
});
