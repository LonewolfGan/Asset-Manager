import { Router } from "express";
import { upload } from "../../middlewares/upload.js";
import { defaultRateLimit, mediumRateLimit } from "../../middlewares/rateLimit.js";
import { guardSinglePdf } from "../pdf/guards.js";
import { handlePdfToPptx } from "../convert/pdf-to-pptx-handler.js";
import { handlePdfToHtml } from "../convert/pdf-to-html-handler.js";
import { handleMarkdownToPdf } from "../convert/markdown-to-pdf-handler.js";
import { handleHtmlToPdf } from "../convert/html-to-pdf-handler.js";

const router = Router();

// ─────────────────────────────────────────────────────────
// POST /tools/html-to-pdf (Delegated to High-Fidelity Handler)
// ─────────────────────────────────────────────────────────
router.post("/tools/html-to-pdf", defaultRateLimit, upload.single("file"), handleHtmlToPdf);

// ─────────────────────────────────────────────────────────
// POST /tools/markdown-to-pdf (Delegated to High-Fidelity Handler)
// ─────────────────────────────────────────────────────────
router.post("/tools/markdown-to-pdf", defaultRateLimit, upload.single("file"), handleMarkdownToPdf);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-to-html (Legacy endpoint redirected to high-fidelity engine)
// ─────────────────────────────────────────────────────────
router.post("/tools/pdf-to-html", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfToHtml);

// ─────────────────────────────────────────────────────────
// POST /tools/pdf-to-pptx (Legacy endpoint redirected to high-fidelity engine)
// ─────────────────────────────────────────────────────────
router.post("/tools/pdf-to-pptx", mediumRateLimit, upload.single("file"), guardSinglePdf, handlePdfToPptx);

export default router;
