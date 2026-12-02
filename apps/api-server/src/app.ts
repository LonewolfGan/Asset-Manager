import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import fs from "fs";

// Load local .env file safely if present
if (typeof process.loadEnvFile === "function") {
  const localEnvPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(localEnvPath)) {
    try {
      process.loadEnvFile(localEnvPath);
    } catch {
      // Ignored in containerized production where env comes from system
    }
  }
}

import router from "./routes/index.js";
import { logger } from "./lib/logger.js";
import { requestIdMiddleware } from "./middlewares/request-id.js";
import { captureServerException } from "./lib/sentry.js";

const app: Express = express();
app.disable("x-powered-by");
const trustProxyEnv = process.env["TRUST_PROXY"];
const trustProxy = trustProxyEnv === undefined
  ? 1
  : trustProxyEnv === "true"
    ? true
    : trustProxyEnv === "false"
      ? false
      : parseInt(trustProxyEnv, 10) || 1;
app.set("trust proxy", trustProxy);

// Security Headers: enforce strict defense against clickjacking, sniffing, and MIME confusion
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env["NODE_ENV"] === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }
  next();
});

// Attach correlation ID to req.id and set X-Request-Id response header
app.use(requestIdMiddleware);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Explicit CORS allowlist — configurable via environment variables.
// FRONTEND_URL: single origin or comma-separated list (e.g. "https://a.com,https://b.com")
// CORS_EXTRA_ORIGINS: additional comma-separated origins appended to the list
const parsedEnvOrigins = [
  ...(process.env["FRONTEND_URL"] ?? "https://everydaytools.qzz.io")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  ...(process.env["CORS_EXTRA_ORIGINS"] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];

const CORS_ORIGINS = [
  ...parsedEnvOrigins,
  "http://localhost:5000",
  "http://localhost:3000",
];

logger.info({ corsOrigins: CORS_ORIGINS }, "CORS allowlist");

const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Allow requests with no Origin header (curl, server-to-server, same-origin)
    if (!origin || CORS_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn({ origin }, "CORS: blocked origin");
      callback(new Error(`CORS: origin "${origin}" not allowed`));
    }
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
  credentials: false,
  maxAge: 86400,
});

app.use(corsMiddleware);

// Handle OPTIONS preflight for all routes (must use same middleware for consistent headers)
app.options("/*splat", corsMiddleware);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api", router);

// In production, serve the built frontend static files.
// The frontend is built to artifacts/everydaytools/dist/public.
// process.cwd() is the api-server package directory (pnpm changes to it).
if (process.env["NODE_ENV"] === "production") {
  const frontendDist = path.join(process.cwd(), "..", "everydaytools", "dist", "public");

  if (fs.existsSync(frontendDist)) {
    logger.info({ frontendDist }, "Serving frontend static files");

    app.use(
      express.static(frontendDist, {
        maxAge: "1y",
        immutable: true,
        index: false,
      }),
    );

    // SPA catch-all: serve index.html for any non-API, non-asset request
    app.get("/*splat", (_req, res) => {
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  } else {
    logger.warn({ frontendDist }, "Frontend dist not found — static serving skipped");
  }
}

// Keep CORS headers on unexpected 500 responses as well as successful responses.
// This is intentionally after every route and static handler.
app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (res.headersSent) {
    return _next(err);
  }

  const origin = req.headers.origin;

  if (origin && CORS_ORIGINS.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }

  logger.error({ err, url: req.url, method: req.method }, "Unhandled error");
  captureServerException(err, {
    requestId: req.id,
    url: req.url,
    method: req.method,
  });
  const isDev = process.env["NODE_ENV"] !== "production";
  const message = isDev
    ? (err instanceof Error ? err.message : "An unexpected server error occurred")
    : "An unexpected server error occurred";
  res.status(500).json({
    error: true,
    code: "INTERNAL_ERROR",
    message,
    requestId: req.id,
  });
});

export default app;
