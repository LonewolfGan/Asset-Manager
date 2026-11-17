import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell } from "docx";
import {
  convertWordToText,
  handleWordToText,
  type WordToTextServerResult,
} from "./word-to-text-handler.js";

/**
 * Creates a minimal valid .docx Buffer in memory using the `docx` library.
 */
async function createSampleDocx(
  paragraphs: string[] = ["Hello EverydayTools Word to Text"],
  includeTable: boolean = false
): Promise<Buffer> {
  const children: any[] = paragraphs.map(
    (text) =>
      new Paragraph({
        children: [new TextRun({ text, bold: true })],
      })
  );

  if (includeTable) {
    children.push(
      new Table({
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph("Col A")] }),
              new TableCell({ children: [new Paragraph("Col B")] }),
            ],
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [{ children }],
  });
  return await Packer.toBuffer(doc);
}

describe("Word to Text High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty or under-sized buffer with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await convertWordToText(Buffer.alloc(0));
      },
      (err: Error & { code?: string }) => {
        assert.strictEqual(err.code, "INVALID_BUFFER");
        return true;
      }
    );
  });

  it("extracts text and stats from a valid DOCX buffer", async () => {
    const docxBuf = await createSampleDocx([
      "First paragraph with multiple words.",
      "Second paragraph testing line breaks.",
    ]);
    const result: WordToTextServerResult = await convertWordToText(docxBuf);

    assert.ok(typeof result.text === "string", "Output text must be string");
    assert.ok(result.text.includes("First paragraph with multiple words."));
    assert.ok(result.text.includes("Second paragraph testing line breaks."));
    assert.ok(result.wordCount >= 10, "Word count must be calculated");
    assert.ok(result.charCount >= 50, "Character count must be calculated");
    assert.ok(result.charCountNoSpaces > 0, "Character count without spaces must be calculated");
    assert.ok(result.lineCount >= 2, "Line count must be at least 2");
    assert.ok(Buffer.isBuffer(result.buffer), "Buffer must be valid UTF-8 Buffer");
    // Ensure no leading BOM
    assert.ok(!result.text.startsWith("\ufeff"), "BOM must be stripped");
  });

  it("preserves cell separation when document contains tables", async () => {
    const docxBuf = await createSampleDocx(["Document intro."], true);
    const result: WordToTextServerResult = await convertWordToText(docxBuf);

    assert.ok(result.text.includes("Col A"));
    assert.ok(result.text.includes("Col B"));
    // Ensure "Col A" and "Col B" are not glued into "Col ACol B"
    assert.ok(!result.text.includes("Col ACol B"), "Table cells must not be merged without separation");
  });

  it("handleWordToText returns 400 when req.file is missing", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const req: any = { body: {}, headers: {} };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    };

    await handleWordToText(req, res);
    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonBody?.code, "NO_FILE");
  });

  it("handleWordToText returns 415 when uploaded file is not a Word document", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const req: any = {
      file: {
        originalname: "malicious.exe",
        mimetype: "application/x-msdownload",
        buffer: Buffer.from("bad-bytes"),
      },
      body: {},
      headers: {},
    };
    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    };

    await handleWordToText(req, res);
    assert.strictEqual(statusCode, 415);
    assert.strictEqual(jsonBody?.code, "UNSUPPORTED_TYPE");
  });

  it("handleWordToText handles valid Express upload and returns text attachment with RFC 5987 headers", async () => {
    const docxBuf = await createSampleDocx(["Express test document for plain text extraction."]);
    let statusCode = 200;
    let headersSent: Record<string, string> = {};
    let sentBuffer: any = null;

    const req: any = {
      file: {
        originalname: "contract.docx",
        mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        buffer: docxBuf,
      },
      body: {},
      headers: {},
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      set(k: any, v?: any) {
        if (typeof k === "string") {
          headersSent[k.toLowerCase()] = v;
        } else if (typeof k === "object") {
          for (const [key, val] of Object.entries(k)) {
            headersSent[key.toLowerCase()] = val as string;
          }
        }
        return this;
      },
      send(data: any) {
        sentBuffer = data;
        return this;
      },
    };

    await handleWordToText(req, res);
    assert.strictEqual(statusCode, 200);
    assert.strictEqual(headersSent["content-type"], "text/plain; charset=utf-8");
    assert.ok(
      headersSent["content-disposition"]?.includes("filename*=UTF-8''contract.txt") ||
        headersSent["content-disposition"]?.includes('filename="contract.txt"'),
      "Must set RFC 5987 / 6266 filename headers"
    );
    assert.ok(sentBuffer !== null, "Response body must be sent");
    assert.ok(sentBuffer.toString("utf-8").includes("Express test document"));
  });

  it("handleWordToText returns JSON when requested via Accept: application/json", async () => {
    const docxBuf = await createSampleDocx(["JSON response test with stats."]);
    let statusCode = 200;
    let jsonBody: any = null;

    const req: any = {
      file: {
        originalname: "stats.docx",
        mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        buffer: docxBuf,
      },
      body: {},
      headers: {
        accept: "application/json",
      },
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        jsonBody = data;
        return this;
      },
    };

    await handleWordToText(req, res);
    assert.strictEqual(statusCode, 200);
    assert.ok(jsonBody !== null);
    assert.strictEqual(jsonBody.filename, "stats.txt");
    assert.ok(typeof jsonBody.text === "string");
    assert.ok(jsonBody.stats.words > 0);
    assert.ok(jsonBody.stats.characters > 0);
  });
});
