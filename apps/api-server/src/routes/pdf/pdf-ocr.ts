import { Router } from "express";
import { upload } from "../../middlewares/upload.js";
import { defaultRateLimit } from "../../middlewares/rateLimit.js";
import { guardSinglePdf } from "./guards.js";
import {
  handlePdfOcr,
  performPdfOcr,
  extractPdfTextWithPython,
  resolveTesseractLanguages,
  type PdfOcrResult,
  type PdfOcrOptions,
} from "../convert/pdf-ocr-handler.js";

const router = Router();

export {
  handlePdfOcr,
  performPdfOcr,
  extractPdfTextWithPython,
  resolveTesseractLanguages,
  type PdfOcrResult,
  type PdfOcrOptions,
  type PdfOcrResult as OcrResult,
  type PdfOcrOptions as OcrOptions,
};

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-ocr
// Extract text from scanned PDFs using Ghostscript + Tesseract OCR
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-ocr",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfOcr
);

export default router;
