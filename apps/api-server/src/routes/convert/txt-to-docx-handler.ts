import type { Request, Response } from "express";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { apiError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { buildContentDisposition } from "./convert-image.js";

export type FontFamily = "Calibri" | "Arial" | "Times New Roman" | "Courier New";
export type FontSize = 10 | 11 | 12 | 14;
export type LineSpacing = "single" | "1.15" | "1.5" | "double";
export type MarginSize = "normal" | "compact" | "wide";

export interface TxtToDocxOptions {
  fontFamily?: FontFamily;
  fontSize?: FontSize | number;
  lineSpacing?: LineSpacing;
  margin?: MarginSize;
  lineNumbers?: boolean;
}

export interface TextDocxStats {
  characters: number;
  words: number;
  lines: number;
  paragraphs: number;
}

const FONT_MAP: Record<FontFamily, string> = {
  Calibri: "Calibri",
  Arial: "Arial",
  "Times New Roman": "Times New Roman",
  "Courier New": "Courier New",
};

const LINE_SPACING_MAP: Record<LineSpacing, number> = {
  single: 240,
  "1.15": 276,
  "1.5": 360,
  double: 480,
};

const MARGIN_MAP: Record<MarginSize, number> = {
  compact: 720, // 0.5 inch / 12.7 mm
  normal: 1440, // 1.0 inch / 25.4 mm
  wide: 2160, // 1.5 inch / 38.1 mm
};

export function buildDocxFilename(originalFilename?: string, isFr = false): string {
  if (!originalFilename || !originalFilename.trim()) {
    return isFr ? "texte-converti.docx" : "document.docx";
  }
  const trimmed = originalFilename.trim();
  const base = trimmed
    .replace(/\.[a-zA-Z0-9]+$/i, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .trim();
  return `${base || (isFr ? "texte-converti" : "document")}.docx`;
}

export function computeTextDocxStats(text: string): TextDocxStats {
  const characters = text.length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  const words = (text.match(/\S+/g) || []).length;
  const paragraphs = text
    .split(/\r?\n\s*\r?\n/)
    .filter((p) => p.trim().length > 0).length;

  return { characters, words, lines, paragraphs: paragraphs || (characters > 0 ? 1 : 0) };
}

export async function convertTextToDocxBuffer(
  text: string,
  options: TxtToDocxOptions = {}
): Promise<Buffer> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Empty text content provided");
  }

  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rawLines = normalized.split("\n");

  const font = FONT_MAP[options.fontFamily ?? "Calibri"] ?? "Calibri";
  const sizeHalfPoints = (options.fontSize ? Number(options.fontSize) : 11) * 2;
  const lineSpacingDxa = LINE_SPACING_MAP[options.lineSpacing ?? "1.15"] ?? 276;
  const marginTwips = MARGIN_MAP[options.margin ?? "normal"] ?? 1440;
  const showLineNumbers = options.lineNumbers === true;

  const docParagraphs: Paragraph[] = rawLines.map((line, index) => {
    const textRuns: TextRun[] = [];

    if (showLineNumbers) {
      const lineNumStr = String(index + 1).padStart(4, " ") + "  ";
      textRuns.push(
        new TextRun({
          text: lineNumStr,
          font: "Courier New",
          size: Math.max(16, sizeHalfPoints - 2),
          color: "888888",
        })
      );
    }

    textRuns.push(
      new TextRun({
        text: line || " ",
        font,
        size: sizeHalfPoints,
        color: "111111",
      })
    );

    return new Paragraph({
      children: textRuns,
      spacing: {
        after: 100,
        line: lineSpacingDxa,
      },
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
              right: marginTwips,
            },
          },
        },
        children: docParagraphs,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

export async function handleTxtToDocx(req: Request, res: Response): Promise<void> {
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

    const options: TxtToDocxOptions = {
      fontFamily: ["Calibri", "Arial", "Times New Roman", "Courier New"].includes(req.body?.fontFamily)
        ? req.body.fontFamily
        : "Calibri",
      fontSize: [10, 11, 12, 14].includes(Number(req.body?.fontSize)) ? Number(req.body.fontSize) : 11,
      lineSpacing: ["single", "1.15", "1.5", "double"].includes(req.body?.lineSpacing)
        ? req.body.lineSpacing
        : "1.15",
      margin: ["compact", "wide", "normal"].includes(req.body?.margin) ? req.body.margin : "normal",
      lineNumbers: req.body?.lineNumbers === "true" || req.body?.lineNumbers === true,
    };

    const docxBuffer = await convertTextToDocxBuffer(text, options);
    const isFr = (req.headers?.["accept-language"] ?? "").toLowerCase().includes("fr");
    const filename = buildDocxFilename(originalName, isFr);
    const stats = computeTextDocxStats(text);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", buildContentDisposition(filename, "docx"));
    res.setHeader("X-Text-Characters", String(stats.characters));
    res.setHeader("X-Text-Words", String(stats.words));
    res.setHeader("X-Text-Lines", String(stats.lines));
    res.setHeader("X-Text-Paragraphs", String(stats.paragraphs));

    res.status(200).send(docxBuffer);
  } catch (err) {
    logger.error({ err }, "TXT to DOCX conversion failed");
    apiError(res, 500, "CONVERSION_FAILED", err instanceof Error ? err.message : "Conversion failed");
  }
}
