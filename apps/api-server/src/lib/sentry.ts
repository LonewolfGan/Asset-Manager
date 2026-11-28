import * as Sentry from "@sentry/node";
import { logger } from "./logger.js";

let sentryInitialized = false;

/**
 * Initializes Sentry on the backend API server if `SENTRY_DSN` is configured.
 * If omitted, gracefully runs in no-op mode with zero overhead.
 */
export function initServerSentry(): boolean {
  const dsn = process.env["SENTRY_DSN"]?.trim();

  if (!dsn) {
    logger.info("Sentry disabled (no SENTRY_DSN provided)");
    sentryInitialized = false;
    return false;
  }

  try {
    Sentry.init({
      dsn,
      environment: process.env["NODE_ENV"] || "development",
      tracesSampleRate: process.env["NODE_ENV"] === "production" ? 0.2 : 1.0,
    });
    sentryInitialized = true;
    logger.info("Sentry initialized for server error reporting");
    return true;
  } catch (err) {
    logger.error({ err }, "Failed to initialize Sentry on server");
    sentryInitialized = false;
    return false;
  }
}

/**
 * Checks whether Sentry telemetry is active on the server.
 */
export function isSentryActive(): boolean {
  return sentryInitialized;
}

/**
 * Safely captures an exception to Sentry with optional contextual attributes.
 */
export function captureServerException(
  err: unknown,
  context?: Record<string, unknown>,
): void {
  if (!sentryInitialized) {
    return;
  }

  try {
    Sentry.withScope((scope) => {
      if (context) {
        for (const [key, val] of Object.entries(context)) {
          scope.setExtra(key, val);
        }
      }
      Sentry.captureException(err);
    });
  } catch {
    // Fail silently — telemetry should never break application logic
  }
}

/**
 * Flushes pending Sentry events before shutdown or after critical verification tests.
 */
export async function flushServerSentry(timeoutMs = 2000): Promise<boolean> {
  if (!sentryInitialized) {
    return true;
  }
  try {
    return await Sentry.flush(timeoutMs);
  } catch {
    return false;
  }
}

