import type { Request, Response } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { ProcessPool, defaultProcessPool } from "../../lib/process-pool.js";
import { BIN } from "../../lib/binaries.js";
import { apiError } from "../../lib/errors.js";
import { buildContentDisposition } from "./convert-image.js";

const execFileAsync = promisify(execFile);

export interface ReorderPdfOptions {
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface ReorderPdfResult {
  buffer: Buffer;
  pageCount: number;
  originalSize: number;
  reorderedSize: number;
  method: "qpdf" | "pdf-lib";
  isLinearized: boolean;
}

function isValidPdfHeader(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).equals(Buffer.from("%PDF-"));
}

/**
 * Reorders pages in a PDF document using QPDF linear assembly with pdf-lib fallback.
 */
export async function reorderPdf(
  inputBuffer: Buffer,
  pageNumbers1Based: number[],
  options: ReorderPdfOptions = {}
): Promise<ReorderPdfResult> {
  if (!inputBuffer || inputBuffer.length < 5) {
    const err = new Error("Invalid or empty PDF buffer");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  if (!isValidPdfHeader(inputBuffer)) {
    const err = new Error("Invalid or corrupt PDF buffer: missing %PDF- header");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  if (!Array.isArray(pageNumbers1Based) || pageNumbers1Based.length === 0) {
    const err = new Error("No valid page indices. Pages must be 1-based integers within document range.");
    (err as unknown as { code: string }).code = "INVALID_PARAM";
    throw err;
  }

  // Pre-validate page range with quick pdf-lib inspect
  const inspectionDoc = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
  const totalPages = inspectionDoc.getPageCount();

  const valid1Based = pageNumbers1Based.filter(
    (n) => Number.isInteger(n) && n >= 1 && n <= totalPages
  );

  if (valid1Based.length === 0) {
    const err = new Error("No valid page indices. Pages must be 1-based integers within document range.");
    (err as unknown as { code: string }).code = "INVALID_PARAM";
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;
  const timeoutMs = options.timeoutMs ?? 60_000;

  return pool.run(
    async (ctx) => {
      const inPath = join(ctx.workspaceDir, "input.pdf");
      const outPath = join(ctx.workspaceDir, "reordered.pdf");

      await writeFile(inPath, inputBuffer);

      // Stage 1: QPDF linear assembly and linearization
      try {
        const pagesArgs = valid1Based.map(String).join(",");
        await execFileAsync(
          BIN.qpdf,
          ["--warning-exit-0", "--linearize", "--empty", "--pages", inPath, pagesArgs, "--", outPath],
          { signal: ctx.signal, timeout: timeoutMs }
        );
        const s = await stat(outPath).catch(() => null);
        if (s && s.size > 0) {
          const reordered = await readFile(outPath);
          return {
            buffer: reordered,
            pageCount: valid1Based.length,
            originalSize: inputBuffer.length,
            reorderedSize: reordered.length,
            method: "qpdf",
            isLinearized: true,
          };
        }
      } catch {
        if (ctx.signal.aborted) {
          throw ctx.signal.reason ?? new Error("Task aborted");
        }
        // Fallback to pdf-lib
      }

      // Stage 2: In-memory pdf-lib recovery
      try {
        const src = await PDFDocument.load(inputBuffer, { ignoreEncryption: true });
        const dest = await PDFDocument.create();
        const pageIndices0Based = valid1Based.map((n) => n - 1);
        const copied = await dest.copyPages(src, pageIndices0Based);
        for (const page of copied) {
          dest.addPage(page);
        }
        const pdfBytes = await dest.save({ useObjectStreams: false });
        const reordered = Buffer.from(pdfBytes);
        return {
          buffer: reordered,
          pageCount: copied.length,
          originalSize: inputBuffer.length,
          reorderedSize: reordered.length,
          method: "pdf-lib",
          isLinearized: false,
        };
      } catch (err) {
        if (ctx.signal.aborted) {
          throw ctx.signal.reason ?? new Error("Task aborted");
        }
        const failErr = new Error(
          err instanceof Error ? err.message : "PDF page reordering failed"
        );
        (failErr as unknown as { code: string }).code = "REORDER_FAILED";
        throw failErr;
      }
    },
    { timeoutMs }
  );
}

/**
 * Express HTTP handler for POST /tools/pdf-reorder and /api/tools/pdf-reorder
 */
export async function handlePdfReorder(req: Request, res: Response): Promise<void> {
  if (!req.file || !req.file.buffer) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  const rawPages = String(req.body?.pages ?? "");
  if (!rawPages.trim()) {
    apiError(
      res,
      400,
      "MISSING_PARAM",
      "pages parameter required (comma-separated 1-based page numbers)"
    );
    return;
  }

  const pageNumbers = rawPages
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n) && n > 0);

  if (pageNumbers.length === 0) {
    apiError(
      res,
      400,
      "INVALID_PARAM",
      "No valid page indices. Pages must be 1-based integers within document range."
    );
    return;
  }

  try {
    const result = await reorderPdf(req.file.buffer, pageNumbers);

    const originalName = req.file.originalname || "document.pdf";
    const baseName = originalName.replace(/\.[^/.]+$/, "");
    const downloadName = `${baseName}_reordered.pdf`;
    const disposition = buildContentDisposition(downloadName, "pdf");

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition,
      "X-Page-Count": String(result.pageCount),
      "X-Linearized": String(result.isLinearized),
      "Cache-Control": "no-store",
      "Access-Control-Expose-Headers": "Content-Disposition, X-Page-Count, X-Linearized",
    });

    res.send(result.buffer);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Reorder failed";
    const code = (err as { code?: string })?.code;
    const status =
      code === "INVALID_PARAM" ||
      code === "INVALID_BUFFER" ||
      msg.includes("No valid page") ||
      msg.includes("Invalid")
        ? 400
        : 500;
    apiError(res, status, "CONVERSION_FAILED", msg);
  }
}
