/**
 * LibreOffice headless conversion utilities.
 * Spawns soffice with an isolated per-request UserInstallation to avoid
 * profile conflicts when multiple requests run concurrently.
 */
import { execFile } from "child_process";
import { promisify } from "util";
import { tmpdir } from "os";
import { randomUUID } from "crypto";
import { writeFile, readFile, readdir, rm, mkdir } from "fs/promises";
import { join } from "path";
import { BIN } from "./binaries.js";
import { convertWithGotenberg } from "./gotenberg.js";
import { logger } from "./logger.js";
import { isValidTargetFormat, isValidInputExt } from "./document-validation.js";
import { linearizePdf } from "./pdf-linearize.js";

const execFileAsync = promisify(execFile);
const LO_TIMEOUT_MS = 120_000;

function loWorkDir(id: string) { return join(tmpdir(), `lo-work-${id}`); }
function loProfileDir(id: string) { return join(tmpdir(), `lo-profile-${id}`); }

export const HARDENED_LO_ENV = {
  ...process.env,
  SAL_NO_EXT_HELP: "1",
  SAL_USE_VCLPLUGIN: "svp",
  // Neutralize outbound network proxy to prevent SSRF exfiltration
  http_proxy: "",
  https_proxy: "",
  all_proxy: "",
  HTTP_PROXY: "",
  HTTPS_PROXY: "",
  ALL_PROXY: "",
  NO_PROXY: "*",
};

/**
 * Pre-generate a hardened LibreOffice user profile with disabled macros,
 * disabled Java runtime, disabled external plugins and lock checks.
 */
export async function prepareHardenedProfile(profileDir: string): Promise<void> {
  const userConfigDir = join(profileDir, "user");
  await mkdir(userConfigDir, { recursive: true });

  const securityXcu = `<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <item oor:path="/org.openoffice.Office.Common/Security/Scripting">
    <prop oor:name="MacroSecurityLevel" oor:type="xs:int"><value>3</value></prop>
    <prop oor:name="ExecutePlugins" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Warning" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Confirmation" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Java">
    <prop oor:name="Enable" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Common/Misc">
    <prop oor:name="UseLocking" oor:type="xs:boolean"><value>false</value></prop>
  </item>
</oor:items>`;

  await writeFile(join(userConfigDir, "registrymodifications.xcu"), securityXcu, "utf-8");
}

/**
 * Standard hardened CLI flags for headless LibreOffice conversions.
 */
export function getHardenedSofficeArgs(profileDir: string): string[] {
  return [
    "--headless", "--invisible", "--nologo", "--nodefault",
    "--nofirststartwizard", "--norestore", "--nolockcheck",
    `-env:UserInstallation=file://${profileDir}`,
  ];
}

export interface RunHardenedSofficeOptions {
  profileDir?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  poolSignal?: AbortSignal;
  maxBuffer?: number;
}

function linkAbortSignal(signal: AbortSignal, controller: AbortController): () => void {
  if (signal.aborted) {
    controller.abort(signal.reason);
    return () => {};
  }
  const onAbort = () => controller.abort(signal.reason);
  signal.addEventListener("abort", onAbort, { once: true });
  return () => signal.removeEventListener("abort", onAbort);
}

/**
 * Execute headless LibreOffice (`BIN.soffice`) with an isolated pre-hardened profile
 * (MacroSecurityLevel=3, Java/plugins/locking/proxies disabled) and merged abort signals.
 */
export async function runHardenedSoffice(
  workspaceDir: string,
  conversionArgs: string[],
  options?: RunHardenedSofficeOptions,
): Promise<void> {
  const profileDir = options?.profileDir ?? join(workspaceDir, "lo-profile");
  await prepareHardenedProfile(profileDir);

  const signals = [options?.signal, options?.poolSignal].filter(
    (s): s is AbortSignal => Boolean(s),
  );
  let effectiveSignal: AbortSignal | undefined;
  let cleanupListeners: (() => void) | undefined;

  if (signals.length === 1) {
    effectiveSignal = signals[0];
  } else if (signals.length > 1) {
    const combined = new AbortController();
    const cleanups = signals.map((sig) => linkAbortSignal(sig, combined));
    cleanupListeners = () => {
      for (const fn of cleanups) fn();
    };
    effectiveSignal = combined.signal;
  }

  try {
    await execFileAsync(
      BIN.soffice,
      [...getHardenedSofficeArgs(profileDir), ...conversionArgs],
      {
        timeout: options?.timeoutMs ?? 30_000,
        signal: effectiveSignal,
        env: HARDENED_LO_ENV,
        ...(options?.maxBuffer !== undefined ? { maxBuffer: options.maxBuffer } : {}),
      },
    );
  } finally {
    cleanupListeners?.();
  }
}

export interface LibreOfficeConvertOptions {
  pdfa?: "PDF/A-1b" | "PDF/A-2b" | "PDF/A-3b" | boolean;
  landscape?: boolean;
  nativePageRanges?: string;
}

const CALC_EXTS = new Set(["xlsx", "xls", "ods", "csv", "tsv", "xlsm", "xlt", "xltx"]);
const IMPRESS_EXTS = new Set(["pptx", "ppt", "odp", "pps", "ppsx", "pot", "potx"]);
const DRAW_EXTS = new Set(["odg", "fodg", "otg"]);

export function getLibreOfficePdfExportFilter(inputExt: string, pdfa?: string | boolean): string {
  const norm = inputExt.toLowerCase().trim().replace(/^\./, "");
  let filter = "writer_pdf_Export";
  if (CALC_EXTS.has(norm)) filter = "calc_pdf_Export";
  else if (IMPRESS_EXTS.has(norm)) filter = "impress_pdf_Export";
  else if (DRAW_EXTS.has(norm)) filter = "draw_pdf_Export";

  if (pdfa) {
    const version = (pdfa === "PDF/A-1b" || pdfa === "1") ? "1" : (pdfa === "PDF/A-3b" || pdfa === "3") ? "3" : "2";
    return `pdf:${filter}:{"SelectPdfVersion":{"type":"long","value":"${version}"}}`;
  }
  return `pdf:${filter}`;
}

/**
 * Convert a single document to a single output format.
 * Tries Gotenberg's persistent warm LibreOffice pool first for PDF targets (~200-400ms).
 * Transparently falls back to local soffice CLI if Gotenberg is unreachable or for non-PDF targets.
 */
export async function convertWithLibreOffice(
  inputBuffer: Buffer,
  inputExt: string,
  targetFormat: string,
  options?: LibreOfficeConvertOptions,
): Promise<Buffer> {
  const normTarget = targetFormat.toLowerCase().trim().replace(/^\./, "");
  const normInput = inputExt.toLowerCase().trim().replace(/^\./, "");

  if (!isValidTargetFormat(normTarget)) {
    throw new Error(`Unsupported target format: ${normTarget}`);
  }
  if (!isValidInputExt(normInput)) {
    throw new Error(`Invalid input extension: ${normInput}`);
  }

  // Gotenberg accelerated path for Office -> PDF
  if (normTarget === "pdf" && normInput !== "pdf") {
    try {
      const filename = `document.${normInput}`;
      const pdfaOpt = options?.pdfa
        ? (typeof options.pdfa === "string" ? options.pdfa : "PDF/A-2b")
        : undefined;
      const gotenbergBuf = await convertWithGotenberg(inputBuffer, filename, {
        pdfa: pdfaOpt,
        landscape: options?.landscape,
        nativePageRanges: options?.nativePageRanges,
      });
      return await linearizePdf(gotenbergBuf);
    } catch (gotenbergErr) {
      logger.debug(
        { err: gotenbergErr instanceof Error ? gotenbergErr.message : String(gotenbergErr) },
        "Gotenberg unavailable or error, falling back to local LibreOffice CLI",
      );
    }
  }
  const id = randomUUID();
  const workDir = loWorkDir(id);
  const profileDir = loProfileDir(id);
  await Promise.all([
    mkdir(workDir, { recursive: true }),
    prepareHardenedProfile(profileDir),
  ]);
  const inputPath = join(workDir, `input.${normInput}`);
  await writeFile(inputPath, inputBuffer);

  try {
    const args = getHardenedSofficeArgs(profileDir);

    if (normInput === "pdf" && normTarget === "pptx") {
      args.push("--infilter=impress_pdf_import", "--convert-to", "pptx:Impress MS PowerPoint 2007 XML");
    } else if (normInput === "pdf" && (normTarget === "odt" || normTarget === "fodt" || normTarget === "rtf")) {
      args.push("--infilter=writer_pdf_import", "--convert-to", normTarget);
    } else if (normTarget === "pdf") {
      args.push("--convert-to", getLibreOfficePdfExportFilter(normInput, options?.pdfa));
    } else if (normTarget === "docx" && (normInput === "html" || normInput === "htm")) {
      args.push("--convert-to", "docx:MS Word 2007 XML");
    } else {
      args.push("--convert-to", normTarget);
    }

    args.push("--outdir", workDir, inputPath);

    await execFileAsync(BIN.soffice, args, {
      timeout: LO_TIMEOUT_MS,
      env: HARDENED_LO_ENV,
    });

    const outputPath = join(workDir, `input.${normTarget}`);
    const outBuf = await readFile(outputPath);
    if (normTarget === "pdf") {
      return await linearizePdf(outBuf);
    }
    return outBuf;
  } finally {
    await Promise.all([
      rm(workDir, { recursive: true, force: true }),
      rm(profileDir, { recursive: true, force: true }),
    ]).catch(() => {});
  }
}

/**
 * Convert a PPTX file to per-slide PNG images.
 * Uses a two-step process:
 *   1. LibreOffice converts PPTX → multi-page PDF (handles full fidelity)
 *   2. Ghostscript renders each PDF page as a separate PNG
 * Returns them sorted in slide order.
 */
export async function convertPptxToImages(
  inputBuffer: Buffer,
): Promise<Array<{ name: string; data: Buffer }>> {
  const id = randomUUID();
  const workDir = loWorkDir(id);
  const profileDir = loProfileDir(id);
  await Promise.all([
    mkdir(workDir, { recursive: true }),
    prepareHardenedProfile(profileDir),
  ]);
  const inputPath = join(workDir, "input.pptx");
  const pdfPath = join(workDir, "input.pdf");
  await writeFile(inputPath, inputBuffer);

  try {
    // Step 1: PPTX → multi-page PDF (LibreOffice handles all slides)
    const loArgs = [
      ...getHardenedSofficeArgs(profileDir),
      "--convert-to", "pdf",
      "--outdir", workDir,
      inputPath,
    ];

    await execFileAsync(BIN.soffice, loArgs, {
      timeout: LO_TIMEOUT_MS,
      env: HARDENED_LO_ENV,
    });

    // Verify PDF was created
    const pdfExists = await readFile(pdfPath).then(() => true).catch(() => false);
    if (!pdfExists) {
      throw new Error("LibreOffice did not produce a PDF output");
    }

    // Step 2: Use Ghostscript to render each PDF page as PNG
    // gs outputs slide-1.png, slide-2.png, …
    const gsOutputPattern = join(workDir, "slide-%d.png");
    await execFileAsync(
      BIN.gs,
      [
        "-dNOPAUSE", "-dBATCH", "-dSAFER",
        "-sDEVICE=png16m",
        "-r150",
        `-sOutputFile=${gsOutputPattern}`,
        pdfPath,
      ],
      { timeout: LO_TIMEOUT_MS },
    );

    // Collect all generated PNGs
    const allFiles = await readdir(workDir);
    const pngFiles = allFiles
      .filter((f) => /^slide-\d+\.png$/.test(f))
      .sort((a, b) => {
        const n = (s: string) => parseInt(s.replace("slide-", "").replace(".png", "")) || 0;
        return n(a) - n(b);
      });

    if (pngFiles.length === 0) {
      throw new Error("Ghostscript did not produce any PNG output");
    }

    const slides: Array<{ name: string; data: Buffer }> = [];
    for (const f of pngFiles) {
      slides.push({
        name: f,
        data: await readFile(join(workDir, f)),
      });
    }
    return slides;
  } finally {
    await Promise.all([
      rm(workDir, { recursive: true, force: true }),
      rm(profileDir, { recursive: true, force: true }),
    ]).catch(() => {});
  }
}
