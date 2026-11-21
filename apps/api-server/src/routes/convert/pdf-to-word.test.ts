import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { unzipSync, strFromU8 } from "fflate";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  convertPdfToWord,
  handlePdfToWord,
  DOCX_MIME_TYPE,
} from "./pdf-to-word-handler.js";

async function createSamplePdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595.28, 841.89]);

  page.drawText("Quarterly Financial Overview", {
    x: 50,
    y: 780,
    size: 20,
    font: boldFont,
    color: rgb(0.1, 0.1, 0.1),
  });

  page.drawText("Consolidated financial breakdown for fiscal year operations.", {
    x: 50,
    y: 750,
    size: 11,
    font,
    color: rgb(0.2, 0.2, 0.2),
  });

  const rows = [
    ["Department", "Budget", "Spent", "Remaining"],
    ["Infrastructure", "$45,000", "$38,200", "$6,800"],
    ["Engineering", "$120,000", "$115,000", "$5,000"],
  ];

  let currentY = 700;
  const colXs = [50, 180, 280, 380];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const currentFont = r === 0 ? boldFont : font;
    for (let c = 0; c < row.length; c++) {
      page.drawText(row[c], {
        x: colXs[c],
        y: currentY,
        size: 10,
        font: currentFont,
      });
    }
    currentY -= 25;
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}

describe("PDF to Word High-Fidelity Engine — Unit & Integration", () => {
  it("converts a valid PDF with text and table into a valid DOCX Buffer", async () => {
    assert.strictEqual(
      DOCX_MIME_TYPE,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    const pdfBuffer = await createSamplePdf();
    const docxBuffer = await convertPdfToWord(pdfBuffer);

    assert.ok(Buffer.isBuffer(docxBuffer));
    assert.ok(docxBuffer.length > 500);

    const magic = [docxBuffer[0], docxBuffer[1], docxBuffer[2], docxBuffer[3]];
    assert.deepStrictEqual(magic, [0x50, 0x4b, 0x03, 0x04]);
    assert.strictEqual((docxBuffer as any).pageCount, 1);
    assert.strictEqual((docxBuffer as any).originalSize, pdfBuffer.length);
  });

  it("produces a valid DOCX archive containing word/document.xml with extracted content", async () => {
    const pdfBuffer = await createSamplePdf();
    const docxBuffer = await convertPdfToWord(pdfBuffer);

    const unzipped = unzipSync(new Uint8Array(docxBuffer));
    assert.ok(unzipped["word/document.xml"]);
    assert.ok(unzipped["[Content_Types].xml"]);

    const docXml = strFromU8(unzipped["word/document.xml"]);
    assert.ok(docXml.includes("Quarterly Financial Overview"));
    assert.ok(docXml.includes("Infrastructure"));
  });

  it("rejects cleanly when input buffer is empty", async () => {
    await assert.rejects(
      convertPdfToWord(Buffer.alloc(0)),
      /invalid or empty/i
    );
  });

  it("rejects cleanly when input buffer is corrupted", async () => {
    await assert.rejects(
      convertPdfToWord(Buffer.from("NOT_A_VALID_PDF_STREAM")),
      /invalid or corrupt/i
    );
  });

  it("executes inside an isolated workspace and cleans up temporary directories", async () => {
    const testTempDir = join(tmpdir(), "everydaytools-word-test-" + randomUUID());
    const testPool = new ProcessPool({ baseTempDir: testTempDir });

    const pdfBuffer = await createSamplePdf();
    const docxBuffer = await convertPdfToWord(pdfBuffer, { pool: testPool });
    assert.ok(docxBuffer.length > 0);

    const remaining = existsSync(testTempDir) ? await readdir(testTempDir) : [];
    assert.deepStrictEqual(remaining, []);
    await rm(testTempDir, { recursive: true, force: true }).catch(() => {});
  });

  it("cleans up isolated ephemeral workspace even if conversion fails", async () => {
    const testTempDir = join(tmpdir(), "everydaytools-word-fail-test-" + randomUUID());
    const testPool = new ProcessPool({ baseTempDir: testTempDir });

    const corruptBuffer = Buffer.from("CORRUPT_PAYLOAD");
    await assert.rejects(convertPdfToWord(corruptBuffer, { pool: testPool }));

    const remaining = existsSync(testTempDir) ? await readdir(testTempDir) : [];
    assert.deepStrictEqual(remaining, []);
    await rm(testTempDir, { recursive: true, force: true }).catch(() => {});
  });

  it("handles HTTP 400 when no file is uploaded", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const req = { file: undefined } as any;
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(body: any) { jsonBody = body; return this; },
    } as any;

    await handlePdfToWord(req, res);
    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonBody.code, "NO_FILE");
  });

  it("handles HTTP 413 when file exceeds 50MB ceiling", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const req = {
      file: {
        buffer: Buffer.alloc(51 * 1024 * 1024),
        originalname: "huge.pdf",
      },
    } as any;
    const res = {
      status(code: number) { statusCode = code; return this; },
      json(body: any) { jsonBody = body; return this; },
    } as any;

    await handlePdfToWord(req, res);
    assert.strictEqual(statusCode, 413);
    assert.strictEqual(jsonBody.code, "PAYLOAD_TOO_LARGE");
  });

  it("sets required telemetry headers on successful HTTP conversion", async () => {
    const pdfBuffer = await createSamplePdf();
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        buffer: pdfBuffer,
        originalname: "report.pdf",
      },
    } as any;
    const res = {
      set(key: string, val: string) { headers[key] = val; return this; },
      send(buf: Buffer) { sentBuffer = buf; return this; },
      status() { return this; },
      json() { return this; },
    } as any;

    await handlePdfToWord(req, res);
    assert.ok(sentBuffer);
    assert.strictEqual(headers["Content-Type"], DOCX_MIME_TYPE);
    assert.strictEqual(headers["X-Conversion-Engine"], "document-pdf-word-engine");
    assert.strictEqual(headers["X-Original-Size"], String(pdfBuffer.length));
    assert.ok(Number(headers["X-Converted-Size"]) > 0);
    assert.strictEqual(headers["X-Page-Count"], "1");
  });
});
