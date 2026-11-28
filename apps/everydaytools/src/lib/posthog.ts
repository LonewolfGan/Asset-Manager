import type { PostHog } from "posthog-js";

let posthogInstance: PostHog | null = null;
let posthogInitialized = false;
let initPromise: Promise<boolean> | null = null;
const eventQueue: Array<{ eventName: string; properties?: Record<string, unknown> }> = [];

/**
 * Initializes PostHog Product Analytics dynamically in the background.
 * If VITE_POSTHOG_KEY is omitted, posthog-js is never downloaded (0 kB bundle overhead).
 *
 * @returns Promise<boolean> indicating whether PostHog was successfully initialized
 */
export async function initPostHog(): Promise<boolean> {
  if (typeof window === "undefined") {
    return false;
  }

  const apiKey = import.meta.env.VITE_POSTHOG_KEY?.trim();

  if (!apiKey) {
    posthogInitialized = false;
    posthogInstance = null;
    return false;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const { default: posthog } = await import("posthog-js");
      const apiHost = import.meta.env.VITE_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com";

      posthog.init(apiKey, {
        api_host: apiHost,
        autocapture: false,
        capture_pageview: true,
        capture_pageleave: true,
        persistence: "localStorage+cookie",
        mask_all_text: true,
        mask_all_element_attributes: true,
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: "*",
        },
        loaded: () => {
          posthogInitialized = true;
          posthogInstance = posthog;
          // Drain queued events
          while (eventQueue.length > 0) {
            const item = eventQueue.shift();
            if (item) {
              try {
                posthog.capture(item.eventName, item.properties);
              } catch {
                // Silently swallow capture failures
              }
            }
          }
        },
      });

      posthogInstance = posthog;
      posthogInitialized = true;
      return true;
    } catch {
      posthogInitialized = false;
      posthogInstance = null;
      return false;
    }
  })();

  return initPromise;
}

/**
 * Checks if PostHog tracking is actively initialized.
 */
export function isPostHogActive(): boolean {
  return posthogInitialized;
}

/**
 * Dispatches a custom event to PostHog if initialized or queues it while loading.
 * Gracefully silences all errors so application flows are never interrupted.
 */
export function capturePostHogEvent(
  eventName: string,
  properties?: Record<string, unknown>,
): void {
  const apiKey = typeof window !== "undefined" ? import.meta.env.VITE_POSTHOG_KEY?.trim() : undefined;
  if (!apiKey) {
    return;
  }

  if (!posthogInstance || !posthogInitialized) {
    if (eventQueue.length < 50) {
      eventQueue.push({ eventName, properties });
    }
    return;
  }

  try {
    posthogInstance.capture(eventName, properties);
  } catch {
    // Fail silently — analytics must never disrupt user experience
  }
}

/**
 * Helper to reset internal state (used primarily in test suites).
 */
export function resetPostHogState(): void {
  posthogInitialized = false;
  posthogInstance = null;
  initPromise = null;
  eventQueue.length = 0;
}
