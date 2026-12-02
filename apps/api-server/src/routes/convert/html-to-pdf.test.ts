import { describe, it } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import {
  buildPdfFilename,
  computeHtmlStats,
  buildPrintHtmlDocument,
  convertHtmlToPdfBuffer,
  handleHtmlToPdf,
  type HtmlToPdfOptions,
} from "./html-to-pdf-handler.js";

describe("HTML to PDF High-Fidelity Engine & Handler (TDD RED)", () => {
  it("buildPdfFilename sanitizes filename and replaces extension with .pdf", () => {
    assert.equal(buildPdfFilename("index.html"), "index.pdf");
    assert.equal(buildPdfFilename("invoice-2026.htm"), "invoice-2026.pdf");
    assert.equal(buildPdfFilename("report/annual*2026.xhtml"), "report_annual_2026.pdf");
  });

  it("buildPdfFilename extracts title from HTML when filename is missing or generic", () => {
    const htmlWithTitle = "<!DOCTYPE html><html><head><title>Bilan Financier 2026</title></head><body><h1>Hello</h1></body></html>";
    assert.equal(buildPdfFilename(undefined, htmlWithTitle), "bilan-financier-2026.pdf");
    assert.equal(buildPdfFilename("webpage.html", htmlWithTitle), "bilan-financier-2026.pdf");
    assert.equal(buildPdfFilename(undefined, "<p>No title</p>"), "webpage.pdf");
  });

  it("computeHtmlStats accurately counts characters, tags, and extracts title", () => {
    const html = "<!DOCTYPE html><html><head><title>My Page</title></head><body><header><h1>Header</h1></header><main><p>Paragraph</p></main></body></html>";
    const stats = computeHtmlStats(html);
    assert.equal(stats.title, "My Page");
    assert.equal(stats.characters, html.length);
    assert.ok(stats.tags >= 8, `Expected at least 8 tags, got ${stats.tags}`);
  });

  it("buildPrintHtmlDocument embeds CSS @page rules and print-color-adjust", () => {
    const rawHtml = "<h1>Facture</h1><p>Montant: 500 €</p>";
    const options: HtmlToPdfOptions = {
      paperSize: "A4",
      orientation: "portrait",
      margin: "normal",
      printBackground: true,
    };
    const doc = buildPrintHtmlDocument(rawHtml, options);
    assert.ok(doc.includes("@page {"), "Should include @page CSS rule");
    assert.ok(doc.includes("size: A4 portrait"), "Should include paper size and orientation");
    assert.ok(doc.includes("margin: 20mm"), "Should include 20mm margin for normal");
    assert.ok(doc.includes("print-color-adjust: exact"), "Should enforce background graphics");
    assert.ok(doc.includes("Facture"), "Should preserve body content");
  });

  it("buildPrintHtmlDocument supports full-bleed zero margin and landscape Letter", () => {
    const rawHtml = "<div class='dashboard'>Dashboard</div>";
    const options: HtmlToPdfOptions = {
      paperSize: "Letter",
      orientation: "landscape",
      margin: "none",
      printBackground: false,
    };
    const doc = buildPrintHtmlDocument(rawHtml, options);
    assert.ok(doc.includes("size: Letter landscape"));
    assert.ok(doc.includes("margin: 0mm"));
  });

  it("buildPrintHtmlDocument strips executable script tags, iframes, event handlers, and SSRF URLs", () => {
    const dangerousHtml = `
      <h1>Titre</h1>
      <style>@import url("http://169.254.169.254/latest"); .box { color: #111; background: url("http://redis:6379/"); }</style>
      <script>alert('xss');</script>
      <iframe src="http://api-server:3001/api/healthz/detailed"></iframe>
      <img src="http://127.0.0.1:3001/secret" onerror="fetch('http://evil.com')">
      <img src="http://redis:6379/">
      <p>Texte</p>
    `;
    const doc = buildPrintHtmlDocument(dangerousHtml, {});
    assert.ok(!doc.includes("<script"));
    assert.ok(!doc.includes("<iframe"));
    assert.ok(!doc.includes("onerror"));
    assert.ok(!doc.includes("@import"));
    assert.ok(!doc.includes("169.254.169.254"));
    assert.ok(!doc.includes("127.0.0.1"));
    assert.ok(!doc.includes("redis:6379"));
    assert.ok(doc.includes("color: #111"));
    assert.ok(doc.includes("Titre"));
    assert.ok(doc.includes("Texte"));
  });

  it("rejects empty or whitespace-only HTML with descriptive error", async () => {
    await assert.rejects(
      async () => {
        await convertHtmlToPdfBuffer("   \n\t  ");
      },
      {
        message: /Empty HTML content/i,
      }
    );
  });

  it("converts HTML into a valid PDF buffer (%PDF signature)", async () => {
    const html = "<!DOCTYPE html><html><body><h1>Document de Test</h1><p>Paragraphe standard avec mise en forme.</p></body></html>";
    const pdfBuf = await convertHtmlToPdfBuffer(html, { paperSize: "A4" });
    assert.ok(Buffer.isBuffer(pdfBuf), "Result must be a Buffer");
    assert.ok(pdfBuf.length > 50, "PDF buffer must be non-empty");
    assert.equal(pdfBuf.subarray(0, 4).toString("ascii"), "%PDF", "PDF must begin with %PDF magic bytes");
  });

  it("handleHtmlToPdf returns 400 when both file and html body are missing", async () => {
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

    await handleHtmlToPdf(req, res);
    assert.equal(statusCode, 400);
    assert.equal(payload?.code, "MISSING_FILE");
  });

  it("handleHtmlToPdf returns 415 when uploaded file is not HTML", async () => {
    let statusCode = 0;
    let payload: any = null;
    const req = {
      file: {
        originalname: "malicious.exe",
        mimetype: "application/x-msdownload",
        buffer: Buffer.from("Binary content"),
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

    await handleHtmlToPdf(req, res);
    assert.equal(statusCode, 415);
    assert.equal(payload?.code, "INVALID_FILE_TYPE");
  });

  it("handleHtmlToPdf returns 413 when HTML exceeds 2MB limit", async () => {
    let statusCode = 0;
    let payload: any = null;
    const hugeHtml = "<p>" + "a".repeat(2_000_005) + "</p>";
    const req = {
      body: { html: hugeHtml },
      file: undefined,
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

    await handleHtmlToPdf(req, res);
    assert.equal(statusCode, 413);
    assert.equal(payload?.code, "FILE_TOO_LARGE");
  });

  it("handleHtmlToPdf converts uploaded HTML file and sets RFC 5987 headers", async () => {
    const headers: Record<string, string> = {};
    let statusCode = 0;
    let sentBuffer: Buffer | null = null;

    const req = {
      file: {
        originalname: "rapport-annuel.html",
        mimetype: "text/html",
        buffer: Buffer.from("<h1>Rapport Annuel</h1><p>Chiffre d'affaires en hausse.</p>"),
      },
      body: {
        paperSize: "A4",
        orientation: "portrait",
        margin: "normal",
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

    await handleHtmlToPdf(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(headers["content-type"], "application/pdf");
    assert.ok(headers["content-disposition"]?.includes("rapport-annuel.pdf"));
    assert.ok(headers["x-html-characters"]);
    assert.ok(headers["x-html-tags"]);
  });

  it("handleHtmlToPdf converts pasted HTML body and returns pdf", async () => {
    const headers: Record<string, string> = {};
    let statusCode = 0;
    let sentBuffer: Buffer | null = null;

    const req = {
      file: undefined,
      body: {
        html: "<!DOCTYPE html><html><head><title>Facture 1042</title></head><body><h1>Facture</h1></body></html>",
        paperSize: "Letter",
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

    await handleHtmlToPdf(req, res);
    assert.equal(statusCode, 200);
    assert.ok(sentBuffer && Buffer.isBuffer(sentBuffer));
    assert.equal(headers["content-type"], "application/pdf");
    assert.ok(headers["content-disposition"]?.includes("facture-1042.pdf"));
  });
});
