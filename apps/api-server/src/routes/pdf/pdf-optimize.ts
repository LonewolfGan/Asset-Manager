import { Router } from "express";
import { upload } from "../../middlewares/upload.js";
import { defaultRateLimit } from "../../middlewares/rateLimit.js";
import { guardSinglePdf } from "./guards.js";
import { handlePdfCompress } from "../convert/pdf-compress-handler.js";
import { handlePdfRepair } from "../convert/pdf-repair-handler.js";

const router = Router();

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-compress (High-Fidelity ProcessPool Engine)
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-compress",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfCompress
);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-repair (High-Fidelity ProcessPool Engine)
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/pdf-repair",
  defaultRateLimit,
  upload.single("file"),
  guardSinglePdf,
  handlePdfRepair
);

export default router;
