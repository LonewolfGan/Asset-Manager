import { addClientBreadcrumb } from "./sentry";

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

export function trackToolUsed(toolSlug: string, category: string): void {
  addClientBreadcrumb("tool-used", `${toolSlug} in ${category}`, { tool: toolSlug, category });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Used", { props: { tool: toolSlug, category } });
  }
}

export function trackToolError(toolSlug: string, errorType: string): void {
  addClientBreadcrumb("tool-error", `${toolSlug} failed: ${errorType}`, { tool: toolSlug, error_type: errorType });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Error", { props: { tool: toolSlug, error_type: errorType } });
  }
}

export function trackLanguageChanged(language: string): void {
  addClientBreadcrumb("language-changed", `Language changed to ${language}`, { language });
  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Language Changed", { props: { language } });
  }
}
