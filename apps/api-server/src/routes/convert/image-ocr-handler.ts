import type { Request, Response } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { ProcessPool, defaultProcessPool } from "../../lib/process-pool.js";
import { BIN } from "../../lib/binaries.js";
import { apiError } from "../../lib/errors.js";
import { resolveTesseractLanguages } from "./pdf-ocr-handler.js";
import { sanitizeRawOcrText, sanitizeOcrWords } from "../../lib/ocr-sanitizer.js";

const execFileAsync = promisify(execFile);

export interface ImageOcrOptions {
  lang?: string;
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface ImageOcrResult {
  text: string;
  lang: string;
  method: "cli" | "wasm";
  wordCount: number;
  charCount: number;
}

function calculateTextMetrics(text: string): { wordCount: number; charCount: number } {
  const clean = text.trim();
  const wordCount = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  const charCount = clean ? text.length : 0;
  return { wordCount, charCount };
}

/**
 * Preprocess an image for optimal OCR extraction:
 * 1. Auto-orient via EXIF tags (.rotate()).
 * 2. Cap dimensions at 4000px to maintain performance and avoid memory pressure.
 * 3. Convert to grayscale and normalize dynamic contrast for sharp character separation.
 * 4. Export as lossless PNG.
 */
export async function preprocessImageForOcr(buffer: Buffer): Promise<Buffer> {
  if (!buffer || buffer.length === 0) {
    const err = new Error("Input buffer is empty");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  const meta = await sharp(buffer).metadata().catch((e) => {
    const err = new Error("Input buffer has corrupt header or is empty: " + (e instanceof Error ? e.message : String(e)));
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  });

  let pipeline = sharp(buffer).rotate();

  if ((meta.width && meta.width > 4000) || (meta.height && meta.height > 4000)) {
    pipeline = pipeline.resize({
      width: 4000,
      height: 4000,
      fit: "inside",
      withoutEnlargement: true,
    });
  }

  return pipeline
    .toColorspace("b-w")
    .normalize()
    .png({ compressionLevel: 6 })
    .toBuffer();
}

/**
 * Performs OCR on an image buffer inside ProcessPool:
 * 1. Preprocesses image with Sharp (EXIF orient, normalize, 4000px max)
 * 2. Executes native Tesseract CLI
 * 3. Falls back to in-process Tesseract.js if CLI is unavailable
 */
export async function performImageOcr(
  imageBuffer: Buffer,
  options: ImageOcrOptions = {}
): Promise<ImageOcrResult> {
  if (!imageBuffer || imageBuffer.length === 0) {
    const err = new Error("Input buffer is empty");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;
  const timeoutMs = options.timeoutMs ?? 60_000;
  const rawLang = typeof options.lang === "string" ? options.lang : "eng";
  const resolvedLangs = resolveTesseractLanguages(rawLang);
  const cliLang = resolvedLangs.join("+");

  return pool.run(
    async (ctx) => {
      const pngBuf = await preprocessImageForOcr(imageBuffer);
      const inputPath = join(ctx.workspaceDir, "input.png");
      const outputBase = join(ctx.workspaceDir, "output");

      await writeFile(inputPath, pngBuf);

      let text = "";
      let method: "cli" | "wasm" = "cli";

      try {
        await execFileAsync(
          BIN.tesseract,
          [inputPath, outputBase, "-l", cliLang, "tsv", "txt"],
          { timeout: timeoutMs, maxBuffer: 10 * 1024 * 1024, signal: ctx.signal }
        );

        const tsvData = await readFile(`${outputBase}.tsv`, "utf-8").catch(() => "");
        if (tsvData) {
          const tsvLines = tsvData.split(/\r?\n/);
          const words: { text: string; confidence: number }[] = [];
          for (const line of tsvLines) {
            const cols = line.split("\t");
            if (cols.length >= 12 && cols[0] === "5") {
              const conf = parseInt(cols[10], 10);
              const wordText = cols[11]?.trim();
              if (wordText && !isNaN(conf)) {
                words.push({ text: wordText, confidence: conf });
              }
            }
          }
          if (words.length > 0) {
            text = sanitizeOcrWords(words, { minWordConfidence: 55 });
          }
        }

        if (!text) {
          const rawTxt = await readFile(`${outputBase}.txt`, "utf-8").catch(() => "");
          text = sanitizeRawOcrText(rawTxt);
        }
      } catch (cliErr) {
        if (ctx.signal.aborted) {
          throw ctx.signal.reason ?? new Error("Task aborted");
        }

        const msg = cliErr instanceof Error ? cliErr.message : "";
        const errno = (cliErr as NodeJS.ErrnoException)?.code;
        const isMissingCli =
          errno === "ENOENT" || msg.includes("ENOENT") || msg.includes("not found");

        if (isMissingCli) {
          // Fallback to in-process Tesseract.js worker
          method = "wasm";
          const { createWorker } = await import("tesseract.js");
          const worker = await createWorker(cliLang || "eng");
          try {
            const ret = await worker.recognize(pngBuf, {}, { blocks: true });
            const blocks = (ret.data as any)?.blocks ?? [];
            const rawWords: { text: string; confidence: number }[] = [];
            for (const b of blocks) {
              for (const p of b.paragraphs || []) {
                for (const l of p.lines || []) {
                  for (const w of l.words || []) {
                    if (w.text && typeof w.confidence === "number") {
                      rawWords.push({ text: w.text, confidence: w.confidence });
                    }
                  }
                }
              }
            }
            if (rawWords.length > 0) {
              text = sanitizeOcrWords(rawWords, { minWordConfidence: 55 });
            }
            if (!text && ret.data?.text) {
              text = sanitizeRawOcrText(ret.data.text);
            }
          } finally {
            await worker.terminate().catch(() => {});
          }
        } else {
          throw cliErr;
        }
      }

      const trimmedText = sanitizeRawOcrText(text);
      const metrics = calculateTextMetrics(trimmedText);

      return {
        text: trimmedText,
        lang: cliLang,
        method,
        wordCount: metrics.wordCount,
        charCount: metrics.charCount,
      };
    },
    { timeoutMs }
  );
}

/**
 * Express handler for POST /extract/ocr
 */
export async function handleImageOcr(req: Request, res: Response): Promise<void> {
  if (!req.file || req.file.size === 0 || !req.file.buffer) {
    apiError(res, 400, "NO_FILE", "No file uploaded or file is empty");
    return;
  }

  try {
    const rawLang = typeof req.body?.lang === "string" ? req.body.lang : "eng";
    const result = await performImageOcr(req.file.buffer, { lang: rawLang });

    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Ocr-Method", result.method);
    res.setHeader("X-Word-Count", String(result.wordCount));
    res.setHeader("X-Char-Count", String(result.charCount));
    res.setHeader(
      "Access-Control-Expose-Headers",
      "X-Ocr-Method, X-Word-Count, X-Char-Count"
    );

    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "OCR failed";
    const code = (err as { code?: string })?.code;
    const isClient =
      code === "INVALID_BUFFER" ||
      code === "INVALID_PARAM" ||
      /empty|invalid/i.test(msg);

    apiError(res, isClient ? 400 : 500, isClient ? "INVALID_INPUT" : "OCR_FAILED", msg);
  }
}
