import { Router, type Request, type Response } from "express";
import mammoth from "mammoth";
import { zipSync } from "fflate";
import { upload, guardDocument } from "../../middlewares/upload.js";
import { htmlToPdfBuffer } from "../../lib/html-to-pdf.js";
import { convertWithLibreOffice, convertPptxToImages } from "../../lib/libreoffice.js";
import { mediumRateLimit } from "../../middlewares/rateLimit.js";
import { apiError } from "../../lib/errors.js";
import { sendPdf } from "./send-pdf.js";
import { buildContentDisposition } from "../convert/convert-image.js";
import { handleWordToPdf } from "../convert/word-to-pdf-handler.js";
import { handleWordToText } from "../convert/word-to-text-handler.js";
import { handleWordToMarkdown } from "../convert/word-to-markdown-handler.js";
import { handleWordToHtml } from "../convert/word-to-html-handler.js";
import { handleWordToEpub } from "../convert/word-to-epub-handler.js";
import { handleExcelToPdf } from "../convert/excel-to-pdf-handler.js";
import { handleExcelToCsv } from "../convert/excel-to-csv-handler.js";
import { handleCsvToExcel } from "../convert/csv-to-excel-handler.js";
import { handleCsvToJson } from "../convert/csv-to-json-handler.js";
import { handleJsonToCsv } from "../convert/json-to-csv-handler.js";
import { handleHtmlToMarkdown } from "../convert/html-to-markdown-handler.js";
import { handleMarkdownToDocx } from "../convert/markdown-to-docx-handler.js";

const router = Router();

// ─────────────────────────────────────────────────────────
// POST /tools/word-to-pdf
// High-fidelity Word to PDF conversion via ProcessPool & LibreOffice/Gotenberg.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/word-to-pdf",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleWordToPdf
);

// ─────────────────────────────────────────────────────────
// POST /tools/word-to-text
// High-fidelity Word to Text extraction via Mammoth / LibreOffice.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/word-to-text",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleWordToText
);

// ─────────────────────────────────────────────────────────
// POST /tools/word-to-markdown
// High-fidelity Word to Markdown extraction via Mammoth / LibreOffice + GFM Tables.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/word-to-markdown",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleWordToMarkdown
);

// ─────────────────────────────────────────────────────────
// POST /tools/word-to-html
// High-fidelity Word to HTML5 conversion via Mammoth / LibreOffice.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/word-to-html",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleWordToHtml
);

// ─────────────────────────────────────────────────────────
// POST /tools/word-to-epub
// High-fidelity Word to EPUB 3 conversion via Mammoth / LibreOffice.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/word-to-epub",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleWordToEpub
);

// ─────────────────────────────────────────────────────────
// POST /tools/excel-to-pdf
// LibreOffice headless under ProcessPool with SheetJS + pdfkit fallback.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/excel-to-pdf",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleExcelToPdf
);

// ─────────────────────────────────────────────────────────
// POST /tools/excel-to-csv
// High-fidelity Delimited CSV export via SheetJS.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/excel-to-csv",
  mediumRateLimit,
  upload.single("file"),
  guardDocument,
  handleExcelToCsv
);

// ─────────────────────────────────────────────────────────
// POST /tools/csv-to-excel
// High-fidelity Delimited to OOXML export via SheetJS.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/csv-to-excel",
  mediumRateLimit,
  upload.single("file"),
  handleCsvToExcel
);

// ─────────────────────────────────────────────────────────
// POST /tools/csv-to-json
// High-fidelity Delimited to JSON export.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/csv-to-json",
  mediumRateLimit,
  upload.single("file"),
  handleCsvToJson
);

// ─────────────────────────────────────────────────────────
// POST /tools/json-to-csv
// High-fidelity JSON to Delimited CSV export.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/json-to-csv",
  mediumRateLimit,
  upload.single("file"),
  handleJsonToCsv
);

// ─────────────────────────────────────────────────────────
// POST /tools/html-to-markdown
// High-fidelity HTML to GFM Markdown conversion.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/html-to-markdown",
  mediumRateLimit,
  upload.single("file"),
  handleHtmlToMarkdown
);

// ─────────────────────────────────────────────────────────
// POST /tools/markdown-to-docx
// High-fidelity Markdown to OOXML DOCX conversion.
// ─────────────────────────────────────────────────────────
router.post(
  "/tools/markdown-to-docx",
  mediumRateLimit,
  upload.single("file"),
  handleMarkdownToDocx
);

// ─────────────────────────────────────────────────────────
// POST /tools/pptx-to-pdf
// LibreOffice headless — full visual fidelity (images, transitions, fonts).
// Falls back to pdfkit text-extraction if LibreOffice fails.
// ─────────────────────────────────────────────────────────
router.post("/tools/pptx-to-pdf", mediumRateLimit, upload.single("file"), guardDocument, async (req: Request, res: Response) => {
  if (!req.file) { apiError(res, 400, "NO_FILE", "No file uploaded"); return; }

  const baseName = (req.file.originalname ?? "presentation").replace(/\.pptx?$/i, "");

  try {
    const ext = /\.ppt$/i.test(req.file.originalname ?? "") ? "ppt" : "pptx";
    const pdfBuf = await convertWithLibreOffice(req.file.buffer, ext, "pdf");
    await sendPdf(res, pdfBuf, `${baseName}.pdf`);
  } catch (_loErr) {
    // Fallback: XML text extraction → pdfkit
    try {
      const { unzipSync } = await import("fflate");
      const MAX_SLIDE_XML_BYTES = 5 * 1024 * 1024;
      const MAX_TOTAL_SLIDE_XML_BYTES = 50 * 1024 * 1024;
      let totalUncompressed = 0;
      const zipEntries = unzipSync(new Uint8Array(req.file.buffer), {
        filter(file) {
          if (!/^ppt\/slides\/slide\d+\.xml$/.test(file.name)) return false;
          if (file.originalSize > MAX_SLIDE_XML_BYTES) {
            throw new Error("PPTX slide XML entry exceeds maximum allowed uncompressed size");
          }
          totalUncompressed += file.originalSize;
          if (totalUncompressed > MAX_TOTAL_SLIDE_XML_BYTES) {
            throw new Error("PPTX uncompressed slide content exceeds safety limit");
          }
          return true;
        },
      });
      const slideKeys = Object.keys(zipEntries)
        .filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))
        .sort((a, b) => {
          const n = (s: string) => parseInt(s.match(/\d+/)?.[0] ?? "0");
          return n(a) - n(b);
        });

      const slides: Array<{ title: string; body: string[] }> = [];
      for (const key of slideKeys) {
        const xml = Buffer.from(zipEntries[key]).toString("utf-8");
        const texts = [...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/gi)]
          .map((m) => m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim())
          .filter(Boolean);
        slides.push({ title: texts[0] ?? `Slide ${slides.length + 1}`, body: texts.slice(1) });
      }

      if (slides.length === 0) {
        apiError(res, 422, "CONVERSION_FAILED", "No slides found. Make sure this is a valid .pptx file.");
        return;
      }

      const PDFDocument = (await import("pdfkit")).default;
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ margin: 60, size: "A4" });
      doc.on("data", (c: Buffer) => chunks.push(c));

      const pdfBuf = await new Promise<Buffer>((resolve, reject) => {
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);
        slides.forEach((slide, i) => {
          if (i > 0) doc.addPage();
          doc.fontSize(9).font("Helvetica").fillColor("#888888")
            .text(`Slide ${i + 1} of ${slides.length}`, { align: "right" });
          doc.fillColor("#000000").moveDown(0.3);
          doc.fontSize(20).font("Helvetica-Bold").text(slide.title, { lineGap: 4 });
          doc.moveDown(0.4);
          const y = doc.y;
          doc.lineWidth(1).moveTo(60, y).lineTo(doc.page.width - 60, y).stroke("#cccccc");
          doc.y = y + 10;
          doc.fontSize(12).font("Helvetica");
          for (const line of slide.body) {
            if (line.trim()) doc.text(`\u2022  ${line}`, { indent: 10, lineGap: 4 });
          }
        });
        doc.end();
      });

      await sendPdf(res, pdfBuf, `${baseName}.pdf`);
    } catch (err) {
      apiError(res, 500, "CONVERSION_FAILED", err instanceof Error ? err.message : "Conversion failed");
    }
  }
});

// ─────────────────────────────────────────────────────────
// POST /tools/pptx-to-images
// LibreOffice headless → per-slide PNG → ZIP.
// Returns real pixel-accurate slide images, not text previews.
// ─────────────────────────────────────────────────────────
router.post("/tools/pptx-to-images", mediumRateLimit, upload.single("file"), guardDocument, async (req: Request, res: Response) => {
  if (!req.file) { apiError(res, 400, "NO_FILE", "No file uploaded"); return; }

  try {
    const slides = await convertPptxToImages(req.file.buffer);
    if (slides.length === 0) {
      apiError(res, 422, "CONVERSION_FAILED", "No slides generated. Make sure this is a valid .pptx file.");
      return;
    }

    const zipEntries: Record<string, Uint8Array> = {};
    for (const slide of slides) {
      zipEntries[slide.name] = new Uint8Array(slide.data);
    }
    const zipBuf = Buffer.from(zipSync(zipEntries, { level: 6 }));
    const baseName = (req.file.originalname ?? "presentation").replace(/\.pptx?$/i, "");

    res.set({
      "Content-Type": "application/zip",
      "Content-Disposition": buildContentDisposition(`${baseName}_slides.zip`, "zip"),
      "X-Slide-Count": String(slides.length),
      "Cache-Control": "no-store",
      "Access-Control-Expose-Headers": "X-Slide-Count",
    });
    res.send(zipBuf);
  } catch (err) {
    apiError(res, 500, "CONVERSION_FAILED", err instanceof Error ? err.message : "Conversion failed");
  }
});

export default router;
