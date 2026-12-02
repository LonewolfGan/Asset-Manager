import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parsePageRanges, pdfBaseName, guardMultiPdf } from "./guards.js";

describe("PDF Guards & Utilities (TDD)", () => {
  describe("pdfBaseName", () => {
    it("strips .pdf extension cleanly", () => {
      assert.strictEqual(pdfBaseName("document.pdf"), "document");
      assert.strictEqual(pdfBaseName("report.2024.final.pdf"), "report.2024.final");
      assert.strictEqual(pdfBaseName(undefined), "document");
    });
  });

  describe("parsePageRanges", () => {
    it("parses single pages and valid ranges correctly", () => {
      const ranges = parsePageRanges("1, 3-5", 10);
      assert.deepStrictEqual(ranges, [[0], [2, 3, 4]]);
    });

    it("ignores completely out-of-bounds ranges like 10-20 for 5 pages", () => {
      const ranges = parsePageRanges("10-20", 5);
      assert.deepStrictEqual(ranges, []);
    });

    it("clamps partially out-of-bounds ranges to maxPages", () => {
      const ranges = parsePageRanges("3-10", 5);
      assert.deepStrictEqual(ranges, [[2, 3, 4]]);
    });

    it("returns empty array for invalid or empty strings", () => {
      assert.deepStrictEqual(parsePageRanges("", 5), []);
      assert.deepStrictEqual(parsePageRanges("invalid-string", 5), []);
    });
  });

  describe("guardMultiPdf", () => {
    it("rejects combined multi-PDF uploads exceeding 100 MB", () => {
      const files = [
        { originalname: "a.pdf", mimetype: "application/pdf", size: 45 * 1024 * 1024 },
        { originalname: "b.pdf", mimetype: "application/pdf", size: 45 * 1024 * 1024 },
        { originalname: "c.pdf", mimetype: "application/pdf", size: 20 * 1024 * 1024 },
      ];
      let statusCode = 0;
      let payload: any = null;
      let nextCalled = false;
      const req = { files } as any;
      const res = {
        status(code: number) { statusCode = code; return this; },
        json(data: any) { payload = data; return this; },
      } as any;

      guardMultiPdf(req, res, () => { nextCalled = true; });
      assert.strictEqual(nextCalled, false);
      assert.strictEqual(statusCode, 413);
      assert.strictEqual(payload?.code, "FILE_TOO_LARGE");
    });
  });
});
