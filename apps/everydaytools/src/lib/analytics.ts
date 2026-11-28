import { posthog, posthogLogger } from "@/lib/posthog";

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

export function trackToolUsed(toolSlug: string, category: string): void {
  posthog?.capture("tool_used", { tool: toolSlug, category });
  posthogLogger.info("tool action completed", { tool: toolSlug, category });

  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Used", { props: { tool: toolSlug, category } });
  }
}

export function trackToolError(toolSlug: string, errorType: string): void {
  posthog?.capture("tool_error", { tool: toolSlug, error_type: errorType });
  posthogLogger.warn("tool action failed", { tool: toolSlug, error_type: errorType });

  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Tool Error", { props: { tool: toolSlug, error_type: errorType } });
  }
}

export function trackLanguageChanged(language: string): void {
  posthog?.capture("language_changed", { language });

  if (typeof window !== "undefined" && typeof window.plausible === "function") {
    window.plausible("Language Changed", { props: { language } });
  }
}
