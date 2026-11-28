import * as Sentry from "@sentry/react";

let clientSentryInitialized = false;

/**
 * Initializes Sentry on the client frontend if `VITE_SENTRY_DSN` is configured.
 * If omitted or empty, safely runs in silent no-op mode with zero network overhead.
 */
export function initClientSentry(): boolean {
  const dsn = (import.meta.env.VITE_SENTRY_DSN as string | undefined)?.trim();

  if (!dsn) {
    clientSentryInitialized = false;
    return false;
  }

  try {
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE,
      tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
      beforeSend(event) {
        // Strip sensitive URL parameters if any before transmitting
        if (event.request?.url) {
          try {
            const url = new URL(event.request.url);
            url.search = "";
            event.request.url = url.toString();
          } catch {
            // keep as-is if parsing fails
          }
        }
        return event;
      },
    });

    clientSentryInitialized = true;
    return true;
  } catch {
    clientSentryInitialized = false;
    return false;
  }
}

/**
 * Checks whether Sentry client telemetry is currently active.
 */
export function isClientSentryActive(): boolean {
  return clientSentryInitialized;
}

/**
 * Safely captures an exception with optional structured context.
 */
export function captureClientException(
  err: unknown,
  context?: Record<string, unknown>,
): void {
  if (!clientSentryInitialized) {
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
    // Fail silently — telemetry must never break user experience
  }
}

/**
 * Adds an informational breadcrumb to the current Sentry session.
 */
export function addClientBreadcrumb(
  category: string,
  message: string,
  data?: Record<string, unknown>,
): void {
  if (!clientSentryInitialized) {
    return;
  }

  try {
    Sentry.addBreadcrumb({
      category,
      message,
      data,
      level: "info",
    });
  } catch {
    // Fail silently
  }
}
