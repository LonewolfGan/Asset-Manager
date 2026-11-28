import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      id?: string | number;
    }
  }
}

/**
 * Request ID correlation middleware.
 * Reads existing `x-request-id` header or generates a random UUID v4.
 * Attaches to `req.id` for Pino logging and sets `X-Request-Id` response header.
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incomingId = req.headers["x-request-id"];
  const requestId = typeof incomingId === "string" && incomingId.trim()
    ? incomingId.trim()
    : randomUUID();

  req.id = requestId;
  res.setHeader("x-request-id", requestId);
  next();
}
