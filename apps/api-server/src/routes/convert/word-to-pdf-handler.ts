import type { Request, Response } from "express";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import mammoth from "mammoth";
import { ProcessPool, defaultProcessPool } from "../../lib/process-pool.js";
import { convertWithLibreOffice } from "../../lib/libreoffice.js";
import { htmlToPdfBuffer } from "../../lib/html-to-pdf.js";
import { apiError } from "../../lib/errors.js";
import { buildContentDisposition } from "./convert-image.js";

export const DOCX_MIME_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/x-msword",
]);

export interface WordToPdfOptions {
  inputExt?: "docx" | "doc";
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface WordToPdfResult {
  buffer: Buffer;
  originalSize: number;
  pdfSize: number;
  engine: "libreoffice" | "mammoth-fallback";
  isLinearized: boolean;
}

/**
 * High-fidelity Word (.docx / .doc) to PDF conversion engine.
 * Strategy:
 * 1. Primary: Gotenberg warm pool or hardened local headless LibreOffice 24.2+ via ProcessPool.
 * 2. Secondary: Resilient semantic fallback via Mammoth.js + HTML-to-PDF.
 */
export async function convertWordToPdf(
  inputBuffer: Buffer,
  options: WordToPdfOptions = {}
): Promise<WordToPdfResult> {
  if (!inputBuffer || inputBuffer.length < 16) {
    const err = new Error("Invalid or empty Word document buffer");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;
  const ext = options.inputExt ?? "docx";

  return pool.run(
    async (ctx) => {
      if (ctx.signal?.aborted || options.signal?.aborted) {
        throw new DOMException("Operation aborted", "AbortError");
      }

      // ─── STAGE 1: Gotenberg / LibreOffice Headless High-Fidelity Path ───
      try {
        const pdfBuf = await convertWithLibreOffice(inputBuffer, ext, "pdf");
        if (pdfBuf && pdfBuf.length > 50 && pdfBuf.subarray(0, 4).toString() === "%PDF") {
          return {
            buffer: pdfBuf,
            originalSize: inputBuffer.length,
            pdfSize: pdfBuf.length,
            engine: "libreoffice" as const,
            isLinearized: true,
          };
        }
      } catch (loErr) {
        // Fallback to semantic HTML-to-PDF pipeline if LibreOffice fails
      }

      if (ctx.signal?.aborted || options.signal?.aborted) {
        throw new DOMException("Operation aborted", "AbortError");
      }

      // ─── STAGE 2: Resilient Semantic Fallback (Mammoth + PDFKit) ───
      try {
        const mammothResult = await mammoth.convertToHtml({ buffer: inputBuffer });
        const html = mammothResult.value || "<p></p>";
        const fallbackPdfBuf = await htmlToPdfBuffer(html);

        return {
          buffer: fallbackPdfBuf,
          originalSize: inputBuffer.length,
          pdfSize: fallbackPdfBuf.length,
          engine: "mammoth-fallback" as const,
          isLinearized: false,
        };
      } catch (fallbackErr) {
        const err = new Error(
          `Word to PDF conversion failed: ${fallbackErr instanceof Error ? fallbackErr.message : "Internal error"}`
        );
        (err as unknown as { code: string }).code = "CONVERSION_FAILED";
        throw err;
      }
    },
    { timeoutMs: options.timeoutMs ?? 120_000 }
  );
}

/**
 * Express Route Handler for POST /convert/word-to-pdf and POST /tools/word-to-pdf.
 */
export async function handleWordToPdf(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  const mime = (req.file.mimetype || "").toLowerCase();
  const origName = req.file.originalname || "document.docx";
  const isDocx =
    DOCX_MIME_TYPES.has(mime) ||
    /\.(docx|doc)$/i.test(origName);

  if (!isDocx) {
    apiError(
      res,
      415,
      "UNSUPPORTED_TYPE",
      "Please upload a valid Word document (.docx or .doc)"
    );
    return;
  }

  const ext: "docx" | "doc" = /\.doc$/i.test(origName) ? "doc" : "docx";
  const baseName = origName.replace(/\.(docx?|doc)$/i, "") || "document";
  const outputFilename = `${baseName}.pdf`;

  try {
    const result = await convertWordToPdf(req.file.buffer, {
      inputExt: ext,
      signal: (req as any).signal,
    });

    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      buildContentDisposition(baseName, "pdf")
    );
    res.setHeader("X-Conversion-Engine", result.engine);
    res.send(result.buffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Conversion failed";
    const code = (err as unknown as { code?: string })?.code === "INVALID_BUFFER" ? 400 : 500;
    apiError(res, code, "CONVERSION_FAILED", message);
  }
}
