import { join, resolve, sep } from "path";
import { tmpdir } from "os";
import { mkdir, writeFile, readFile, stat } from "fs/promises";
import { convertWithLibreOffice } from "./libreoffice.js";
import { isValidTargetFormat } from "./document-validation.js";
import type { ConversionJobData, JobResult } from "./queue-types.js";

export const JOBS_DIR = join(tmpdir(), "everydaytools", "jobs");

/**
 * Strips directory traversal sequences and unsafe characters from a job filename
 * while guaranteeing a valid target extension.
 */
export function sanitizeJobOutputFilename(originalName: string, targetFormat: string): string {
  const cleanFormat = targetFormat.toLowerCase().trim().replace(/^\./, "");
  if (!isValidTargetFormat(cleanFormat)) {
    throw new Error(`Unsupported target format: ${targetFormat}`);
  }

  const baseSegment = (originalName || "document").split(/[/\\]/).pop() ?? "document";
  const withoutExt = baseSegment.replace(/\.[a-zA-Z0-9]+$/, "");
  const safeBase = withoutExt
    .replace(/\.{2,}/g, "_")
    .replace(/[^\w.\- ]+/g, "_")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 120) || "document";

  return `${safeBase}.${cleanFormat}`;
}

/**
 * Core processing logic shared by both BullMQ and in-memory fallback.
 */
export async function processConversionJob(
  data: ConversionJobData,
  onProgress: (percent: number, label: string) => Promise<void>,
): Promise<JobResult> {
  const { jobId, originalName, inputExt, targetFormat } = data;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(jobId)) {
    throw new Error("Invalid conversion job identifier");
  }
  const jobFolder = resolve(JOBS_DIR, jobId);
  await mkdir(jobFolder, { recursive: true });

  await onProgress(15, "Préparation du document...");

  let inputBuf: Buffer;
  if (data.inputBufferBase64) {
    inputBuf = Buffer.from(data.inputBufferBase64, "base64");
    // Free base64 string immediately to prevent lingering in memory
    delete data.inputBufferBase64;
  } else if (data.inputPath) {
    inputBuf = await readFile(data.inputPath);
  } else {
    throw new Error("No input buffer or path provided for conversion job");
  }

  await onProgress(40, "Conversion en cours...");
  const convertedBuffer = await convertWithLibreOffice(inputBuf, inputExt, targetFormat);

  await onProgress(85, "Finalisation du fichier...");
  const outputFilename = sanitizeJobOutputFilename(originalName, targetFormat);
  const outputPath = resolve(jobFolder, outputFilename);
  if (!outputPath.startsWith(`${jobFolder}${sep}`)) {
    throw new Error("Resolved output path escapes job sandbox");
  }

  await writeFile(outputPath, convertedBuffer);
  const fileStat = await stat(outputPath);

  await onProgress(100, "Document prêt pour le téléchargement");

  return {
    jobId,
    filename: outputFilename,
    size: fileStat.size,
    outputPath,
  };
}
