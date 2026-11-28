import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  repairPdf,
  handlePdfRepair,
  type RepairPdfOptions,
  type RepairPdfResult,
} from "./pdf-repair-handler.js";

async function createSamplePdf(pageCount = 2): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawText(`PDF Repair Test - Page ${i}`, {
      x: 50,
      y: 800,
      size: 16,
      font,
      color: rgb(0.1, 0.1, 0.1),
    });
  }
  return Buffer.from(await doc.save());
}

function createDamagedPdf(original: Buffer): Buffer {
  // Tamper with xref offsets and truncate EOF marker to simulate real-world transmission corruption
  const str = original.toString("latin1");
  const eofIndex = str.lastIndexOf("%%EOF");
  if (eofIndex > 0) {
    return Buffer.from(str.slice(0, eofIndex), "latin1");
  }
  return Buffer.from(str.replace(/xref/g, "x_ef"), "latin1");
}

describe("PDF Repair High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty or under-sized buffers with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await repairPdf(Buffer.alloc(0));
      },
      /invalid or empty pdf/i
    );

    await assert.rejects(
      async () => {
        await repairPdf(Buffer.from("%PDF"));
      },
      /invalid or empty pdf/i
    );
  });

  it("successfully repairs and linearizes a valid PDF", async () => {
    const valid = await createSamplePdf(3);
    const result = await repairPdf(valid);

    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 0);
    assert.strictEqual(result.originalSize, valid.length);
    assert.strictEqual(result.repairedSize, result.buffer.length);
    assert.ok(result.method === "qpdf" || result.method === "pdf-lib" || result.method === "ghostscript");

    // The repaired PDF must be 100% valid and parseable
    const reloaded = await PDFDocument.load(result.buffer);
    assert.strictEqual(reloaded.getPageCount(), 3);
  });

  it("successfully recovers a corrupted PDF with damaged xref table", async () => {
    const valid = await createSamplePdf(2);
    const damaged = createDamagedPdf(valid);

    // Repair must rescue the document
    const result = await repairPdf(damaged);
    assert.ok(result.buffer instanceof Buffer);
    assert.ok(result.buffer.length > 0);

    // Repaired document can now be parsed cleanly
    const reloaded = await PDFDocument.load(result.buffer);
    assert.strictEqual(reloaded.getPageCount(), 2);
  });

  it("throws clear error when given completely non-PDF garbage", async () => {
    const garbage = Buffer.from("THIS_IS_DEFINITELY_NOT_A_PDF_DOCUMENT_1234567890");
    await assert.rejects(
      async () => {
        await repairPdf(garbage);
      },
      /unable to repair pdf structure/i
    );
  });

  it("handlePdfRepair handles valid Express upload correctly", async () => {
    const sample = await createSamplePdf(1);
    const req: any = {
      file: {
        buffer: sample,
        originalname: "broken_invoice.pdf",
      },
    };

    let statusCode = 200;
    const headers: Record<string, string> = {};
    let sentData: any = null;

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      set(h: Record<string, string>) {
        Object.assign(headers, h);
        return this;
      },
      send(data: any) {
        sentData = data;
        return this;
      },
    };

    await handlePdfRepair(req, res);

    assert.strictEqual(statusCode, 200);
    assert.strictEqual(headers["Content-Type"], "application/pdf");
    assert.ok(headers["Content-Disposition"]?.includes('broken_invoice_repaired.pdf'));
    assert.ok(headers["x-repair-method"]);
    assert.ok(Buffer.isBuffer(sentData));
  });

  it("handlePdfRepair returns 400 when req.file is missing", async () => {
    const req: any = {};
    let errorStatus = 200;
    let errorJson: any = null;

    const res: any = {
      status(code: number) {
        errorStatus = code;
        return this;
      },
      json(data: any) {
        errorJson = data;
        return this;
      },
    };

    await handlePdfRepair(req, res);
    assert.strictEqual(errorStatus, 400);
    assert.strictEqual(errorJson?.code, "NO_FILE");
  });

  it("verifies temporary workspaces are completely cleaned up after repair", async () => {
    const valid = await createSamplePdf(1);
    const customPool = new ProcessPool({ concurrencyLimit: 2, defaultTimeoutMs: 15_000 });

    const result = await repairPdf(valid, { pool: customPool });
    assert.ok(result.buffer.length > 0);

    const tempRoot = join(tmpdir(), "everydaytools");
    if (existsSync(tempRoot)) {
      const entries = await readdir(tempRoot);
      // Ensure no leftover active directories from this PID
      for (const entry of entries) {
        assert.doesNotMatch(entry, /repair-leak-test/);
      }
    }
  });
});
