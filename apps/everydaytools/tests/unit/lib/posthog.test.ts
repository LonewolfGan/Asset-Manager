import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import posthog from "posthog-js";
import {
  initPostHog,
  isPostHogActive,
  capturePostHogEvent,
  resetPostHogState,
} from "@/lib/posthog";

describe("PostHog Product Analytics Module (TDD)", () => {
  const originalKey = import.meta.env.VITE_POSTHOG_KEY;
  const originalHost = import.meta.env.VITE_POSTHOG_HOST;

  beforeEach(() => {
    resetPostHogState();
  });

  afterEach(() => {
    import.meta.env.VITE_POSTHOG_KEY = originalKey;
    import.meta.env.VITE_POSTHOG_HOST = originalHost;
    resetPostHogState();
  });

  it("safely stays disabled when VITE_POSTHOG_KEY is not configured", async () => {
    import.meta.env.VITE_POSTHOG_KEY = "";
    const enabled = await initPostHog();
    expect(enabled).toBe(false);
    expect(isPostHogActive()).toBe(false);
  });

  it("handles capturePostHogEvent safely without throwing when disabled", async () => {
    import.meta.env.VITE_POSTHOG_KEY = "";
    await initPostHog();

    expect(() => {
      capturePostHogEvent("tool_started", { tool: "pdf-compress" });
    }).not.toThrow();
  });

  it("initializes posthog with privacy safeguards when valid key is provided", async () => {
    import.meta.env.VITE_POSTHOG_KEY = "phc_test123456789";
    import.meta.env.VITE_POSTHOG_HOST = "https://eu.i.posthog.com";

    const initSpy = vi.spyOn(posthog, "init").mockImplementation((_key, opts) => {
      opts?.loaded?.(posthog);
      return posthog;
    });

    const enabled = await initPostHog();
    expect(enabled).toBe(true);
    expect(isPostHogActive()).toBe(true);
    expect(initSpy).toHaveBeenCalledWith(
      "phc_test123456789",
      expect.objectContaining({
        api_host: "https://eu.i.posthog.com",
        autocapture: false,
      }),
    );

    initSpy.mockRestore();
  });

  it("forwards events to posthog.capture when active", async () => {
    import.meta.env.VITE_POSTHOG_KEY = "phc_test123456789";
    const initSpy = vi.spyOn(posthog, "init").mockImplementation((_key, opts) => {
      opts?.loaded?.(posthog);
      return posthog;
    });
    const captureSpy = vi.spyOn(posthog, "capture").mockImplementation(() => undefined);

    await initPostHog();
    capturePostHogEvent("tool_completed", { tool: "image-convert", duration_ms: 120 });

    expect(captureSpy).toHaveBeenCalledWith("tool_completed", {
      tool: "image-convert",
      duration_ms: 120,
    });

    initSpy.mockRestore();
    captureSpy.mockRestore();
  });
});
