/**
 * Uniform API error helper.
 * All backend routes must return errors in this format:
 *   { error: true, code: "MACHINE_CODE", message: "Human description", details?: "..." }
 */
import type { Response } from "express";
import { logger } from "./logger.js";

export function apiError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: string,
): void {
  const isProd5xx = status >= 500 && process.env["NODE_ENV"] === "production";
  if (isProd5xx) {
    logger.error({ status, code, message, details }, "Sanitized 5xx API error response");
  }
  const safeMessage = isProd5xx ? "An internal server error occurred." : message;
  const body: Record<string, unknown> = { error: true, code, message: safeMessage };
  if (details && !isProd5xx) body["details"] = details;
  res.status(status).json(body);
}
