import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildPdfFilename,
  computeTextStats,
  escapeHtml,
  buildTextHtmlDocument,
  convertTextToPdfBuffer,
  textToPdfBufferPdfKit,
  handleTxtToPdf,
  type TxtToPdfOptions,
} from "./txt-to-pdf-handler.js";

describe("TXT to PDF High-Fidelity Engine & Handler (TDD RED)", () => {
  it("buildPdfFilename sanitizes filename and replaces extension with .pdf", () => {
    assert.equal(buildPdfFilename("notes.txt"), "notes.pdf");
    assert.equal(buildPdfFilename("server_access.log"), "server_access.pdf");
    assert.equal(buildPdfFilename("archive/notes 2026.text"), "archive_notes_2026.pdf");
    assert.equal(buildPdfFilename(undefined, true), "texte-converti.pdf");
    assert.equal(buildPdfFilename(undefined, false), "document.pdf");
  });

  it("computeTextStats accurately counts characters, words, and lines", () => {
    const text = "Ligne une avec des mots.\nLigne deux avec plus de mots.\nTroisième ligne.";
    const stats = computeTextStats(text);
    assert.equal(stats.characters, text.length);
    assert.equal(stats.lines, 3);
    assert.equal(stats.words, 13);
  });

  it("escapeHtml escapes HTML special characters preventing injection", () => {
    const raw = "<script>alert('xss & dangerous');</script> \"quotes\"";
    const escaped = escapeHtml(raw);
    assert.ok(!escaped.includes("<script>"));
    assert.ok(escaped.includes("&lt;script&gt;"));
    assert.ok(escaped.includes("&amp;"));
    assert.ok(escaped.includes("&quot;"));
  });

  it("buildTextHtmlDocument embeds CSS @page rules, font family and margins", () => {
    const raw = "Rapport Technique\nVersion 1.0";
    const options: TxtToPdfOptions = {
      fontFamily: "Courier",
      fontSize: 12,
      paperSize: "A4",
      orientation: "portrait",
      margin: "normal",
      lineNumbers: false,
    };
    const html = buildTextHtmlDocument(raw, options);
    assert.ok(html.includes("@page {"));
    assert.ok(html.includes("size: A4 portrait"));
    assert.ok(html.includes("margin: 20mm"));
    assert.ok(html.includes("font-family: ui-monospace") || html.includes("monospace"));
    assert.ok(html.includes("font-size: 12pt"));
    assert.ok(html.includes("Rapport Technique"));
  });

  it("buildTextHtmlDocument supports line numbers when requested", () => {
    const raw = "Première ligne\nDeuxième ligne\nTroisième ligne";
    const html = buildTextHtmlDocument(raw, { lineNumbers: true });
    assert.ok(html.includes("counter-increment") || html.includes("class=\"line\""));
    assert.ok(html.includes("Première ligne"));
    assert.ok(html.includes("Troisième ligne"));
  });

  it("rejects empty or whitespace-only text with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await convertTextToPdfBuffer("   \n\t  ");
      },
      {
        message: /Empty text content/i,
      }
    );
  });

  it("converts plain text into a valid PDF buffer (%PDF signature)", async () => {
    const text = "Journal des événements système\n[INFO] 2026-11-19 Serveur initialisé avec succès.";
    const pdfBuf = await convertTextToPdfBuffer(text, { fontFamily: "Courier", fontSize: 11 });
    assert.ok(Buffer.isBuffer(pdfBuf), "Result must be a Buffer");
    assert.ok(pdfBuf.length > 50, "PDF buffer must be non-empty");
    assert.equal(pdfBuf.subarray(0, 4).toString("ascii"), "%PDF", "PDF must begin with %PDF magic bytes");
  });

  it("converts text with French accents and Unicode without corruption", async () => {
    const text = "Élévation de privilèges, cœur & mémoire, devis : 1 250,50 €.";
    const pdfBuf = await convertTextToPdfBuffer(text, { fontFamily: "Helvetica" });
    assert.ok(Buffer.isBuffer(pdfBuf));
    assert.equal(pdfBuf.subarray(0, 4).toString("ascii"), "%PDF");
  });

  it("textToPdfBufferPdfKit handles emojis and non-WinAnsi gracefully", async () => {
    const text = "Message: Bonjour 🚀 世界, Привет мир!";
    const buf = await textToPdfBufferPdfKit(text, { fontFamily: "Courier" });
    assert.ok(Buffer.isBuffer(buf));
    assert.equal(buf.subarray(0, 4).toString("ascii"), "%PDF");
  });

  it("handleTxtToPdf returns 400 when both file and text body are missing", async () => {
    let statusCode = 0;
    let payload: any = null;
    const req = { body: {}, file: undefined } as any;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        payload = data;
        return this;
      },
      setHeader() {},
    } as any;

    await handleTxtToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.equal(payload?.code, "MISSING_FILE");
  });

  it("handleTxtToPdf returns 415 when uploaded file is not a text document", async () => {
    let statusCode = 0;
    let payload: any = null;
    const req = {
      file: {
        originalname: "archive.zip",
        mimetype: "application/zip",
        size: 1000,
        buffer: Buffer.from("PK binary"),
      },
      body: {},
    } as any;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        payload = data;
        return this;
      },
      setHeader() {},
    } as any;

    await handleTxtToPdf(req, res);
    assert.equal(statusCode, 415);
    assert.equal(payload?.code, "INVALID_FILE_TYPE");
  });

  it("handleTxtToPdf returns 413 when text exceeds 2MB limit", async () => {
    let statusCode = 0;
    let payload: any = null;
    const req = {
      file: {
        originalname: "huge.txt",
        mimetype: "text/plain",
        size: 2_000_500,
        buffer: Buffer.from("a"),
      },
      body: {},
    } as any;
    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        payload = data;
        return this;
      },
      setHeader() {},
    } as any;

    await handleTxtToPdf(req, res);
    assert.equal(statusCode, 413);
    assert.equal(payload?.code, "FILE_TOO_LARGE");
  });

  it("handleTxtToPdf converts uploaded text file and sets RFC 5987 headers", async () => {
    const headers: Record<string, string> = {};
    let statusCode = 0;
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: "journal-2026.txt",
        mimetype: "text/plain",
        size: 50,
        buffer: Buffer.from("Ligne 1 : Démarrage\nLigne 2 : Prêt"),
      },
      body: {
        fontFamily: "Courier",
        fontSize: "11",
        lineNumbers: "true",
      },
    } as any;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = String(value);
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    } as any;

    await handleTxtToPdf(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(headers["content-type"], "application/pdf");
    assert.ok(headers["content-disposition"]?.includes("journal-2026.pdf"));
    assert.ok(headers["x-text-characters"]);
    assert.ok(headers["x-text-words"]);
    assert.ok(headers["x-text-lines"]);
  });

  it("handleTxtToPdf converts pasted text body and returns pdf", async () => {
    const headers: Record<string, string> = {};
    let statusCode = 0;
    let sentBuffer: Buffer | null = null;

    const req = {
      file: undefined,
      body: {
        text: "Note rapide de réunion\nAction : Valider le sprint 6.",
        fontFamily: "Helvetica",
        orientation: "landscape",
      },
    } as any;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = String(value);
        return this;
      },
      send(buf: Buffer) {
        sentBuffer = buf;
        return this;
      },
    } as any;

    await handleTxtToPdf(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(headers["content-type"], "application/pdf");
    assert.ok(headers["content-disposition"]?.includes(".pdf"));
  });
});
