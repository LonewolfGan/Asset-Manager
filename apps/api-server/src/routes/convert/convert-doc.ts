import { Router, type IRouter } from "express";
import { apiError } from "../../lib/errors.js";
import mammoth from "mammoth";
import { upload, guardDocument } from "../../middlewares/upload.js";
import { buildContentDisposition } from "./convert-image.js";
import { defaultRateLimit, mediumRateLimit } from "../../middlewares/rateLimit.js";
import { guardSinglePdf, guardMultiPdf } from "../pdf/guards.js";
import { handlePdfToWord } from "./pdf-to-word-handler.js";
import { handlePdfToExcel } from "./pdf-to-excel-handler.js";
import { handlePdfToPptx } from "./pdf-to-pptx-handler.js";
import { handlePdfToHtml } from "./pdf-to-html-handler.js";
import { handlePdfToText } from "./pdf-to-text-handler.js";
import { handlePdfToMarkdown } from "./pdf-to-markdown-handler.js";
import { handlePdfToEpub } from "./pdf-to-epub-handler.js";
import { handlePdfToPdfa } from "./pdf-to-pdfa-handler.js";
import { handlePdfMetadata } from "./pdf-metadata-handler.js";
import { handlePdfCompress } from "./pdf-compress-handler.js";
import { handlePdfMerge } from "./pdf-merge-handler.js";
import { handlePdfSplit } from "./pdf-split-handler.js";
import { handlePdfRotate } from "./pdf-rotate-handler.js";
import { handlePdfProtect } from "./pdf-protect-handler.js";
import { handlePdfUnlock } from "./pdf-unlock-handler.js";
import { handlePdfWatermark } from "./pdf-watermark-handler.js";
import { handlePdfPageNumbers } from "./pdf-page-numbers-handler.js";
import { handleWordToPdf } from "./word-to-pdf-handler.js";
import { handleWordToText } from "./word-to-text-handler.js";
import { handleWordToMarkdown } from "./word-to-markdown-handler.js";
import { handleWordToHtml } from "./word-to-html-handler.js";
import { handleWordToEpub } from "./word-to-epub-handler.js";
import { handleExcelToPdf } from "./excel-to-pdf-handler.js";
import { handleExcelToCsv } from "./excel-to-csv-handler.js";
import { handleCsvToExcel } from "./csv-to-excel-handler.js";
import { handleCsvToJson } from "./csv-to-json-handler.js";
import { handleJsonToCsv } from "./json-to-csv-handler.js";
import { handleHtmlToMarkdown } from "./html-to-markdown-handler.js";
import { handleMarkdownToDocx } from "./markdown-to-docx-handler.js";
import { handleMarkdownToPdf } from "./markdown-to-pdf-handler.js";
import { handleHtmlToPdf } from "./html-to-pdf-handler.js";
import { handleTxtToPdf } from "./txt-to-pdf-handler.js";
import { handleTxtToDocx } from "./txt-to-docx-handler.js";
import { handleOdtToPdf } from "./odt-to-pdf-handler.js";
import { handlePdfToOdt } from "./pdf-to-odt-handler.js";
import { handleRtfToPdf } from "./rtf-to-pdf-handler.js";
import { handlePdfToRtf } from "./pdf-to-rtf-handler.js";
import { handleHtmlToWord } from "./html-to-word-handler.js";
import { handleEpubToPdf } from "./epub-to-pdf-handler.js";
import { handleEpubToWord } from "./epub-to-word-handler.js";
import { handlePptxToPdf } from "./pptx-to-pdf-handler.js";
import { handlePptxToImages } from "./pptx-to-images-handler.js";

const router: IRouter = Router();

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-text (High-Fidelity Engine via PyMuPDF 2.0 & OCR)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-text", mediumRateLimit, upload.single("file"), guardDocument, handlePdfToText);

// ─────────────────────────────────────────────────────────
// POST /convert/docx-to-html & /convert/word-to-html (High-Fidelity HTML5 Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/docx-to-html", mediumRateLimit, upload.single("file"), guardDocument, handleWordToHtml);
router.post("/convert/word-to-html", mediumRateLimit, upload.single("file"), guardDocument, handleWordToHtml);

// ─────────────────────────────────────────────────────────
// POST /convert/docx-to-epub & /convert/word-to-epub (High-Fidelity EPUB 3 Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/docx-to-epub", mediumRateLimit, upload.single("file"), guardDocument, handleWordToEpub);
router.post("/convert/word-to-epub", mediumRateLimit, upload.single("file"), guardDocument, handleWordToEpub);

// ─────────────────────────────────────────────────────────
// POST /convert/xlsx-to-pdf & /convert/excel-to-pdf (High-Fidelity Vector Calc Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/xlsx-to-pdf", mediumRateLimit, upload.single("file"), guardDocument, handleExcelToPdf);
router.post("/convert/excel-to-pdf", mediumRateLimit, upload.single("file"), guardDocument, handleExcelToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/xlsx-to-csv & /convert/excel-to-csv (High-Fidelity Delimited Data Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/xlsx-to-csv", mediumRateLimit, upload.single("file"), guardDocument, handleExcelToCsv);
router.post("/convert/excel-to-csv", mediumRateLimit, upload.single("file"), guardDocument, handleExcelToCsv);

// ─────────────────────────────────────────────────────────
// POST /convert/csv-to-excel & /convert/csv-to-xlsx (High-Fidelity Delimited to OOXML Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/csv-to-excel", mediumRateLimit, upload.single("file"), handleCsvToExcel);
router.post("/convert/csv-to-xlsx", mediumRateLimit, upload.single("file"), handleCsvToExcel);

// ─────────────────────────────────────────────────────────
// POST /convert/csv-to-json (High-Fidelity Delimited to JSON Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/csv-to-json", mediumRateLimit, upload.single("file"), handleCsvToJson);

// ─────────────────────────────────────────────────────────
// POST /convert/json-to-csv (High-Fidelity JSON to Delimited CSV Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/json-to-csv", mediumRateLimit, upload.single("file"), handleJsonToCsv);

// ─────────────────────────────────────────────────────────
// POST /convert/html-to-markdown (High-Fidelity HTML to GFM Markdown Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/html-to-markdown", mediumRateLimit, upload.single("file"), handleHtmlToMarkdown);

// ─────────────────────────────────────────────────────────
// POST /convert/markdown-to-docx (High-Fidelity Markdown to OOXML Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/markdown-to-docx", mediumRateLimit, upload.single("file"), handleMarkdownToDocx);

// ─────────────────────────────────────────────────────────
// POST /convert/markdown-to-pdf (High-Fidelity Markdown to PDF Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/markdown-to-pdf", mediumRateLimit, upload.single("file"), handleMarkdownToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/html-to-pdf (High-Fidelity HTML to PDF Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/html-to-pdf", mediumRateLimit, upload.single("file"), handleHtmlToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/docx-to-text & /convert/word-to-text (High-Fidelity Engine with BOM & Table Integrity)
// ─────────────────────────────────────────────────────────
router.post("/convert/docx-to-text", mediumRateLimit, upload.single("file"), guardDocument, handleWordToText);
router.post("/convert/word-to-text", mediumRateLimit, upload.single("file"), guardDocument, handleWordToText);

// ─────────────────────────────────────────────────────────
// POST /convert/docx-to-markdown & /convert/word-to-markdown (High-Fidelity GFM Table Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/docx-to-markdown", mediumRateLimit, upload.single("file"), guardDocument, handleWordToMarkdown);
router.post("/convert/word-to-markdown", mediumRateLimit, upload.single("file"), guardDocument, handleWordToMarkdown);

// ─────────────────────────────────────────────────────────
// POST /convert/txt-to-pdf & /convert/text-to-pdf (High-Fidelity Plain Text to PDF Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/txt-to-pdf", mediumRateLimit, upload.single("file"), handleTxtToPdf);
router.post("/convert/text-to-pdf", mediumRateLimit, upload.single("file"), handleTxtToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/txt-to-docx & /convert/text-to-docx (High-Fidelity Plain Text to Word Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/txt-to-docx", mediumRateLimit, upload.single("file"), handleTxtToDocx);
router.post("/convert/text-to-docx", mediumRateLimit, upload.single("file"), handleTxtToDocx);

// ─────────────────────────────────────────────────────────
// POST /convert/odt-to-pdf (High-Fidelity OpenDocument to PDF Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/odt-to-pdf", mediumRateLimit, upload.single("file"), handleOdtToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-odt (High-Fidelity PDF to OpenDocument Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-odt", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfToOdt);

// ─────────────────────────────────────────────────────────
// POST /convert/rtf-to-pdf (High-Fidelity Rich Text Format to PDF Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/rtf-to-pdf", mediumRateLimit, upload.single("file"), handleRtfToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-rtf (High-Fidelity PDF to Rich Text Format Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-rtf", mediumRateLimit, upload.single("file"), guardSinglePdf, handlePdfToRtf);

// ─────────────────────────────────────────────────────────
// POST /convert/html-to-word & /convert/html-to-docx (High-Fidelity HTML to Word Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/html-to-word", mediumRateLimit, upload.single("file"), handleHtmlToWord);
router.post("/convert/html-to-docx", mediumRateLimit, upload.single("file"), handleHtmlToWord);

// ─────────────────────────────────────────────────────────
// POST /convert/epub-to-pdf (High-Fidelity EPUB to PDF Engine via PyMuPDF 2.0)
// ─────────────────────────────────────────────────────────
router.post("/convert/epub-to-pdf", mediumRateLimit, upload.single("file"), handleEpubToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/epub-to-word & /convert/epub-to-docx (High-Fidelity EPUB to Word Engine)
// ─────────────────────────────────────────────────────────
router.post("/convert/epub-to-word", mediumRateLimit, upload.single("file"), handleEpubToWord);
router.post("/convert/epub-to-docx", mediumRateLimit, upload.single("file"), handleEpubToWord);

// ─────────────────────────────────────────────────────────
// POST /convert/pptx-to-pdf, /convert/ppt-to-pdf, /convert/powerpoint-to-pdf
// ─────────────────────────────────────────────────────────
router.post("/convert/pptx-to-pdf", mediumRateLimit, upload.single("file"), handlePptxToPdf);
router.post("/convert/ppt-to-pdf", mediumRateLimit, upload.single("file"), handlePptxToPdf);
router.post("/convert/powerpoint-to-pdf", mediumRateLimit, upload.single("file"), handlePptxToPdf);

// ─────────────────────────────────────────────────────────
// POST /convert/pptx-to-images & /convert/ppt-to-images (High-Fidelity PPTX to Slide Images ZIP)
// ─────────────────────────────────────────────────────────
router.post("/convert/pptx-to-images", mediumRateLimit, upload.single("file"), handlePptxToImages);
router.post("/convert/ppt-to-images", mediumRateLimit, upload.single("file"), handlePptxToImages);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-word (High-Fidelity Engine via pdf2docx)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-word", mediumRateLimit, upload.single("file"), guardDocument, handlePdfToWord);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-excel (High-Fidelity Engine via PyMuPDF 2.0 & openpyxl)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-excel", mediumRateLimit, upload.single("file"), guardDocument, handlePdfToExcel);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-pptx (High-Fidelity Engine via PyMuPDF 2.0 & python-pptx)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-pptx", mediumRateLimit, upload.single("file"), guardDocument, handlePdfToPptx);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-html (High-Fidelity Engine via PyMuPDF 2.0 SVG Container)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-html", mediumRateLimit, upload.single("file"), guardDocument, handlePdfToHtml);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-markdown (High-Fidelity Engine via PyMuPDF4LLM 2.0)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-markdown", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfToMarkdown);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-epub (High-Fidelity Engine via PyMuPDF 2.0 + EPUB3 Builder)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-epub", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfToEpub);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-to-pdfa (High-Fidelity Engine via Ghostscript 10 under ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-to-pdfa", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfToPdfa);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-metadata (High-Fidelity Engine via pdf-lib & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-metadata", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfMetadata);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-compress (High-Fidelity Engine via Ghostscript 10 under ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-compress", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfCompress);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-merge (High-Fidelity Engine via QPDF & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-merge", defaultRateLimit, upload.array("files", 20), guardMultiPdf, handlePdfMerge);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-split (High-Fidelity Engine via pdf-lib & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-split", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfSplit);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-rotate (High-Fidelity Engine via pdf-lib/qpdf & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-rotate", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfRotate);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-protect (High-Fidelity Engine via QPDF AES-256 & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-protect", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfProtect);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-unlock (High-Fidelity Engine via QPDF Decryption & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-unlock", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfUnlock);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-watermark (High-Fidelity Engine via pdf-lib & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-watermark", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfWatermark);

// ─────────────────────────────────────────────────────────
// POST /convert/pdf-page-numbers (High-Fidelity Engine via pdf-lib & ProcessPool)
// ─────────────────────────────────────────────────────────
router.post("/convert/pdf-page-numbers", defaultRateLimit, upload.single("file"), guardSinglePdf, handlePdfPageNumbers);

// ─────────────────────────────────────────────────────────
// POST /convert/word-to-pdf (High-Fidelity Engine via ProcessPool & LibreOffice/Gotenberg)
// ─────────────────────────────────────────────────────────
router.post("/convert/word-to-pdf", mediumRateLimit, upload.single("file"), guardDocument, handleWordToPdf);

export default router;
