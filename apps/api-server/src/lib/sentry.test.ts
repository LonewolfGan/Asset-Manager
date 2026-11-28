import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { initServerSentry, isSentryActive, captureServerException, flushServerSentry } from "./sentry.js";

describe("Server Sentry Telemetry Module (TDD)", () => {
  const originalDsn = process.env["SENTRY_DSN"];

  afterEach(() => {
    if (originalDsn !== undefined) {
      process.env["SENTRY_DSN"] = originalDsn;
    } else {
      delete process.env["SENTRY_DSN"];
    }
  });

  it("safely disables Sentry when SENTRY_DSN is not provided", () => {
    delete process.env["SENTRY_DSN"];
    const enabled = initServerSentry();
    assert.strictEqual(enabled, false);
    assert.strictEqual(isSentryActive(), false);
  });

  it("handles captureServerException gracefully even when Sentry is disabled", () => {
    delete process.env["SENTRY_DSN"];
    initServerSentry();

    // Should not throw
    assert.doesNotThrow(() => {
      captureServerException(new Error("Test error"), { testExtra: "123" });
    });
  });

  it("handles flushServerSentry gracefully when disabled", async () => {
    delete process.env["SENTRY_DSN"];
    initServerSentry();
    const flushed = await flushServerSentry(500);
    assert.strictEqual(flushed, true);
  });

  it("activates when valid DSN is provided", () => {
    process.env["SENTRY_DSN"] = "https://examplePublicKey@o0.ingest.sentry.io/0";
    const enabled = initServerSentry();
    assert.strictEqual(enabled, true);
    assert.strictEqual(isSentryActive(), true);
  });
});

