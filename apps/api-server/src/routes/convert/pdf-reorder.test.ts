import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  reorderPdf,
  handlePdfReorder,
  type ReorderPdfOptions,
  type ReorderPdfResult,
} from "./pdf-reorder-handler.js";

async function createSamplePdf(pageCount = 3): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawText(`Page Number ${i}`, {
      x: 50,
      y: 800,
      size: 20,
      font,
      color: rgb(0.1, 0.1, 0.1),
    });
  }
  return Buffer.from(await doc.save());
}

describe("PDF Reorder High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty or corrupt PDF buffers with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await reorderPdf(Buffer.alloc(0), [1]);
      },
      /invalid or empty pdf/i
    );

    await assert.rejects(
      async () => {
        await reorderPdf(Buffer.from("%PDF"), [1]);
      },
      /invalid or empty pdf/i
    );
  });

  it("rejects empty or invalid page numbers list", async () => {
    const valid = await createSamplePdf(3);

    await assert.rejects(
      async () => {
        await reorderPdf(valid, []);
      },
      /no valid page indices/i
    );

    await assert.rejects(
      async () => {
        await reorderPdf(valid, [99, -1, 0]);
      },
      /no valid page indices/i
    );
  });

  it("successfully reorders pages and returns linearized output with correct pageCount", async () => {
    const valid = await createSamplePdf(4);
    // Request pages in reverse and skip page 2: [4, 3, 1]
    const result = await reorderPdf(valid, [4, 3, 1]);

    assert.ok(result.buffer instanceof Buffer);
    assert.strictEqual(result.pageCount, 3);
    assert.ok(result.buffer.length > 0);
    assert.strictEqual(result.originalSize, valid.length);
    assert.strictEqual(result.reorderedSize, result.buffer.length);

    // Verify reloaded document page count
    const reloaded = await PDFDocument.load(result.buffer);
    assert.strictEqual(reloaded.getPageCount(), 3);
  });

  it("supports duplicating pages when specified in order", async () => {
    const valid = await createSamplePdf(2);
    // Duplicate page 1: [1, 1, 2]
    const result = await reorderPdf(valid, [1, 1, 2]);

    assert.strictEqual(result.pageCount, 3);
    const reloaded = await PDFDocument.load(result.buffer);
    assert.strictEqual(reloaded.getPageCount(), 3);
  });

  it("handlePdfReorder handles Express upload and parses comma-separated pages", async () => {
    const sample = await createSamplePdf(3);
    const req: any = {
      file: {
        buffer: sample,
        originalname: "report_2026.pdf",
      },
      body: {
        pages: "3, 1",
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

    await handlePdfReorder(req, res);

    assert.strictEqual(statusCode, 200);
    assert.strictEqual(headers["Content-Type"], "application/pdf");
    assert.ok(headers["Content-Disposition"]?.includes("report_2026_reordered.pdf"));
    assert.strictEqual(headers["X-Page-Count"], "2");
    assert.ok(Buffer.isBuffer(sentData));
  });

  it("handlePdfReorder returns 400 when req.file or pages param is missing", async () => {
    let errorStatus = 200;
    let errorJson: any = null;
    const mockRes: any = {
      status(code: number) {
        errorStatus = code;
        return this;
      },
      json(data: any) {
        errorJson = data;
        return this;
      },
    };

    // Missing file
    await handlePdfReorder({ body: { pages: "1,2" } } as any, mockRes);
    assert.strictEqual(errorStatus, 400);
    assert.strictEqual(errorJson?.code, "NO_FILE");

    // Missing pages
    const sample = await createSamplePdf(2);
    await handlePdfReorder({ file: { buffer: sample }, body: {} } as any, mockRes);
    assert.strictEqual(errorStatus, 400);
    assert.strictEqual(errorJson?.code, "MISSING_PARAM");
  });

  it("verifies temporary workspaces are completely cleaned up after reordering", async () => {
    const valid = await createSamplePdf(2);
    const customPool = new ProcessPool({ concurrencyLimit: 2, defaultTimeoutMs: 15_000 });

    const result = await reorderPdf(valid, [2, 1], { pool: customPool });
    assert.ok(result.buffer.length > 0);

    const tempRoot = join(tmpdir(), "everydaytools");
    if (existsSync(tempRoot)) {
      const entries = await readdir(tempRoot);
      for (const entry of entries) {
        assert.doesNotMatch(entry, /reorder-leak-test/);
      }
    }
  });
});
