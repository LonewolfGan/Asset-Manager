import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { getPythonScriptPath } from "./binaries.js";
import {
  convertWithLibreOffice,
  getHardenedSofficeArgs,
  getLibreOfficePdfExportFilter,
  HARDENED_LO_ENV,
  runHardenedSoffice,
} from "./libreoffice.js";

describe("LibreOffice Validation and Normalization (TDD)", () => {
  it("rejects unsupported target format before launching soffice", async () => {
    const dummyBuffer = Buffer.from("dummy data");
    await assert.rejects(
      async () => {
        await convertWithLibreOffice(dummyBuffer, "docx", "--headless");
      },
      {
        message: /Unsupported target format/,
      },
    );
  });

  it("rejects invalid input extension before launching soffice", async () => {
    const dummyBuffer = Buffer.from("dummy data");
    await assert.rejects(
      async () => {
        await convertWithLibreOffice(dummyBuffer, "../malicious", "pdf");
      },
      {
        message: /Invalid input extension/,
      },
    );
  });
});

describe("LibreOffice PDF Export Filters (TDD)", () => {
  it("returns writer_pdf_Export for Writer document types", () => {
    assert.strictEqual(getLibreOfficePdfExportFilter("docx"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("odt"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("rtf"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("epub"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("txt"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("html"), "pdf:writer_pdf_Export");
  });

  it("returns calc_pdf_Export for Calc spreadsheet types", () => {
    assert.strictEqual(getLibreOfficePdfExportFilter("xlsx"), "pdf:calc_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("xls"), "pdf:calc_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("ods"), "pdf:calc_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("csv"), "pdf:calc_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("tsv"), "pdf:calc_pdf_Export");
  });

  it("returns impress_pdf_Export for Impress presentation types", () => {
    assert.strictEqual(getLibreOfficePdfExportFilter("pptx"), "pdf:impress_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("ppt"), "pdf:impress_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("odp"), "pdf:impress_pdf_Export");
  });

  it("returns draw_pdf_Export for Draw vector graphic types", () => {
    assert.strictEqual(getLibreOfficePdfExportFilter("odg"), "pdf:draw_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("fodg"), "pdf:draw_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("otg"), "pdf:draw_pdf_Export");
  });

  it("normalizes extension with leading dot and case insensitivity", () => {
    assert.strictEqual(getLibreOfficePdfExportFilter(".DOCX"), "pdf:writer_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter(".XLSX"), "pdf:calc_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter(".PPTX"), "pdf:impress_pdf_Export");
    assert.strictEqual(getLibreOfficePdfExportFilter("UNKNOWN_FORMAT"), "pdf:writer_pdf_Export");
  });

  it("appends PDF/A-2b filter config when pdfa is true or 'PDF/A-2b'", () => {
    const expected = 'pdf:writer_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"2"}}';
    assert.strictEqual(getLibreOfficePdfExportFilter("docx", true), expected);
    assert.strictEqual(getLibreOfficePdfExportFilter("docx", "PDF/A-2b"), expected);

    const calcExpected = 'pdf:calc_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"2"}}';
    assert.strictEqual(getLibreOfficePdfExportFilter("xlsx", "PDF/A-2b"), calcExpected);

    const impressExpected = 'pdf:impress_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"2"}}';
    assert.strictEqual(getLibreOfficePdfExportFilter("pptx", true), impressExpected);
  });

  it("appends PDF/A-1b filter config when pdfa is 'PDF/A-1b'", () => {
    const expected = 'pdf:writer_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"1"}}';
    assert.strictEqual(getLibreOfficePdfExportFilter("docx", "PDF/A-1b"), expected);
  });

  it("appends PDF/A-3b filter config when pdfa is 'PDF/A-3b'", () => {
    const expected = 'pdf:writer_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"3"}}';
    assert.strictEqual(getLibreOfficePdfExportFilter("docx", "PDF/A-3b"), expected);
  });

  it("convertWithLibreOffice forwards options to Gotenberg path", async () => {
    const originalFetch = globalThis.fetch;
    let interceptedUrl = "";
    let appendedPdfa: any = null;
    let appendedLandscape: any = null;

    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      interceptedUrl = url;
      const body = init?.body as FormData;
      if (body) {
        appendedPdfa = body.get("pdfa");
        appendedLandscape = body.get("landscape");
      }
      return new Response(Buffer.from("%PDF-1.7 mock output"), {
        status: 200,
        headers: { "Content-Type": "application/pdf" },
      });
    }) as any;

    try {
      const dummyBuf = Buffer.from("dummy docx content");
      const out = await convertWithLibreOffice(dummyBuf, "docx", "pdf", {
        pdfa: true,
        landscape: true,
      });

      assert.ok(interceptedUrl.includes("/forms/libreoffice/convert"));
      assert.strictEqual(appendedPdfa, "PDF/A-2b");
      assert.strictEqual(appendedLandscape, "true");
      assert.ok(out.length > 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe("LibreOffice Process & Profile Hardening (TDD)", () => {
  it("HARDENED_LO_ENV neutralizes proxy variables and sets headless VCL", () => {
    assert.strictEqual(HARDENED_LO_ENV.http_proxy, "");
    assert.strictEqual(HARDENED_LO_ENV.https_proxy, "");
    assert.strictEqual(HARDENED_LO_ENV.all_proxy, "");
    assert.strictEqual(HARDENED_LO_ENV.HTTP_PROXY, "");
    assert.strictEqual(HARDENED_LO_ENV.HTTPS_PROXY, "");
    assert.strictEqual(HARDENED_LO_ENV.ALL_PROXY, "");
    assert.strictEqual(HARDENED_LO_ENV.NO_PROXY, "*");
    assert.strictEqual(HARDENED_LO_ENV.SAL_NO_EXT_HELP, "1");
    assert.strictEqual(HARDENED_LO_ENV.SAL_USE_VCLPLUGIN, "svp");
  });

  it("getHardenedSofficeArgs includes isolation and headless lockdown flags", () => {
    const args = getHardenedSofficeArgs("/tmp/lo-test-profile");
    for (const flag of [
      "--headless",
      "--invisible",
      "--nologo",
      "--nodefault",
      "--nofirststartwizard",
      "--norestore",
      "--nolockcheck",
      "-env:UserInstallation=file:///tmp/lo-test-profile",
    ]) {
      assert.ok(args.includes(flag), `Missing expected hardened flag: ${flag}`);
    }
  });

  it("runHardenedSoffice creates hardened registrymodifications.xcu and merges caller/pool signals", async () => {
    const workDir = await mkdtemp(join(tmpdir(), "lo-hardened-test-"));
    try {
      const callerController = new AbortController();
      const poolController = new AbortController();
      poolController.abort(new Error("Pool timeout triggered"));

      await assert.rejects(
        async () => {
          await runHardenedSoffice(workDir, ["--version"], {
            signal: callerController.signal,
            poolSignal: poolController.signal,
          });
        },
        (err: any) => err?.name === "AbortError" || err?.message === "Pool timeout triggered",
      );

      const xcu = await readFile(join(workDir, "lo-profile", "user", "registrymodifications.xcu"), "utf-8");
      assert.ok(xcu.includes('MacroSecurityLevel" oor:type="xs:int"><value>3</value>'));
      assert.ok(xcu.includes('ExecutePlugins" oor:type="xs:boolean"><value>false</value>'));
      assert.ok(xcu.includes('org.openoffice.Office.Java'));
      assert.ok(xcu.includes('Enable" oor:type="xs:boolean"><value>false</value>'));
    } finally {
      await rm(workDir, { recursive: true, force: true });
    }
  });

  it("Python _lo_hardening helper writes hardened profile and strips proxy env vars", async () => {
    const pyDir = dirname(getPythonScriptPath("_lo_hardening.py"));
    const workDir = await mkdtemp(join(tmpdir(), "py-lo-hardened-"));
    try {
      const stdout = execFileSync(
        "python3",
        [
          "-c",
          [
            "import json, sys",
            `sys.path.insert(0, ${JSON.stringify(pyDir)})`,
            "import _lo_hardening, epub_to_word, pptx_to_pdf",
            `prof = ${JSON.stringify(join(workDir, "prof"))}`,
            "_lo_hardening.prepare_hardened_profile(prof)",
            "args = _lo_hardening.get_hardened_soffice_args(prof)",
            "env = _lo_hardening.get_hardened_lo_env()",
            "print(json.dumps({'args': args, 'env': {k: env.get(k) for k in ['HTTP_PROXY','HTTPS_PROXY','NO_PROXY','SAL_NO_EXT_HELP','SAL_USE_VCLPLUGIN']}, 'same': epub_to_word.prepare_hardened_profile is _lo_hardening.prepare_hardened_profile and pptx_to_pdf.prepare_hardened_profile is _lo_hardening.prepare_hardened_profile}))",
          ].join("; "),
        ],
        {
          env: { ...process.env, HTTP_PROXY: "http://127.0.0.1:8888", HTTPS_PROXY: "http://127.0.0.1:8888" },
          encoding: "utf-8",
        },
      );
      const parsed = JSON.parse(stdout.trim());
      assert.strictEqual(parsed.same, true);
      assert.ok(parsed.args.includes("--invisible"));
      assert.ok(parsed.args.includes("--nolockcheck"));
      assert.strictEqual(parsed.env.HTTP_PROXY, null);
      assert.strictEqual(parsed.env.HTTPS_PROXY, null);
      assert.strictEqual(parsed.env.NO_PROXY, "*");
      assert.strictEqual(parsed.env.SAL_NO_EXT_HELP, "1");
      assert.strictEqual(parsed.env.SAL_USE_VCLPLUGIN, "svp");

      const xcu = await readFile(join(workDir, "prof", "user", "registrymodifications.xcu"), "utf-8");
      assert.ok(xcu.includes('MacroSecurityLevel" oor:type="xs:int"><value>3</value>'));
      assert.ok(xcu.includes('org.openoffice.Office.Java'));
    } finally {
      await rm(workDir, { recursive: true, force: true });
    }
  });
});


