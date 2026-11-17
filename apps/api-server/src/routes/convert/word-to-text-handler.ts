import type { Request, Response } from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import mammoth from "mammoth";
import { defaultProcessPool } from "../../lib/process-pool.js";
import { apiError } from "../../lib/errors.js";
import { buildContentDisposition } from "./convert-image.js";

const execFileAsync = promisify(execFile);

export interface WordToTextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
}

export interface WordToTextServerResult {
  buffer: Buffer;
  text: string;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  lineCount: number;
}

export interface ConvertWordToTextOptions {
  filename?: string;
  signal?: AbortSignal;
}

export function cleanBOM(str: string): string {
  return str.replace(/^\ufeff/, "");
}

export function computeStats(text: string): WordToTextStats {
  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s+/g, "").length;
  const lines = text.length > 0 ? text.split(/\r\n|\r|\n/).length : 0;
  return { words, characters, charactersNoSpaces, lines };
}

/**
 * Converts a Word (.docx or .doc) buffer into extracted plain text.
 * Uses fast in-memory mammoth extraction for OOXML (.docx),
 * and falls back to LibreOffice headless `txt:Text (encoded):UTF8` under
 * ProcessPool for legacy binary .doc with BOM stripping.
 */
export async function convertWordToText(
  inputBuffer: Buffer,
  options?: ConvertWordToTextOptions
): Promise<WordToTextServerResult> {
  if (!inputBuffer || inputBuffer.length === 0) {
    const err = new Error("Empty or invalid input buffer");
    (err as any).code = "INVALID_BUFFER";
    throw err;
  }

  if (options?.signal?.aborted) {
    throw new Error("Conversion aborted");
  }

  const filename = options?.filename || "document.docx";
  const isLegacyDoc = /\.doc$/i.test(filename);
  let extractedText: string | null = null;

  if (!isLegacyDoc) {
    try {
      const mammothResult = await mammoth.extractRawText({ buffer: inputBuffer });
      extractedText = cleanBOM(mammothResult.value ?? "");
    } catch {
      extractedText = null;
    }
  }

  if (extractedText === null) {
    if (options?.signal?.aborted) {
      throw new Error("Conversion aborted");
    }

    const rawExt = isLegacyDoc ? ".doc" : ".docx";
    extractedText = await defaultProcessPool.run<string>(
      async (ctx) => {
        const inputPath = join(ctx.workspaceDir, `input${rawExt}`);
        const outputPath = join(ctx.workspaceDir, `input.txt`);

        await writeFile(inputPath, inputBuffer);

        if (options?.signal?.aborted) {
          throw new Error("Conversion aborted");
        }

        await execFileAsync(
          "soffice",
          ["--headless", "--convert-to", "txt:Text (encoded):UTF8", inputPath, "--outdir", ctx.workspaceDir],
          {
            signal: options?.signal ?? ctx.signal,
            timeout: 30_000,
            maxBuffer: 50 * 1024 * 1024,
          }
        );

        const rawFileContent = await readFile(outputPath, "utf-8");
        return cleanBOM(rawFileContent);
      },
      { timeoutMs: 30_000 }
    );
  }

  const safeText = extractedText ?? "";
  const stats = computeStats(safeText);
  const buffer = Buffer.from(safeText, "utf-8");

  return {
    buffer,
    text: safeText,
    wordCount: stats.words,
    charCount: stats.characters,
    charCountNoSpaces: stats.charactersNoSpaces,
    lineCount: stats.lines,
  };
}

/**
 * Express Route Handler for Word-to-Text conversion.
 */
export async function handleWordToText(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    apiError(res, 400, "NO_FILE", "No file uploaded");
    return;
  }

  const originalName = req.file.originalname || "document.docx";
  const lowerName = originalName.toLowerCase();
  const mime = req.file.mimetype || "";

  const isWord =
    lowerName.endsWith(".docx") ||
    lowerName.endsWith(".doc") ||
    mime.includes("wordprocessingml.document") ||
    mime.includes("msword");

  if (!isWord) {
    apiError(res, 415, "UNSUPPORTED_TYPE", "File must be a Word document (.docx, .doc)");
    return;
  }

  if (req.file.size > 50 * 1024 * 1024) {
    apiError(res, 413, "FILE_TOO_LARGE", "File too large. Maximum 50 MB.");
    return;
  }

  try {
    const result = await convertWordToText(req.file.buffer, {
      filename: originalName,
      signal: (req as any).signal,
    });

    const baseName = originalName.replace(/\.(docx?|doc)$/i, "");
    const outputFilename = `${baseName}.txt`;

    const acceptsJson =
      req.headers.accept?.includes("application/json") ||
      (req.query as any)?.format === "json";

    if (acceptsJson) {
      res.status(200);
      res.json({
        success: true,
        filename: outputFilename,
        text: result.text,
        stats: {
          words: result.wordCount,
          characters: result.charCount,
          charactersNoSpaces: result.charCountNoSpaces,
          lines: result.lineCount,
        },
      });
      return;
    }

    res.status(200);
    res.set("Content-Type", "text/plain; charset=utf-8");
    res.set("Content-Disposition", buildContentDisposition(baseName, "txt"));
    res.set("Cache-Control", "no-store");
    res.send(result.buffer);
  } catch (err: any) {
    apiError(
      res,
      500,
      "CONVERSION_FAILED",
      err instanceof Error ? err.message : "Failed to extract text from Word document"
    );
  }
}
