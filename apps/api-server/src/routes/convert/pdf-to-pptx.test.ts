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
  convertPdfToPptx,
  handlePdfToPptx,
  PPTX_MIME_TYPE,
} from "./pdf-to-pptx-handler.js";

async function createSamplePdfPresentation(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  // Slide 1 (16:9 widescreen 720x405)
  const page1 = doc.addPage([720, 405]);
  page1.drawText("Strategic Roadmap 2026", { x: 50, y: 320, size: 26, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
  page1.drawText("EverydayTools Architecture", { x: 50, y: 280, size: 14, font, color: rgb(0.3, 0.3, 0.3) });
  page1.drawLine({ start: { x: 50, y: 260 }, end: { x: 670, y: 260 }, thickness: 2, color: rgb(0.8, 0.2, 0.2) });

  // Slide 2
  const page2 = doc.addPage([720, 405]);
  page2.drawText("Key Deliverables", { x: 50, y: 330, size: 22, font: boldFont, color: rgb(0.1, 0.1, 0.1) });
  page2.drawText("• High fidelity presentation rendering", { x: 60, y: 270, size: 12, font, color: rgb(0.2, 0.2, 0.2) });
  page2.drawText("• ProcessPool isolation", { x: 60, y: 240, size: 12, font, color: rgb(0.2, 0.2, 0.2) });

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}

describe("PDF to PPTX High-Fidelity Engine — Unit & Integration (TDD RED)", () => {
  it("converts a valid multi-slide PDF into a valid PPTX OpenXML Buffer", async () => {
    assert.strictEqual(
      PPTX_MIME_TYPE,
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
    const pdfBuffer = await createSamplePdfPresentation();
    const pptxBuffer = await convertPdfToPptx(pdfBuffer);
    assert.ok(Buffer.isBuffer(pptxBuffer));
    assert.ok(pptxBuffer.length > 500);
    assert.deepStrictEqual([pptxBuffer[0], pptxBuffer[1], pptxBuffer[2], pptxBuffer[3]], [0x50, 0x4b, 0x03, 0x04]);
  });

  it("produces a PPTX archive containing ppt/presentation.xml and individual slide XML entries", async () => {
    const pdfBuffer = await createSamplePdfPresentation();
    const pptxBuffer = await convertPdfToPptx(pdfBuffer);
    const unzipped = unzipSync(new Uint8Array(pptxBuffer));

    assert.ok(unzipped["ppt/presentation.xml"]);
    assert.ok(unzipped["[Content_Types].xml"]);

    const slideFiles = Object.keys(unzipped).filter((n) => n.startsWith("ppt/slides/slide") && n.endsWith(".xml"));
    assert.ok(slideFiles.length >= 2);

    const allXml = Object.entries(unzipped)
      .filter(([n]) => n.endsWith(".xml"))
      .map(([, data]) => strFromU8(data))
      .join(" ");

    assert.ok(allXml.includes("Strategic"));
    assert.ok(allXml.includes("Deliverables"));
  });

  it("rejects cleanly with a descriptive error when input buffer is empty", async () => {
    await assert.rejects(convertPdfToPptx(Buffer.alloc(0)), /invalid or empty/i);
  });

  it("rejects cleanly with a descriptive error when input buffer is corrupted", async () => {
    await assert.rejects(convertPdfToPptx(Buffer.from("NOT_A_VALID_PDF_STREAM")), /invalid|corrupt|failed|pdf/i);
  });

  it("handlePdfToPptx returns 400 with INVALID_PDF for corrupted file upload", async () => {
    let statusCode = 0;
    let jsonPayload: any = null;
    const req = { file: { buffer: Buffer.from("CORRUPT_NOT_A_PDF"), originalname: "bad.pdf" } } as any;
    const res = {
      status(c: number) { statusCode = c; return this; },
      json(p: any) { jsonPayload = p; return this; },
      set() { return this; },
      send() { return this; },
    } as any;

    await handlePdfToPptx(req, res);
    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonPayload?.code, "INVALID_PDF");
  });

  it("handlePdfToPptx returns 413 when file exceeds 50MB ceiling", async () => {
    let statusCode = 0;
    let jsonPayload: any = null;
    const oversizedBuffer = Buffer.alloc(51 * 1024 * 1024);
    oversizedBuffer[0] = 0x25; oversizedBuffer[1] = 0x50; oversizedBuffer[2] = 0x44; oversizedBuffer[3] = 0x46; oversizedBuffer[4] = 0x2d;

    const req = { file: { buffer: oversizedBuffer, originalname: "oversized.pdf" } } as any;
    const res = {
      status(c: number) { statusCode = c; return this; },
      json(p: any) { jsonPayload = p; return this; },
      set() { return this; },
      send() { return this; },
    } as any;

    await handlePdfToPptx(req, res);
    assert.strictEqual(statusCode, 413);
    assert.strictEqual(jsonPayload?.code, "PAYLOAD_TOO_LARGE");
  });

  it("handlePdfToPptx converts valid PDF and sets telemetry headers", async () => {
    let statusCode = 200;
    const headers: Record<string, string> = {};
    let sentBuffer: Buffer | null = null;

    const pdfBuffer = await createSamplePdfPresentation();
    const req = { file: { buffer: pdfBuffer, originalname: "strategic_deck.pdf" } } as any;
    const res = {
      status(c: number) { statusCode = c; return this; },
      json() { return this; },
      set(nameOrObj: string | Record<string, string>, val?: string) {
        if (typeof nameOrObj === "string") headers[nameOrObj.toLowerCase()] = val ?? "";
        else for (const [k, v] of Object.entries(nameOrObj)) headers[k.toLowerCase()] = v;
        return this;
      },
      send(data: Buffer) { sentBuffer = data; return this; },
    } as any;

    await handlePdfToPptx(req, res);
    assert.strictEqual(statusCode, 200);
    assert.ok(sentBuffer && (sentBuffer as Buffer).length > 0);
    assert.strictEqual(headers["content-type"], PPTX_MIME_TYPE);
    assert.strictEqual(headers["x-conversion-engine"], "vector-presentation-pptx-engine");
    assert.strictEqual(headers["x-slide-count"], "2");
    assert.strictEqual(headers["x-original-size"], String(pdfBuffer.length));
  });

  it("executes inside an isolated workspace and cleans up temporary directories without leaks", async () => {
    const testTempDir = join(tmpdir(), "everydaytools-pptx-test-" + randomUUID());
    const testPool = new ProcessPool({ baseTempDir: testTempDir });

    const pdfBuffer = await createSamplePdfPresentation();
    const pptxBuffer = await convertPdfToPptx(pdfBuffer, { pool: testPool });
    assert.ok(pptxBuffer.length > 0);

    const remaining = existsSync(testTempDir) ? await readdir(testTempDir) : [];
    assert.deepStrictEqual(remaining, []);
    await rm(testTempDir, { recursive: true, force: true }).catch(() => {});
  });

  it("cleans up isolated ephemeral workspace even if conversion fails", async () => {
    const testTempDir = join(tmpdir(), "everydaytools-pptx-fail-test-" + randomUUID());
    const testPool = new ProcessPool({ baseTempDir: testTempDir });

    const corruptBuffer = Buffer.from("CORRUPT_PAYLOAD_FOR_LEAK_CHECK");
    await assert.rejects(convertPdfToPptx(corruptBuffer, { pool: testPool }));

    const remaining = existsSync(testTempDir) ? await readdir(testTempDir) : [];
    assert.deepStrictEqual(remaining, []);
    await rm(testTempDir, { recursive: true, force: true }).catch(() => {});
  });
});
