import type { Request, Response } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { ProcessPool, defaultProcessPool } from "../../lib/process-pool.js";
import { BIN, getPythonScriptPath } from "../../lib/binaries.js";
import { apiError } from "../../lib/errors.js";
import { buildContentDisposition } from "./convert-image.js";

const execFileAsync = promisify(execFile);

export const DOCX_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export interface ConvertPdfToWordOptions {
  timeoutMs?: number;
  pool?: ProcessPool;
}

/**
 * Validates whether the given buffer has valid PDF magic header (%PDF-).
 */
function isValidPdfHeader(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  // %PDF- magic bytes: 0x25, 0x50, 0x44, 0x46, 0x2D
  return (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  );
}

/**
 * Converts a PDF buffer into a high-fidelity DOCX buffer using PyMuPDF / pdf2docx
 * in an isolated ephemeral workspace managed by ProcessPool.
 */
export async function convertPdfToWord(
  inputBuffer: Buffer,
  options?: ConvertPdfToWordOptions
): Promise<Buffer> {
  if (!inputBuffer || inputBuffer.length === 0) {
    throw new Error("Invalid or empty PDF input buffer");
  }

  if (!isValidPdfHeader(inputBuffer)) {
    throw new Error("Invalid or corrupt PDF header: file does not match PDF signature");
  }

  const timeoutMs = options?.timeoutMs ?? 120_000;
  const pool = options?.pool ?? defaultProcessPool;

  return pool.run(
    async (ctx) => {
      const inputPdfPath = join(ctx.workspaceDir, "input.pdf");
      const outputDocxPath = join(ctx.workspaceDir, "output.docx");

      await writeFile(inputPdfPath, inputBuffer);

      const scriptPath = getPythonScriptPath("pdf_to_word.py");
      let stdout = "";

      try {
        const result = await execFileAsync(
          BIN.python3,
          [scriptPath, "--pdf", inputPdfPath, "--docx", outputDocxPath],
          {
            signal: ctx.signal,
            timeout: timeoutMs,
            maxBuffer: 50 * 1024 * 1024,
          }
        );
        stdout = result.stdout || "";
      } catch (err) {
        const errorMsg =
          err instanceof Error
            ? (err as { stderr?: string }).stderr || err.message
            : "Unknown conversion execution error";
        throw new Error(`PDF to Word conversion failed: ${errorMsg}`);
      }

      let metadata: { pageCount?: number; convertedSize?: number } = {};
      try {
        metadata = JSON.parse(stdout.trim());
      } catch {
        metadata = {};
      }

      const docxBuffer = await readFile(outputDocxPath);
      if (!docxBuffer || docxBuffer.length === 0) {
        throw new Error("Conversion failed to produce a valid DOCX output buffer");
      }

      Object.assign(docxBuffer, {
        pageCount: metadata.pageCount || 1,
        originalSize: inputBuffer.length,
        convertedSize: docxBuffer.length,
      });

      return docxBuffer;
    },
    { timeoutMs }
  );
}

/**
 * Express HTTP handler for POST /convert/pdf-to-word
 */
export async function handlePdfToWord(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  if (req.file.buffer.length > 50 * 1024 * 1024) {
    apiError(res, 413, "PAYLOAD_TOO_LARGE", "File size exceeds maximum allowed limit of 50 MB");
    return;
  }

  const originalName = req.file.originalname ?? "document.pdf";
  const baseName = originalName.replace(/\.pdf$/i, "");

  try {
    const docxBuffer = (await convertPdfToWord(req.file.buffer)) as any;

    res.set("Content-Type", DOCX_MIME_TYPE);
    res.set("Content-Disposition", buildContentDisposition(`${baseName}.docx`, "docx"));
    res.set("Cache-Control", "no-store");
    res.set("X-Original-Size", String(docxBuffer.originalSize ?? req.file.buffer.length));
    res.set("X-Converted-Size", String(docxBuffer.convertedSize ?? docxBuffer.length));
    res.set("X-Conversion-Engine", "document-pdf-word-engine");
    res.set("X-Page-Count", String(docxBuffer.pageCount ?? 1));
    res.send(docxBuffer);
  } catch (err) {
    const rawError = err instanceof Error ? err.message : String(err);
    const sanitizedError = rawError
      .replace(/(\/[\w.-]+)+/g, "[path]")
      .replace(/\b(libreoffice|soffice|impress|pymupdf|pdf2docx|python|processpool|docker|oracle|vm)\b/gi, "engine")
      .trim();
    const isBadInput = /invalid|corrupt|empty/i.test(sanitizedError);
    apiError(
      res,
      isBadInput ? 400 : 500,
      isBadInput ? "INVALID_PDF" : "CONVERSION_FAILED",
      sanitizedError
    );
  }
}
