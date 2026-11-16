import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { PDFDocument } from "pdf-lib";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  convertWordToPdf,
  handleWordToPdf,
  type WordToPdfResult,
} from "./word-to-pdf-handler.js";

/**
 * Creates a minimal valid .docx Buffer in memory using the `docx` library.
 */
async function createSampleDocx(text = "Hello EverydayTools Word to PDF"): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text, bold: true, size: 28 })],
          }),
        ],
      },
    ],
  });
  return await Packer.toBuffer(doc);
}

describe("Word to PDF High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty or under-sized buffer with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await convertWordToPdf(Buffer.alloc(0));
      },
      (err: Error & { code?: string }) => {
        assert.strictEqual(err.code, "INVALID_BUFFER");
        return true;
      }
    );
  });

  it("converts a valid DOCX buffer into a valid PDF buffer", async () => {
    const docxBuf = await createSampleDocx("Enterprise Report 2026");
    const result: WordToPdfResult = await convertWordToPdf(docxBuf);

    assert.ok(Buffer.isBuffer(result.buffer), "Output must be a Buffer");
    assert.ok(result.buffer.length > 50, "PDF buffer must have valid size");
    assert.strictEqual(
      result.buffer.subarray(0, 4).toString(),
      "%PDF",
      "PDF buffer must start with %PDF magic bytes"
    );

    // Verify PDF can be loaded and read
    const pdfDoc = await PDFDocument.load(result.buffer);
    assert.ok(pdfDoc.getPageCount() >= 1, "PDF must have at least 1 page");
  });

  it("handleWordToPdf returns 400 when req.file is missing", async () => {
    let statusCode = 200;
    let jsonBody: Record<string, unknown> = {};

    const req = {} as any;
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

    await handleWordToPdf(req, res);

    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonBody.code, "NO_FILE");
  });

  it("handleWordToPdf returns 415 when uploaded file is not a Word document", async () => {
    let statusCode = 200;
    let jsonBody: Record<string, unknown> = {};

    const req = {
      file: {
        buffer: Buffer.from("not a word document"),
        originalname: "test.txt",
        mimetype: "text/plain",
      },
    } as any;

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

    await handleWordToPdf(req, res);

    assert.strictEqual(statusCode, 415);
    assert.strictEqual(jsonBody.code, "UNSUPPORTED_TYPE");
  });

  it("handleWordToPdf handles valid Express upload and returns PDF with headers", async () => {
    const docxBuf = await createSampleDocx("Quarterly Review Document");

    let statusCode = 200;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        buffer: docxBuf,
        originalname: "my_report.docx",
        mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
    } as any;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(key: string, val: string) {
        headers[key.toLowerCase()] = val;
        return this;
      },
      send(data: Buffer) {
        sentBuffer = data;
        return this;
      },
    } as any;

    await handleWordToPdf(req, res);

    assert.strictEqual(statusCode, 200);
    assert.strictEqual(headers["content-type"], "application/pdf");
    assert.ok(headers["content-disposition"]?.includes("my_report.pdf"));
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.strictEqual((sentBuffer as any).subarray(0, 4).toString(), "%PDF");
  });

  it("verifies temporary workspaces are completely cleaned up after conversion", async () => {
    const isolatedDir = join(tmpdir(), `test-w2p-cleanup-${randomUUID()}`);
    const pool = new ProcessPool({
      concurrencyLimit: 2,
      baseTempDir: isolatedDir,
      defaultTimeoutMs: 60_000,
    });

    const docxBuf = await createSampleDocx("Cleanup verification document");
    await convertWordToPdf(docxBuf, { pool });

    if (existsSync(isolatedDir)) {
      const remaining = await readdir(isolatedDir);
      assert.strictEqual(
        remaining.length,
        0,
        `Expected 0 leftover workspaces, found: ${remaining.join(", ")}`
      );
      await rm(isolatedDir, { recursive: true, force: true });
    }
  });
});
