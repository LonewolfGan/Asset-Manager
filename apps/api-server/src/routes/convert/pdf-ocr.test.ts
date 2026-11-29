import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { readdir } from "node:fs/promises";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  performPdfOcr,
  resolveTesseractLanguages,
  handlePdfOcr,
} from "./pdf-ocr-handler.js";

async function createSampleTextPdf(text = "EverydayTools Automated Test"): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([300, 300]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText(text, { x: 50, y: 150, size: 14, font });
  return Buffer.from(await doc.save());
}

describe("PDF OCR High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty or corrupt PDF buffer with INVALID_BUFFER error", async () => {
    await assert.rejects(
      () => performPdfOcr(Buffer.alloc(0)),
      (err: any) => {
        assert.strictEqual(err.code, "INVALID_BUFFER");
        return true;
      }
    );
  });

  it("resolves multi-language combinations accurately", () => {
    assert.deepStrictEqual(resolveTesseractLanguages("fra+eng"), ["fra", "eng"]);
    assert.deepStrictEqual(resolveTesseractLanguages("spa+deu+eng"), ["deu", "spa", "eng"]);
    assert.deepStrictEqual(resolveTesseractLanguages("deu"), ["deu"]);
    assert.deepStrictEqual(resolveTesseractLanguages("ara+fra+eng"), ["ara", "fra", "eng"]);
    assert.deepStrictEqual(resolveTesseractLanguages("ara"), ["ara"]);
    assert.deepStrictEqual(resolveTesseractLanguages("unknown"), ["eng"]);
  });

  it("extracts text using native fast path when vector text is present", async () => {
    const sample = await createSampleTextPdf("EverydayTools OCR Intelligence 2026");
    const pool = new ProcessPool({ concurrencyLimit: 2, defaultTimeoutMs: 15_000 });

    const result = await performPdfOcr(sample, { lang: "eng", pool });

    assert.strictEqual(result.method, "native");
    assert.strictEqual(result.totalPages, 1);
    assert.strictEqual(result.text.includes("EverydayTools OCR Intelligence 2026"), true);
    assert.strictEqual(result.wordCount >= 4, true);
    assert.strictEqual(result.charCount >= 20, true);
  });

  it("handlePdfOcr returns 400 when req.file is missing", async () => {
    let statusCode = 200;
    let jsonBody: any = null;

    const req = {
      file: undefined,
      body: {},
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
      setHeader() {
        return this;
      },
    } as any;

    await handlePdfOcr(req, res);

    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonBody.code, "NO_FILE");
  });

  it("handlePdfOcr handles valid Express upload and returns JSON output", async () => {
    const sample = await createSampleTextPdf("Confidential Financial Statement 2026");
    let statusCode = 200;
    let jsonBody: any = null;
    const headers: Record<string, string> = {};

    const req = {
      file: {
        buffer: sample,
        originalname: "audit.pdf",
        size: sample.length,
      },
      body: {
        lang: "eng",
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
      setHeader(name: string, value: string) {
        headers[name] = value;
        return this;
      },
    } as any;

    await handlePdfOcr(req, res);

    assert.strictEqual(statusCode, 200);
    assert.strictEqual(jsonBody.method, "native");
    assert.strictEqual(jsonBody.text.includes("Confidential Financial Statement 2026"), true);
    assert.strictEqual(headers["X-Total-Pages"], "1");
    assert.strictEqual(headers["X-Ocr-Method"], "native");
  });

  it("verifies temporary workspaces are completely cleaned up after OCR execution", async () => {
    const sample = await createSampleTextPdf("Cleanup Verification Test");
    let recordedWorkspaceDir = "";

    const customPool = new ProcessPool({ concurrencyLimit: 1, defaultTimeoutMs: 15_000 });
    const originalRun = customPool.run.bind(customPool);

    customPool.run = async (task: any, opts: any) => {
      return originalRun(async (ctx) => {
        recordedWorkspaceDir = ctx.workspaceDir;
        return task(ctx);
      }, opts);
    };

    await performPdfOcr(sample, { pool: customPool, lang: "eng" });

    assert.ok(recordedWorkspaceDir.length > 0);
    await assert.rejects(async () => {
      await readdir(recordedWorkspaceDir);
    });
  });
});
