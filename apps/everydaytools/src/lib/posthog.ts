import posthog from "posthog-js";

let posthogInitialized = false;

/**
 * Initializes PostHog Product Analytics on the client side if VITE_POSTHOG_KEY is configured.
 * Configured with strict privacy defaults (no PII, masked inputs for session recording).
 * If omitted, runs in zero-overhead no-op mode.
 *
 * @returns boolean indicating whether PostHog was successfully initialized
 */
export function initPostHog(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const apiKey = import.meta.env.VITE_POSTHOG_KEY?.trim();

  if (!apiKey) {
    posthogInitialized = false;
    return false;
  }

  try {
    const apiHost = import.meta.env.VITE_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com";

    posthog.init(apiKey, {
      api_host: apiHost,
      // Disable noisy auto-click tracking — we use explicit high-value product events
      autocapture: false,
      capture_pageview: true,
      capture_pageleave: true,
      persistence: "localStorage+cookie",
      // Strict privacy masking for session replays
      mask_all_text: true,
      mask_all_element_attributes: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "*",
      },
    });

    posthogInitialized = true;
    return true;
  } catch {
    posthogInitialized = false;
    return false;
  }
}

/**
 * Checks if PostHog tracking is actively initialized.
 */
export function isPostHogActive(): boolean {
  return posthogInitialized;
}

/**
 * Dispatches a custom event to PostHog if initialized.
 * Gracefully silences all errors so application flows are never interrupted.
 */
export function capturePostHogEvent(
  eventName: string,
  properties?: Record<string, unknown>,
): void {
  if (!posthogInitialized) {
    return;
  }

  try {
    posthog.capture(eventName, properties);
  } catch {
    // Fail silently — analytics must never disrupt user experience
  }
}

/**
 * Helper to reset internal state (used primarily in test suites).
 */
export function resetPostHogState(): void {
  posthogInitialized = false;
}
