import type { Request, Response } from "express";
import PDFDocument from "pdfkit";
import { isGotenbergHealthy, convertHtmlWithGotenberg } from "../../lib/gotenberg.js";
import { sanitizeWinAnsi } from "../../lib/pdf-text.js";
import { apiError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { buildContentDisposition } from "./convert-image.js";

export type PaperSize = "A4" | "Letter";
export type Orientation = "portrait" | "landscape";
export type MarginSize = "normal" | "compact" | "wide" | "none";
export type FontFamily = "Courier" | "Helvetica" | "TimesRoman";

export interface TxtToPdfOptions {
  paperSize?: PaperSize;
  orientation?: Orientation;
  margin?: MarginSize;
  fontFamily?: FontFamily;
  fontSize?: number;
  lineNumbers?: boolean;
}

export interface TextStats {
  characters: number;
  words: number;
  lines: number;
}

const MARGIN_MAP: Record<MarginSize, string> = {
  compact: "10mm",
  normal: "20mm",
  wide: "30mm",
  none: "0mm",
};

const FONT_MAP: Record<FontFamily, string> = {
  Courier: 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace',
  Helvetica: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  TimesRoman: '"Times New Roman", Times, Georgia, "DejaVu Serif", serif',
};

const PDFKIT_FONT_MAP: Record<FontFamily, string> = {
  Courier: "Courier",
  Helvetica: "Helvetica",
  TimesRoman: "Times-Roman",
};

export function buildPdfFilename(originalFilename?: string, isFr = false): string {
  if (!originalFilename || !originalFilename.trim()) {
    return isFr ? "texte-converti.pdf" : "document.pdf";
  }
  const trimmed = originalFilename.trim();
  const base = trimmed
    .replace(/\.[a-zA-Z0-9]+$/i, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .trim();
  return `${base || (isFr ? "texte-converti" : "document")}.pdf`;
}

export function computeTextStats(text: string): TextStats {
  const characters = text.length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  const words = (text.match(/\S+/g) || []).length;
  return { characters, words, lines };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildTextHtmlDocument(text: string, options: TxtToPdfOptions = {}): string {
  const paper = options.paperSize ?? "A4";
  const orient = options.orientation ?? "portrait";
  const marginKey = options.margin ?? "normal";
  const marginCss = MARGIN_MAP[marginKey] ?? "20mm";
  const fontKey = options.fontFamily ?? "Courier";
  const fontCss = FONT_MAP[fontKey] ?? FONT_MAP.Courier;
  const fontSize = options.fontSize ?? 11;
  const showLineNumbers = options.lineNumbers === true;

  let bodyContent = "";
  if (showLineNumbers) {
    const lines = text.split(/\r?\n/);
    bodyContent = `<div class="code-container">${lines
      .map((line) => `<div class="line">${escapeHtml(line) || "&nbsp;"}</div>`)
      .join("\n")}</div>`;
  } else {
    bodyContent = `<pre class="content">${escapeHtml(text)}</pre>`;
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page {
      size: ${paper} ${orient};
      margin: ${marginCss};
    }
    body {
      margin: 0;
      padding: 0;
      font-family: ${fontCss};
      font-size: ${fontSize}pt;
      line-height: 1.5;
      color: #111111;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    pre.content {
      white-space: pre-wrap;
      word-break: break-word;
      margin: 0;
      font-family: inherit;
      font-size: inherit;
      line-height: 1.5;
    }
    .code-container {
      counter-reset: line;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .line {
      counter-increment: line;
      display: flex;
      min-height: 1.4em;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .line::before {
      content: counter(line);
      display: inline-block;
      width: 3.5em;
      margin-right: 1.5em;
      color: #888888;
      text-align: right;
      user-select: none;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
${bodyContent}
</body>
</html>`;
}

export function textToPdfBufferPdfKit(text: string, options: TxtToPdfOptions = {}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const size = options.paperSize === "Letter" ? "LETTER" : "A4";
    const layout = options.orientation === "landscape" ? "landscape" : "portrait";
    const margin =
      options.margin === "compact" ? 28 : options.margin === "wide" ? 85 : options.margin === "none" ? 15 : 56;

    const doc = new PDFDocument({
      size,
      layout,
      margin,
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const fontName = PDFKIT_FONT_MAP[options.fontFamily ?? "Courier"] ?? "Courier";
    const fontSize = options.fontSize ?? 11;
    doc.font(fontName).fontSize(fontSize);

    const safeText = sanitizeWinAnsi(text);

    if (options.lineNumbers) {
      const lines = safeText.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const lineNum = String(i + 1).padStart(4, " ") + "  ";
        doc.text(lineNum + lines[i], { lineGap: 2 });
      }
    } else {
      doc.text(safeText, { lineGap: 2 });
    }

    doc.end();
  });
}

export async function convertTextToPdfBuffer(text: string, options: TxtToPdfOptions = {}): Promise<Buffer> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Empty text content provided");
  }

  const preparedHtml = buildTextHtmlDocument(text, options);

  if (await isGotenbergHealthy()) {
    try {
      return await convertHtmlWithGotenberg(preparedHtml, {
        printBackground: true,
        landscape: options.orientation === "landscape",
        preferCssPageSize: true,
      });
    } catch (err) {
      logger.warn({ err }, "Gotenberg Chromium conversion failed, falling back to PDFKit");
      return await textToPdfBufferPdfKit(text, options);
    }
  }

  return await textToPdfBufferPdfKit(text, options);
}

export async function handleTxtToPdf(req: Request, res: Response): Promise<void> {
  try {
    let text = "";
    let originalName: string | undefined;

    if (req.file) {
      if (req.file.size > 2_000_000) {
        apiError(res, 413, "FILE_TOO_LARGE", "Text document exceeds maximum allowed size of 2 MB");
        return;
      }

      originalName = req.file.originalname;
      const lower = (originalName ?? "").toLowerCase();
      const hasValidExt =
        lower.endsWith(".txt") ||
        lower.endsWith(".text") ||
        lower.endsWith(".log") ||
        lower.endsWith(".asc") ||
        lower.endsWith(".ini") ||
        lower.endsWith(".conf") ||
        lower.endsWith(".cfg");

      const hasValidMime =
        req.file.mimetype === "text/plain" ||
        req.file.mimetype.startsWith("text/") ||
        req.file.mimetype === "application/octet-stream" ||
        !req.file.mimetype;

      if (!hasValidExt || !hasValidMime) {
        apiError(res, 415, "INVALID_FILE_TYPE", "Only plain text documents (.txt, .text, .log, .conf) are supported");
        return;
      }

      text = req.file.buffer.toString("utf-8");
    } else if (req.body?.text !== undefined) {
      text = String(req.body.text);
    } else {
      apiError(res, 400, "MISSING_FILE", "Provide a file or text body field");
      return;
    }

    if (!text.trim()) {
      apiError(res, 400, "EMPTY_FILE", "Provided text content is empty");
      return;
    }

    if (Buffer.byteLength(text, "utf-8") > 2_000_000) {
      apiError(res, 413, "FILE_TOO_LARGE", "Text content exceeds maximum allowed size of 2 MB");
      return;
    }

    const options: TxtToPdfOptions = {
      paperSize: req.body?.paperSize === "Letter" ? "Letter" : "A4",
      orientation: req.body?.orientation === "landscape" ? "landscape" : "portrait",
      margin: ["compact", "wide", "none"].includes(req.body?.margin) ? req.body.margin : "normal",
      fontFamily: ["Helvetica", "TimesRoman"].includes(req.body?.fontFamily) ? req.body.fontFamily : "Courier",
      fontSize: [10, 11, 12, 14].includes(Number(req.body?.fontSize)) ? Number(req.body.fontSize) : 11,
      lineNumbers: req.body?.lineNumbers === "true" || req.body?.lineNumbers === true,
    };

    const pdfBuffer = await convertTextToPdfBuffer(text, options);
    const isFr = (req.headers?.["accept-language"] ?? "").toLowerCase().includes("fr");
    const filename = buildPdfFilename(originalName, isFr);
    const stats = computeTextStats(text);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", buildContentDisposition(filename, "pdf"));
    res.setHeader("X-Text-Characters", String(stats.characters));
    res.setHeader("X-Text-Words", String(stats.words));
    res.setHeader("X-Text-Lines", String(stats.lines));

    res.status(200).send(pdfBuffer);
  } catch (err) {
    logger.error({ err }, "TXT to PDF conversion failed");
    apiError(res, 500, "CONVERSION_FAILED", err instanceof Error ? err.message : "Conversion failed");
  }
}
