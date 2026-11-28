import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      id?: string | number;
    }
  }
}

const VALID_REQUEST_ID_REGEX = /^[a-zA-Z0-9_\-]{1,64}$/;

/**
 * Request ID correlation middleware.
 * Reads existing `x-request-id` header (if valid format and <= 64 chars) or generates a random UUID v4.
 * Attaches to `req.id` for Pino logging and sets `X-Request-Id` response header.
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && VALID_REQUEST_ID_REGEX.test(incomingId.trim())
      ? incomingId.trim()
      : randomUUID();

  req.id = requestId;
  res.setHeader("x-request-id", requestId);
  next();
}
