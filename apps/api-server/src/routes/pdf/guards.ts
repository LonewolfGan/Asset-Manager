import type { Request, Response, NextFunction } from "express";
import { apiError } from "../../lib/errors.js";
import { hasDangerousExecutableMagic } from "../../middlewares/upload.js";

export function guardSinglePdf(req: Request, res: Response, next: NextFunction): void {
  const file = req.file;
  if (!file) { next(); return; }
  if (hasDangerousExecutableMagic(file.buffer)) {
    apiError(res, 415, "UNSUPPORTED_TYPE", "Executable binary content is not allowed.");
    return;
  }
  if (file.mimetype !== "application/pdf") {
    apiError(res, 415, "UNSUPPORTED_TYPE", `Unsupported type: ${file.mimetype}. Only PDF accepted.`);
    return;
  }
  if (file.size > 50 * 1024 * 1024) {
    apiError(res, 413, "FILE_TOO_LARGE", "File too large. Maximum 50 MB.");
    return;
  }
  next();
}

export const MAX_MULTI_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB aggregate across all files

export function guardMultiPdf(req: Request, res: Response, next: NextFunction): void {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) { next(); return; }
  let totalBytes = 0;
  for (const f of files) {
    if (hasDangerousExecutableMagic(f.buffer)) {
      apiError(res, 415, "UNSUPPORTED_TYPE", `${f.originalname} contains disallowed executable content.`);
      return;
    }
    if (f.mimetype !== "application/pdf") {
      apiError(res, 415, "UNSUPPORTED_TYPE", `${f.originalname} is not a PDF.`);
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      apiError(res, 413, "FILE_TOO_LARGE", `${f.originalname} exceeds 50 MB limit.`);
      return;
    }
    totalBytes += f.size;
    if (totalBytes > MAX_MULTI_UPLOAD_BYTES) {
      apiError(res, 413, "FILE_TOO_LARGE", "Combined upload size exceeds 100 MB limit.");
      return;
    }
  }
  next();
}

export function pdfBaseName(originalname: string | undefined): string {
  return (originalname ?? "document").replace(/\.pdf$/i, "");
}

export function parsePageRanges(str: string, maxPages: number): number[][] {
  if (!str.trim()) return [];
  const parsed: number[][] = [];
  for (const part of str.split(",").map((s) => s.trim()).filter(Boolean)) {
    if (part.includes("-")) {
      const [a, b] = part.split("-").map((s) => parseInt(s.trim(), 10));
      if (isNaN(a) || isNaN(b) || (a < 1 && b < 1)) continue;
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      if (start > maxPages) continue;
      const lo = Math.max(1, start);
      const hi = Math.min(maxPages, end);
      if (lo > hi) continue;
      const indices: number[] = [];
      for (let i = lo; i <= hi; i++) indices.push(i - 1);
      if (indices.length) parsed.push(indices);
    } else {
      const p = parseInt(part);
      if (!isNaN(p) && p >= 1 && p <= maxPages) parsed.push([p - 1]);
    }
  }
  return parsed;
}
