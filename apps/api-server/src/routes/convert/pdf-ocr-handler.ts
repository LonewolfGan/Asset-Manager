import type { Request, Response } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { ProcessPool, defaultProcessPool } from "../../lib/process-pool.js";
import { BIN } from "../../lib/binaries.js";
import { apiError } from "../../lib/errors.js";

const execFileAsync = promisify(execFile);

export interface PdfOcrOptions {
  lang?: string;
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface PdfOcrResult {
  text: string;
  totalPages: number;
  lang: string;
  method: "ocr" | "native";
  wordCount: number;
  charCount: number;
}

export function resolveTesseractLanguages(langParam: string): string[] {
  const clean = langParam.toLowerCase();
  const langs = new Set<string>();
  if (/\b(ara|ar|arabic|arabe)\b|ara/.test(clean)) langs.add("ara");
  if (clean.includes("fra") || clean.includes("fre") || clean.includes("fr")) langs.add("fra");
  if (clean.includes("deu") || clean.includes("ger") || clean.includes("de")) langs.add("deu");
  if (clean.includes("spa") || clean.includes("es")) langs.add("spa");
  if (clean.includes("ita") || clean.includes("it")) langs.add("ita");
  if (clean.includes("por") || clean.includes("pt")) langs.add("por");
  if (clean.includes("eng") || clean.includes("en") || langs.size === 0) langs.add("eng");
  return Array.from(langs);
}

function calculateTextMetrics(text: string): { wordCount: number; charCount: number } {
  const clean = text.trim();
  const wordCount = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  const charCount = clean ? text.length : 0;
  return { wordCount, charCount };
}

export async function extractPdfTextWithPython(
  pdfPath: string,
  signal?: AbortSignal
): Promise<{ pageNum: number; text: string }[]> {
  try {
    const { stdout } = await execFileAsync(
      BIN.python3,
      [
        "-c",
        `import sys, json, pypdf
try:
    reader = pypdf.PdfReader(sys.argv[1])
    results = []
    for idx, page in enumerate(reader.pages):
        txt = (page.extract_text() or "").strip()
        results.append({"pageNum": idx + 1, "text": txt})
    print(json.dumps(results))
except Exception:
    print(json.dumps([]))`,
        pdfPath,
      ],
      { timeout: 30_000, maxBuffer: 10 * 1024 * 1024, signal }
    );
    return JSON.parse(stdout.trim());
  } catch {
    return [];
  }
}

/**
 * Optical character recognition engine executed in ProcessPool:
 * 1. Fast-path: extracts native vector text with Python pypdf if intact (sub-50ms)
 * 2. Scanned-path: rasterizes via Ghostscript 200 DPI, runs Tesseract OCR
 */
export async function performPdfOcr(
  pdfBuffer: Buffer,
  options: PdfOcrOptions = {}
): Promise<PdfOcrResult> {
  if (
    !pdfBuffer ||
    pdfBuffer.length < 5 ||
    !pdfBuffer.subarray(0, 5).toString("ascii").startsWith("%PDF-")
  ) {
    const err = new Error("Empty or invalid PDF buffer provided");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;
  const timeoutMs = options.timeoutMs ?? 120_000;
  const langParam = String(options.lang ?? "eng+fra").toLowerCase().trim();

  return pool.run(
    async (ctx) => {
      const inputPath = join(ctx.workspaceDir, "input.pdf");
      await writeFile(inputPath, pdfBuffer);

      // Step 1: Native text extraction fast-path
      const pagesText = await extractPdfTextWithPython(inputPath, ctx.signal);
      const needsOcr =
        pagesText.length === 0 || pagesText.some((p) => p.text.length < 15);

      if (!needsOcr && pagesText.length > 0) {
        const fullText = pagesText
          .map((p) => `--- Page ${p.pageNum} ---\n${p.text}`)
          .join("\n\n")
          .trim();
        const metrics = calculateTextMetrics(fullText);

        return {
          text: fullText,
          totalPages: pagesText.length,
          lang: langParam,
          method: "native",
          wordCount: metrics.wordCount,
          charCount: metrics.charCount,
        };
      }

      // Step 2: Ghostscript 200 DPI rasterization for scanned pages
      const pagePattern = join(ctx.workspaceDir, "page-%d.png");
      await execFileAsync(
        BIN.gs,
        [
          "-dNOPAUSE",
          "-dBATCH",
          "-dSAFER",
          "-sDEVICE=png16m",
          "-r200",
          `-sOutputFile=${pagePattern}`,
          inputPath,
        ],
        { timeout: timeoutMs, signal: ctx.signal }
      );

      const files = await readdir(ctx.workspaceDir);
      const pngPages = files
        .filter((f) => /^page-\d+\.png$/.test(f))
        .sort((a, b) => {
          const na = parseInt(a.replace("page-", "").replace(".png", ""), 10) || 0;
          const nb = parseInt(b.replace("page-", "").replace(".png", ""), 10) || 0;
          return na - nb;
        });

      if (pngPages.length === 0) {
        throw new Error("No pages could be rendered from PDF for OCR");
      }

      const { createWorker } = await import("tesseract.js");
      const tessLangs = resolveTesseractLanguages(langParam);
      let worker: any = null;
      let fullText = "";

      try {
        worker = await createWorker(tessLangs);

        for (let i = 0; i < Math.min(pngPages.length, 30); i++) {
          if (ctx.signal.aborted) {
            throw ctx.signal.reason ?? new Error("Task aborted");
          }

          const pageNum = i + 1;
          const existing = pagesText.find((p) => p.pageNum === pageNum);

          if (existing && existing.text.length >= 50) {
            fullText += `--- Page ${pageNum} ---\n` + existing.text + "\n\n";
          } else {
            const pageFile = join(ctx.workspaceDir, pngPages[i]);
            try {
              const { data } = await worker.recognize(pageFile);
              fullText += `--- Page ${pageNum} ---\n` + data.text.trim() + "\n\n";
            } catch {
              fullText +=
                `--- Page ${pageNum} ---\n` +
                (existing?.text ?? "[OCR text not recognized]") +
                "\n\n";
            }
          }
        }
      } finally {
        if (worker) {
          await worker.terminate().catch(() => {});
        }
      }

      const trimmedText = fullText.trim();
      const metrics = calculateTextMetrics(trimmedText);

      return {
        text: trimmedText,
        totalPages: pagesText.length > 0 ? pagesText.length : pngPages.length,
        lang: langParam,
        method: "ocr",
        wordCount: metrics.wordCount,
        charCount: metrics.charCount,
      };
    },
    { timeoutMs }
  );
}

/**
 * Express handler for POST /tools/pdf-ocr
 */
export async function handlePdfOcr(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  try {
    const lang = req.body.lang !== undefined ? String(req.body.lang) : undefined;
    const result = await performPdfOcr(req.file.buffer, { lang });

    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Total-Pages", String(result.totalPages));
    res.setHeader("X-Ocr-Method", result.method);
    res.setHeader("X-Word-Count", String(result.wordCount));
    res.setHeader("X-Char-Count", String(result.charCount));
    res.setHeader(
      "Access-Control-Expose-Headers",
      "X-Total-Pages, X-Ocr-Method, X-Word-Count, X-Char-Count"
    );

    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "PDF OCR failed";
    const code = (err as { code?: string })?.code;
    const isClient =
      code === "INVALID_BUFFER" ||
      code === "INVALID_PARAM" ||
      /empty|invalid pdf buffer/i.test(msg);

    apiError(res, isClient ? 400 : 500, isClient ? "INVALID_INPUT" : "OCR_FAILED", msg);
  }
}
