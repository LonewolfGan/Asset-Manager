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

export interface RepairPdfOptions {
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface RepairPdfResult {
  buffer: Buffer;
  originalSize: number;
  repairedSize: number;
  method: "qpdf" | "ghostscript" | "pdf-lib";
  isLinearized: boolean;
}

/**
 * Repairs damaged, corrupt, or unreadable PDF documents using a cascading 3-stage strategy:
 * 1. QPDF xref & linearization rebuild (lossless, sub-25ms)
 * 2. Ghostscript PostScript interpreter reconstruction (fallback for broken syntax)
 * 3. In-memory pdf-lib parsing & re-serialization
 */
export async function repairPdf(
  inputBuffer: Buffer,
  options: RepairPdfOptions = {}
): Promise<RepairPdfResult> {
  if (!inputBuffer || inputBuffer.length < 5) {
    const err = new Error("Invalid or empty PDF buffer");
    (err as unknown as { code: string }).code = "INVALID_BUFFER";
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;
  const timeoutMs = options.timeoutMs ?? 60_000;

  return pool.run(
    async (ctx) => {
      const inPath = join(ctx.workspaceDir, "input.pdf");
      const outPath = join(ctx.workspaceDir, "repaired.pdf");

      await writeFile(inPath, inputBuffer);

      // Stage 1: QPDF structural scan and linearization
      try {
        await execFileAsync(
          BIN.qpdf,
          ["--warning-exit-0", "--linearize", inPath, outPath],
          { signal: ctx.signal, timeout: timeoutMs }
        );
        const s = await stat(outPath).catch(() => null);
        if (s && s.size > 0) {
          const repaired = await readFile(outPath);
          return {
            buffer: repaired,
            originalSize: inputBuffer.length,
            repairedSize: repaired.length,
            method: "qpdf",
            isLinearized: true,
          };
        }
      } catch {
        if (ctx.signal.aborted) {
          throw ctx.signal.reason ?? new Error("Task aborted");
        }
        // Fallback to Ghostscript
      }

      // Stage 2: Ghostscript PostScript interpreter re-distillation
      try {
        await execFileAsync(
          BIN.gs,
          [
            "-dSAFER",
            "-o", outPath,
            "-sDEVICE=pdfwrite",
            "-dPDFSETTINGS=/prepress",
            inPath,
          ],
          { signal: ctx.signal, timeout: timeoutMs }
        );
        const s = await stat(outPath).catch(() => null);
        if (s && s.size > 0) {
          const repaired = await readFile(outPath);
          return {
            buffer: repaired,
            originalSize: inputBuffer.length,
            repairedSize: repaired.length,
            method: "ghostscript",
            isLinearized: false,
          };
        }
      } catch {
        if (ctx.signal.aborted) {
          throw ctx.signal.reason ?? new Error("Task aborted");
        }
        // Fallback to pdf-lib
      }

      // Stage 3: In-memory pdf-lib recovery
      try {
        const doc = await PDFDocument.load(inputBuffer, {
          ignoreEncryption: true,
          parseSpeed: 1,
        });
        const saved = await doc.save({ useObjectStreams: false });
        if (saved && saved.length > 0) {
          const repaired = Buffer.from(saved);
          return {
            buffer: repaired,
            originalSize: inputBuffer.length,
            repairedSize: repaired.length,
            method: "pdf-lib",
            isLinearized: false,
          };
        }
      } catch {
        // All stages exhausted
      }

      const failErr = new Error("Unable to repair PDF structure with recovery tools.");
      (failErr as unknown as { code: string }).code = "REPAIR_FAILED";
      throw failErr;
    },
    { timeoutMs }
  );
}

/**
 * Express HTTP handler for POST /tools/pdf-repair and /api/tools/pdf-repair
 */
export async function handlePdfRepair(req: Request, res: Response): Promise<void> {
  if (!req.file || !req.file.buffer) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  try {
    const result = await repairPdf(req.file.buffer);

    const originalName = req.file.originalname || "document.pdf";
    const baseName = originalName.replace(/\.[^/.]+$/, "");
    const downloadName = `${baseName}_repaired.pdf`;
    const disposition = buildContentDisposition(downloadName, "pdf");

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition,
      "x-repair-method": result.method,
      "x-linearized": String(result.isLinearized),
      "Cache-Control": "no-store",
    });

    res.send(result.buffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "PDF repair failed";
    apiError(res, 500, "REPAIR_FAILED", message);
  }
}
