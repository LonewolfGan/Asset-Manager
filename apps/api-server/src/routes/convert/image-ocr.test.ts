import { describe, it } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { readdir } from "node:fs/promises";
import { ProcessPool } from "../../lib/process-pool.js";
import {
  preprocessImageForOcr,
  performImageOcr,
  handleImageOcr,
} from "./image-ocr-handler.js";

async function createSampleTextImage(text = "EverydayTools OCR 2026"): Promise<Buffer> {
  const svg = `<svg width="400" height="150">
    <rect width="100%" height="100%" fill="white"/>
    <text x="20" y="80" font-family="sans-serif" font-size="28" fill="black">${text}</text>
  </svg>`;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

describe("Image OCR High-Fidelity Engine & Handler (TDD RED)", () => {
  it("rejects empty image buffer with descriptive error", async () => {
    await assert.rejects(
      () => performImageOcr(Buffer.alloc(0)),
      /empty|invalid/i
    );
  });

  it("preprocessImageForOcr normalizes orientation, grayscale, and returns valid PNG", async () => {
    const initialBuf = await sharp({
      create: {
        width: 300,
        height: 150,
        channels: 3,
        background: { r: 240, g: 200, b: 100 },
      },
    })
      .jpeg()
      .toBuffer();

    const preprocessed = await preprocessImageForOcr(initialBuf);
    assert.ok(preprocessed.length > 0);

    const meta = await sharp(preprocessed).metadata();
    assert.strictEqual(meta.format, "png");
    assert.strictEqual(meta.width, 300);
    assert.strictEqual(meta.height, 150);
    assert.strictEqual(meta.channels, 1); // Grayscale
  });

  it("preprocessImageForOcr scales down oversized images (> 4000px) safely", async () => {
    const hugeBuf = await sharp({
      create: {
        width: 4800,
        height: 2400,
        channels: 3,
        background: { r: 255, g: 255, b: 255 },
      },
    })
      .png()
      .toBuffer();

    const preprocessed = await preprocessImageForOcr(hugeBuf);
    const meta = await sharp(preprocessed).metadata();

    assert.ok(meta.width && meta.width <= 4000);
    assert.ok(meta.height && meta.height <= 2400);
    assert.strictEqual(meta.format, "png");
  });

  it("performImageOcr extracts text from a rendered text image", async () => {
    const sample = await createSampleTextImage("Invoice 98765 Paid");
    const pool = new ProcessPool({ concurrencyLimit: 2, defaultTimeoutMs: 30_000 });

    const result = await performImageOcr(sample, { lang: "eng", pool });

    assert.ok(result.text.length > 0);
    assert.strictEqual(result.lang, "eng");
    assert.ok(result.method === "cli" || result.method === "wasm");
    assert.ok(result.wordCount >= 1);
    assert.ok(result.charCount >= 3);
  });

  it("performImageOcr suppresses diagram hallucinations and returns empty text on diagram images", async () => {
    // SVG with pure geometric lines and shapes (no text elements)
    const diagramSvg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="white"/>
      <circle cx="100" cy="100" r="40" stroke="black" stroke-width="4" fill="none"/>
      <line x1="160" y1="100" x2="320" y2="100" stroke="black" stroke-width="4"/>
      <path d="M 50 200 Q 150 150 250 200 T 350 200" fill="none" stroke="black" stroke-width="3"/>
    </svg>`;
    const diagramBuf = await sharp(Buffer.from(diagramSvg)).png().toBuffer();
    const pool = new ProcessPool({ concurrencyLimit: 2, defaultTimeoutMs: 30_000 });

    const result = await performImageOcr(diagramBuf, { lang: "eng", pool });

    assert.strictEqual(result.text, "");
    assert.strictEqual(result.wordCount, 0);
    assert.strictEqual(result.charCount, 0);
  });

  it("handleImageOcr returns 400 when req.file is missing", async () => {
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

    await handleImageOcr(req, res);

    assert.strictEqual(statusCode, 400);
    assert.strictEqual(jsonBody.code, "NO_FILE");
  });

  it("handleImageOcr handles valid Express upload and returns JSON output with headers", async () => {
    const sample = await createSampleTextImage("Statement of Account 2026");
    let statusCode = 200;
    let jsonBody: any = null;
    const headers: Record<string, string> = {};

    const req = {
      file: {
        buffer: sample,
        originalname: "receipt.png",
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

    await handleImageOcr(req, res);

    assert.strictEqual(statusCode, 200);
    assert.ok(jsonBody.text.length > 0);
    assert.ok(headers["X-Ocr-Method"] === "cli" || headers["X-Ocr-Method"] === "wasm");
  });

  it("verifies temporary workspaces are completely cleaned up after OCR execution", async () => {
    const sample = await createSampleTextImage("Cleanup Verification Test");
    let recordedWorkspaceDir = "";

    const customPool = new ProcessPool({ concurrencyLimit: 1, defaultTimeoutMs: 30_000 });
    const originalRun = customPool.run.bind(customPool);

    customPool.run = async (task: any, opts: any) => {
      return originalRun(async (ctx) => {
        recordedWorkspaceDir = ctx.workspaceDir;
        return task(ctx);
      }, opts);
    };

    await performImageOcr(sample, { pool: customPool, lang: "eng" });

    assert.ok(recordedWorkspaceDir.length > 0);
    await assert.rejects(async () => {
      await readdir(recordedWorkspaceDir);
    });
  });
});
