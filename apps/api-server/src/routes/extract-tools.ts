import { Router } from "express";
import { upload, guardImage } from "../middlewares/upload.js";
import { defaultRateLimit } from "../middlewares/rateLimit.js";
import {
  handleImageOcr,
  preprocessImageForOcr,
  performImageOcr,
  type ImageOcrResult,
  type ImageOcrOptions,
} from "./convert/image-ocr-handler.js";
import { resolveTesseractLanguages } from "./convert/pdf-ocr-handler.js";

const router = Router();

export {
  handleImageOcr,
  preprocessImageForOcr,
  performImageOcr,
  resolveTesseractLanguages,
  type ImageOcrResult,
  type ImageOcrOptions,
};

/**
 * POST /extract/ocr
 * Image to text OCR engine with high-performance native CLI & Tesseract.js fallback.
 */
router.post(
  "/extract/ocr",
  defaultRateLimit,
  upload.single("file"),
  guardImage,
  handleImageOcr
);

export default router;
