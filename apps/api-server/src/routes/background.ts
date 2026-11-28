import { Router, type IRouter } from "express";
import { execFile } from "child_process";
import { promisify } from "util";
import { join } from "path";
import { tmpdir } from "os";
import { apiError } from "../lib/errors.js";
import { writeFile, readFile, unlink } from "fs/promises";
import { upload, guardBackground } from "../middlewares/upload.js";
import { BIN, getPythonScriptPath } from "../lib/binaries.js";
import { heavyRateLimit } from "../middlewares/rateLimit.js";

import { getRembgDaemonUrl } from "../warmup.js";

const router: IRouter = Router();
const execFileAsync = promisify(execFile);

// ── rembg (primary — full RGBA alpha, isnet-general-use) ────────────────────

router.post(
  "/remove-background",
  heavyRateLimit,
  upload.single("file"),
  guardBackground,
  async (req, res) => {
    if (!req.file) {
      apiError(res, 400, "NO_FILE", "No file uploaded");
      return;
    }

    const rawMode = (req.body?.mode || req.query?.mode || "auto").toString().toLowerCase();
    const mode = ["auto", "logo", "photo"].includes(rawMode) ? rawMode : "auto";

    const rawBaseName = (req.file.originalname ?? "image").replace(/\.[^.]+$/, "");
    const asciiBaseName =
      rawBaseName.replace(/[^\x20-\x7E]/g, "_").replace(/["\r\n\\]/g, "_").trim() || "image";
    const outFileName = `${asciiBaseName}_nobg.png`;
    const encodedFileName = encodeURIComponent(`${rawBaseName}_nobg.png`);
    const contentDisposition = `attachment; filename="${outFileName}"; filename*=UTF-8''${encodedFileName}`;

    // 1. Try persistent in-memory daemon first (fastest, keeps model resident in RAM)
    try {
      const daemonUrl = `${getRembgDaemonUrl()}/remove?mode=${encodeURIComponent(mode)}`;
      const daemonRes = await fetch(daemonUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Mode": mode,
        },
        body: req.file.buffer,
        signal: AbortSignal.timeout(30_000),
      });

      if (daemonRes.ok) {
        const outArray = await daemonRes.arrayBuffer();
        const outBuffer = Buffer.from(outArray);
        const removalMethod = daemonRes.headers.get("X-Removal-Method");
        if (removalMethod) {
          res.set("X-Removal-Method", removalMethod);
        }
        res.set("Content-Type", "image/png");
        res.set("Content-Disposition", contentDisposition);
        res.set("Cache-Control", "no-store");
        res.send(outBuffer);
        return;
      }
    } catch {
      // Daemon not reachable or timed out — fallback to CLI process
    }

    // 2. Fallback: CLI process execution
    const id = `rembg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const mime = req.file.mimetype.toLowerCase();
    const ext = mime.includes("webp") ? "webp" : mime === "image/png" ? "png" : "jpg";
    const inputPath  = join(tmpdir(), `${id}-in.${ext}`);
    const outputPath = join(tmpdir(), `${id}-out.png`);

    try {
      await writeFile(inputPath, req.file.buffer);

      const bgRemoveScript = getPythonScriptPath("bg_remove.py");
      await execFileAsync(
        BIN.python3,
        [bgRemoveScript, "--input", inputPath, "--output", outputPath, "--mode", mode, "--model", "isnet-general-use"],
        { timeout: 120_000 },
      );

      const outBuffer = await readFile(outputPath);

      res.set("Content-Type", "image/png");
      res.set("Content-Disposition", contentDisposition);
      res.set("Cache-Control", "no-store");
      res.send(outBuffer);
    } catch (err) {
      // Retry with the default u2net model if isnet isn't available
      if ((err as { stderr?: string }).stderr?.includes("isnet") || (err as { message?: string }).message?.includes("isnet")) {
        try {
          const bgRemoveScript = getPythonScriptPath("bg_remove.py");
          await execFileAsync(
            BIN.python3,
            [bgRemoveScript, "--input", inputPath, "--output", outputPath, "--mode", mode],
            { timeout: 120_000 },
          );
          const outBuffer = await readFile(outputPath);
          res.set("Content-Type", "image/png");
          res.set("Content-Disposition", contentDisposition);
          res.set("Cache-Control", "no-store");
          res.send(outBuffer);
          return;
        } catch (fallbackErr) {
          const stderr = (fallbackErr as { stderr?: string }).stderr ?? "";
          apiError(
            res,
            500,
            "BG_REMOVAL_FAILED",
            "Background removal failed (both models)",
            stderr.slice(0, 400),
          );
          return;
        }
      }

      const stderr = (err as { stderr?: string }).stderr ?? "";
      apiError(
        res,
        500,
        "BG_REMOVAL_FAILED",
        "Background removal failed",
        stderr.slice(0, 400),
      );
    } finally {
      await unlink(inputPath).catch(() => {});
      await unlink(outputPath).catch(() => {});
    }
  },
);

export default router;
