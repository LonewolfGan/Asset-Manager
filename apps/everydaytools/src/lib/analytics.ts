import { addClientBreadcrumb } from "./sentry";
import { capturePostHogEvent } from "./posthog";

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

/**
 * Tracks when a user opens or uses a tool.
 */
export function trackToolUsed(toolSlug: string, category: string, meta?: Record<string, unknown>): void {
  addClientBreadcrumb("tool-used", `${toolSlug} in ${category}`, { tool: toolSlug, category, ...meta });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Used", { props: { tool: toolSlug, category } });
  }
  capturePostHogEvent("tool_used", { tool: toolSlug, category, ...meta });
}

/**
 * Tracks the start of an operation (e.g. file dropped, processing initiated).
 * First step of the conversion funnel.
 */
export function trackToolStarted(toolSlug: string, category: string, inputMeta?: Record<string, unknown>): void {
  addClientBreadcrumb("tool-started", `Started ${toolSlug}`, { tool: toolSlug, category, ...inputMeta });
  capturePostHogEvent("tool_started", { tool: toolSlug, category, ...inputMeta });
}

/**
 * Tracks the successful completion of an operation.
 * Second step of the conversion funnel.
 */
export function trackToolCompleted(toolSlug: string, category: string, metrics?: Record<string, unknown>): void {
  addClientBreadcrumb("tool-completed", `Completed ${toolSlug}`, { tool: toolSlug, category, ...metrics });
  capturePostHogEvent("tool_completed", { tool: toolSlug, category, ...metrics });
}

/**
 * Tracks a tool error or user failure.
 */
export function trackToolError(toolSlug: string, errorType: string, meta?: Record<string, unknown>): void {
  addClientBreadcrumb("tool-error", `${toolSlug} failed: ${errorType}`, { tool: toolSlug, error_type: errorType, ...meta });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Error", { props: { tool: toolSlug, error_type: errorType } });
  }
  capturePostHogEvent("tool_error", { tool: toolSlug, error_type: errorType, ...meta });
}

/**
 * Tracks when a user downloads the final output file.
 * Final conversion step of the funnel.
 */
export function trackFileDownload(toolSlug: string, fileType: string, sizeBytes?: number): void {
  addClientBreadcrumb("file-download", `Downloaded ${fileType} from ${toolSlug}`, { tool: toolSlug, fileType, sizeBytes });
  capturePostHogEvent("file_downloaded", { tool: toolSlug, file_type: fileType, size_bytes: sizeBytes });
}

/**
 * Tracks user interface language changes.
 */
export function trackLanguageChanged(language: string): void {
  addClientBreadcrumb("language-changed", `Language changed to ${language}`, { language });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Language Changed", { props: { language } });
  }
  capturePostHogEvent("language_changed", { language });
}
