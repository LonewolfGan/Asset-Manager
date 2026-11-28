import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  initClientSentry,
  isClientSentryActive,
  captureClientException,
  addClientBreadcrumb,
} from "@/lib/sentry";

describe("Client Sentry Telemetry Module", () => {
  const originalDsn = import.meta.env.VITE_SENTRY_DSN;

  afterEach(() => {
    import.meta.env.VITE_SENTRY_DSN = originalDsn;
  });

  it("gracefully disables Sentry when VITE_SENTRY_DSN is empty or not set", () => {
    import.meta.env.VITE_SENTRY_DSN = "";
    const active = initClientSentry();
    expect(active).toBe(false);
    expect(isClientSentryActive()).toBe(false);
  });

  it("handles captureClientException safely when Sentry is disabled without throwing", () => {
    import.meta.env.VITE_SENTRY_DSN = "";
    initClientSentry();

    expect(() => {
      captureClientException(new Error("Test client error"), { component: "TestDropzone" });
    }).not.toThrow();
  });

  it("handles addClientBreadcrumb safely when Sentry is disabled without throwing", () => {
    import.meta.env.VITE_SENTRY_DSN = "";
    initClientSentry();

    expect(() => {
      addClientBreadcrumb("tool-event", "pdf-convert-started", { sizeMb: 5 });
    }).not.toThrow();
  });

  it("initializes successfully when a valid DSN is provided", () => {
    import.meta.env.VITE_SENTRY_DSN = "https://examplePublicKey@o0.ingest.sentry.io/0";
    const active = initClientSentry();
    expect(active).toBe(true);
    expect(isClientSentryActive()).toBe(true);
  });
});
