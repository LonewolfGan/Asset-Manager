import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { sendHeartbeat } from "./heartbeat.js";

describe("Better Stack Heartbeat Module (TDD)", () => {
  const originalEnvUrl = process.env["BETTERSTACK_HEARTBEAT_URL"];

  afterEach(() => {
    if (originalEnvUrl !== undefined) {
      process.env["BETTERSTACK_HEARTBEAT_URL"] = originalEnvUrl;
    } else {
      delete process.env["BETTERSTACK_HEARTBEAT_URL"];
    }
  });

  it("returns true as no-op when no heartbeat URL is configured", async () => {
    delete process.env["BETTERSTACK_HEARTBEAT_URL"];
    const sent = await sendHeartbeat();
    assert.strictEqual(sent, true);
  });

  it("sends HTTP GET/POST ping when heartbeat URL is provided", async () => {
    let calledUrl = "";
    const mockFetch = mock.fn(async (url: string | URL | Request) => {
      calledUrl = String(url);
      return new Response("ok", { status: 200 });
    });

    const targetUrl = "https://uptime.betterstack.com/api/v1/heartbeat/test-token-123";
    const sent = await sendHeartbeat(targetUrl, mockFetch as unknown as typeof fetch);

    assert.strictEqual(sent, true);
    assert.strictEqual(calledUrl, targetUrl);
    assert.strictEqual(mockFetch.mock.callCount(), 1);
  });

  it("uses BETTERSTACK_HEARTBEAT_URL from environment when not passed explicitly", async () => {
    const envUrl = "https://uptime.betterstack.com/api/v1/heartbeat/env-token-456";
    process.env["BETTERSTACK_HEARTBEAT_URL"] = envUrl;

    let calledUrl = "";
    const mockFetch = mock.fn(async (url: string | URL | Request) => {
      calledUrl = String(url);
      return new Response("ok", { status: 200 });
    });

    const sent = await sendHeartbeat(undefined, mockFetch as unknown as typeof fetch);

    assert.strictEqual(sent, true);
    assert.strictEqual(calledUrl, envUrl);
  });

  it("handles fetch failure gracefully without throwing or crashing", async () => {
    const mockFetch = mock.fn(async () => {
      throw new Error("Network timeout or unreachable host");
    });

    const sent = await sendHeartbeat(
      "https://uptime.betterstack.com/api/v1/heartbeat/error-case",
      mockFetch as unknown as typeof fetch,
    );

    assert.strictEqual(sent, false);
  });

  it("handles non-200 responses gracefully", async () => {
    const mockFetch = mock.fn(async () => {
      return new Response("Not found", { status: 404 });
    });

    const sent = await sendHeartbeat(
      "https://uptime.betterstack.com/api/v1/heartbeat/invalid",
      mockFetch as unknown as typeof fetch,
    );

    assert.strictEqual(sent, false);
  });
});
