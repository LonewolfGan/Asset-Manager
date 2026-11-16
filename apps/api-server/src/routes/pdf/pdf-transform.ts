import { Router } from "express";
import { upload } from "../../middlewares/upload.js";
import { defaultRateLimit } from "../../middlewares/rateLimit.js";
import { guardSinglePdf, guardMultiPdf } from "./guards.js";
import { handlePdfMerge } from "../convert/pdf-merge-handler.js";
import { handlePdfSplit } from "../convert/pdf-split-handler.js";
import { handlePdfRotate } from "../convert/pdf-rotate-handler.js";
import { handlePdfReorder } from "../convert/pdf-reorder-handler.js";

const router = Router();

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-reorder (High-Fidelity ProcessPool Engine)
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-reorder",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfReorder
);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-merge (Delegated to High-Fidelity Merge Engine)
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-merge",
  defaultRateLimit,
  upload.array("files", 20),
  guardMultiPdf,
  handlePdfMerge
);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-split
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-split",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfSplit
);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-rotate
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-rotate",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfRotate
);

export default router;
