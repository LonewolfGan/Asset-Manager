import type { Request, Response } from "express";
import { isGotenbergHealthy, convertHtmlWithGotenberg } from "../../lib/gotenberg.js";
import { htmlToPdfBuffer } from "../../lib/html-to-pdf.js";
import { apiError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { buildContentDisposition } from "./convert-image.js";

export type PaperSize = "A4" | "Letter";
export type Orientation = "portrait" | "landscape";
export type MarginSize = "normal" | "compact" | "wide" | "none";

export interface HtmlToPdfOptions {
  paperSize?: PaperSize;
  orientation?: Orientation;
  margin?: MarginSize;
  printBackground?: boolean;
}

export interface HtmlStats {
  characters: number;
  tags: number;
  title?: string;
}

const MARGIN_MAP: Record<MarginSize, string> = {
  compact: "10mm",
  normal: "20mm",
  wide: "30mm",
  none: "0mm",
};

export function extractHtmlTitle(html: string): string | undefined {
  const match = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!match || !match[1]) return undefined;
  const rawTitle = match[1].replace(/<[^>]+>/g, "").trim();
  return rawTitle.length > 0 ? rawTitle : undefined;
}

export function buildPdfFilename(originalFilename?: string, htmlContent?: string): string {
  const title = htmlContent ? extractHtmlTitle(htmlContent) : undefined;
  const isGeneric = !originalFilename || /^(webpage|document|index|untitled|snippet)\.(html?|xhtml)$/i.test(originalFilename.trim());

  if (isGeneric && title) {
    const slug = title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    if (slug) return `${slug}.pdf`;
  }

  if (originalFilename) {
    const base = originalFilename
      .replace(/\.(html?|xhtml)$/i, "")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/_+/g, "_")
      .trim();
    return `${base || "webpage"}.pdf`;
  }

  return "webpage.pdf";
}

export function computeHtmlStats(html: string): HtmlStats {
  const tagsMatch = html.match(/<[a-zA-Z0-9-]+/g);
  return {
    characters: html.length,
    tags: tagsMatch ? tagsMatch.length : 0,
    title: extractHtmlTitle(html),
  };
}

export function buildPrintHtmlDocument(html: string, options: HtmlToPdfOptions): string {
  const paper = options.paperSize ?? "A4";
  const orient = options.orientation ?? "portrait";
  const marginKey = options.margin ?? "normal";
  const marginCss = MARGIN_MAP[marginKey] ?? "20mm";
  const printBg = options.printBackground !== false;

  // Strip harmful script tags for security
  const safeHtml = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");

  const printStyle = `
    <style>
      @page {
        size: ${paper} ${orient};
        margin: ${marginCss};
      }
      ${
        printBg
          ? `@media print {
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }`
          : ""
      }
      body {
        margin: 0;
        padding: 0;
      }
    </style>
  `;

  if (/<head\b[^>]*>/i.test(safeHtml)) {
    return safeHtml.replace(/<head\b[^>]*>/i, (match) => `${match}${printStyle}`);
  }

  if (/<html\b[^>]*>/i.test(safeHtml)) {
    return safeHtml.replace(/<html\b[^>]*>/i, (match) => `${match}<head>${printStyle}</head>`);
  }

  return `<!DOCTYPE html><html><head><meta charset="utf-8">${printStyle}</head><body>${safeHtml}</body></html>`;
}

export async function convertHtmlToPdfBuffer(html: string, options: HtmlToPdfOptions = {}): Promise<Buffer> {
  const trimmed = html.trim();
  if (!trimmed) {
    throw new Error("Empty HTML content provided");
  }

  const preparedHtml = buildPrintHtmlDocument(trimmed, options);

  if (await isGotenbergHealthy()) {
    try {
      return await convertHtmlWithGotenberg(preparedHtml, {
        printBackground: options.printBackground !== false,
        landscape: options.orientation === "landscape",
        preferCssPageSize: true,
      });
    } catch (err) {
      logger.warn({ err }, "Gotenberg Chromium conversion failed, falling back to PDFKit");
      return await htmlToPdfBuffer(preparedHtml);
    }
  }

  return await htmlToPdfBuffer(preparedHtml);
}

export async function handleHtmlToPdf(req: Request, res: Response): Promise<void> {
  try {
    let html = "";
    let originalName: string | undefined;

    if (req.file) {
      if (req.file.size > 2_000_000) {
        apiError(res, 413, "FILE_TOO_LARGE", "HTML content exceeds maximum allowed size of 2 MB");
        return;
      }

      originalName = req.file.originalname;
      const lower = (originalName ?? "").toLowerCase();
      const hasValidExt = lower.endsWith(".html") || lower.endsWith(".htm") || lower.endsWith(".xhtml");
      const hasValidMime =
        req.file.mimetype === "text/html" ||
        req.file.mimetype === "application/xhtml+xml" ||
        req.file.mimetype === "text/plain" ||
        !req.file.mimetype;

      if (!hasValidExt || !hasValidMime) {
        apiError(res, 415, "INVALID_FILE_TYPE", "Only HTML documents (.html, .htm, .xhtml) are supported");
        return;
      }

      html = req.file.buffer.toString("utf-8");
    } else if (req.body?.html !== undefined) {
      html = String(req.body.html);
    } else {
      apiError(res, 400, "MISSING_FILE", "Provide a file or html body field");
      return;
    }

    if (!html.trim()) {
      apiError(res, 400, "EMPTY_FILE", "Provided HTML content is empty");
      return;
    }

    if (html.length > 2_000_000) {
      apiError(res, 413, "FILE_TOO_LARGE", "HTML content exceeds maximum allowed size of 2 MB");
      return;
    }

    const options: HtmlToPdfOptions = {
      paperSize: req.body?.paperSize === "Letter" ? "Letter" : "A4",
      orientation: req.body?.orientation === "landscape" ? "landscape" : "portrait",
      margin: ["compact", "wide", "none"].includes(req.body?.margin) ? req.body.margin : "normal",
      printBackground: req.body?.printBackground !== "false" && req.body?.printBackground !== false,
    };

    const pdfBuffer = await convertHtmlToPdfBuffer(html, options);
    const filename = buildPdfFilename(originalName, html);
    const stats = computeHtmlStats(html);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", buildContentDisposition(filename, "pdf"));
    res.setHeader("X-Html-Characters", String(stats.characters));
    res.setHeader("X-Html-Tags", String(stats.tags));
    if (stats.title) {
      res.setHeader("X-Html-Title", encodeURIComponent(stats.title));
    }

    res.status(200).send(pdfBuffer);
  } catch (err) {
    logger.error({ err }, "HTML to PDF conversion failed");
    apiError(res, 500, "CONVERSION_FAILED", err instanceof Error ? err.message : "Conversion failed");
  }
}
