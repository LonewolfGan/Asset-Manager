import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";
import { requestIdMiddleware } from "./request-id.js";

describe("Request ID Middleware (TDD)", () => {
  it("generates a new valid UUID request id if none is provided in headers", () => {
    const req = {
      headers: {},
    } as unknown as Request;

    const headersSent: Record<string, string> = {};
    const res = {
      setHeader(name: string, value: string) {
        headersSent[name.toLowerCase()] = value;
      },
    } as unknown as Response;

    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    requestIdMiddleware(req, res, next);

    assert.strictEqual(nextCalled, true);
    assert.ok(req.id, "req.id should be set");
    assert.strictEqual(typeof req.id, "string");
    // Verify UUID v4 regex
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    assert.match(req.id as string, uuidRegex);
    assert.strictEqual(headersSent["x-request-id"], req.id);
  });

  it("preserves incoming x-request-id header when provided", () => {
    const incomingId = "client-req-abc-12345";
    const req = {
      headers: {
        "x-request-id": incomingId,
      },
    } as unknown as Request;

    const headersSent: Record<string, string> = {};
    const res = {
      setHeader(name: string, value: string) {
        headersSent[name.toLowerCase()] = value;
      },
    } as unknown as Response;

    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    requestIdMiddleware(req, res, next);

    assert.strictEqual(nextCalled, true);
    assert.strictEqual(req.id, incomingId);
    assert.strictEqual(headersSent["x-request-id"], incomingId);
  });

  it("replaces invalid or malicious incoming x-request-id with a fresh UUID", () => {
    const maliciousId = "invalid\r\nHeader-Injection: true; evil='char'";
    const req = {
      headers: {
        "x-request-id": maliciousId,
      },
    } as unknown as Request;

    const headersSent: Record<string, string> = {};
    const res = {
      setHeader(name: string, value: string) {
        headersSent[name.toLowerCase()] = value;
      },
    } as unknown as Response;

    let nextCalled = false;
    const next: NextFunction = () => {
      nextCalled = true;
    };

    requestIdMiddleware(req, res, next);

    assert.strictEqual(nextCalled, true);
    assert.notStrictEqual(req.id, maliciousId);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    assert.match(req.id as string, uuidRegex);
    assert.strictEqual(headersSent["x-request-id"], req.id);
  });
});
