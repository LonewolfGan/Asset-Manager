import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDocxFilename,
  computeTextDocxStats,
  convertTextToDocxBuffer,
  handleTxtToDocx,
  type TxtToDocxOptions,
} from "./txt-to-docx-handler.js";

describe("TXT to DOCX High-Fidelity Engine & Handler (TDD RED)", () => {
  it("buildDocxFilename sanitizes filename and replaces extension with .docx", () => {
    assert.equal(buildDocxFilename("notes.txt"), "notes.docx");
    assert.equal(buildDocxFilename("server_access.log"), "server_access.docx");
    assert.equal(buildDocxFilename("archive/notes 2026.text"), "archive_notes_2026.docx");
    assert.equal(buildDocxFilename(undefined, true), "texte-converti.docx");
    assert.equal(buildDocxFilename(undefined, false), "document.docx");
  });

  it("computeTextDocxStats accurately counts characters, words, lines, and paragraphs", () => {
    const text = "Paragraphe un avec plusieurs mots.\n\nParagraphe deux avec encore plus de mots.\nTroisième ligne.";
    const stats = computeTextDocxStats(text);
    assert.equal(stats.characters, text.length);
    assert.equal(stats.lines, 4);
    assert.equal(stats.paragraphs, 2);
    assert.ok(stats.words > 10);
  });

  it("rejects empty or whitespace-only text with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await convertTextToDocxBuffer("   \n\t  ");
      },
      {
        message: /Empty text content/i,
      }
    );
  });

  it("converts plain text into a valid DOCX buffer (PK zip header signature)", async () => {
    const text = "Rapport Technique 2026\nOpérations de conversion validées avec succès.";
    const docxBuf = await convertTextToDocxBuffer(text, {
      fontFamily: "Calibri",
      fontSize: 11,
      lineSpacing: "1.15",
      margin: "normal",
    });

    assert.ok(Buffer.isBuffer(docxBuf), "Result must be a Buffer");
    assert.ok(docxBuf.length > 100, "DOCX buffer must be non-empty");
    // PK\x03\x04 zip magic signature
    assert.equal(docxBuf[0], 0x50);
    assert.equal(docxBuf[1], 0x4b);
    assert.equal(docxBuf[2], 0x03);
    assert.equal(docxBuf[3], 0x04);
  });

  it("converts text with French accents, diacritics and Unicode without corruption", async () => {
    const text = "Élévation de privilèges, cœur & mémoire, devis : 1 250,50 €.";
    const docxBuf = await convertTextToDocxBuffer(text, { fontFamily: "Arial" });
    assert.ok(Buffer.isBuffer(docxBuf));
    assert.equal(docxBuf[0], 0x50);
    assert.equal(docxBuf[1], 0x4b);
  });

  it("supports line numbers in generated DOCX output", async () => {
    const text = "Ligne 1\nLigne 2\nLigne 3";
    const docxBuf = await convertTextToDocxBuffer(text, {
      fontFamily: "Courier New",
      lineNumbers: true,
    });
    assert.ok(Buffer.isBuffer(docxBuf));
    assert.equal(docxBuf[0], 0x50);
    assert.equal(docxBuf[1], 0x4b);
  });

  it("handleTxtToDocx returns 400 when both file and text body are missing", async () => {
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

    await handleTxtToDocx(req, res);
    assert.equal(statusCode, 400);
    assert.equal(payload?.code, "MISSING_FILE");
  });

  it("handleTxtToDocx returns 415 when uploaded file is not a text document", async () => {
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

    await handleTxtToDocx(req, res);
    assert.equal(statusCode, 415);
    assert.equal(payload?.code, "INVALID_FILE_TYPE");
  });

  it("handleTxtToDocx returns 413 when text exceeds 2MB limit", async () => {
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

    await handleTxtToDocx(req, res);
    assert.equal(statusCode, 413);
    assert.equal(payload?.code, "FILE_TOO_LARGE");
  });

  it("handleTxtToDocx converts uploaded text file and sets RFC 5987 headers", async () => {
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
        fontFamily: "Calibri",
        fontSize: "11",
        lineSpacing: "1.15",
        margin: "normal",
        lineNumbers: "true",
      },
      headers: {
        "accept-language": "fr-FR",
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

    await handleTxtToDocx(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(
      headers["content-type"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    assert.ok(headers["content-disposition"]?.includes("journal-2026.docx"));
    assert.ok(headers["x-text-characters"]);
    assert.ok(headers["x-text-words"]);
    assert.ok(headers["x-text-lines"]);
    assert.ok(headers["x-text-paragraphs"]);
  });

  it("handleTxtToDocx converts pasted text body and returns docx", async () => {
    const headers: Record<string, string> = {};
    let statusCode = 0;
    let sentBuffer: Buffer | null = null;

    const req = {
      file: undefined,
      body: {
        text: "Note rapide de réunion\nAction : Valider le sprint 6.",
        fontFamily: "Arial",
      },
      headers: {},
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

    await handleTxtToDocx(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(
      headers["content-type"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    assert.ok(headers["content-disposition"]?.includes(".docx"));
  });
});
