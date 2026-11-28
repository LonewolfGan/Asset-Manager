import { initServerSentry, captureServerException, flushServerSentry } from "./lib/sentry.js";

// Top-level Sentry initialization before any modules register handlers
initServerSentry();

import app from "./app.js";
import { logger, flushLogs } from "./lib/logger.js";
import { warmupRembg, checkGotenbergStatus } from "./warmup.js";
import { startTempCleanupSchedule } from "./lib/temp-cleanup.js";
import { initConversionQueue } from "./lib/queue.js";

// Global process exception safety nets
process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled Promise Rejection");
  captureServerException(reason, { source: "unhandledRejection" });
});

process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "Fatal Uncaught Exception — terminating process");
  captureServerException(err, { source: "uncaughtException" });
  process.exit(1);
});

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  // Start periodic orphan temp directory cleanup (every 15 mins)
  startTempCleanupSchedule();

  // Check Gotenberg warm pool availability
  checkGotenbergStatus();

  // Initialize BullMQ conversion queue (with resilient in-memory fallback)
  initConversionQueue();

  // Warm up the rembg model in the background so it's cached for first user request.
  warmupRembg();
});

// Graceful shutdown handling for container stops (SIGTERM / SIGINT)
function gracefulShutdown(signal: string) {
  logger.info({ signal }, "Received shutdown signal — draining active connections");
  server.close(async () => {
    logger.info("HTTP server closed successfully — flushing telemetry and exiting");
    await Promise.allSettled([
      flushServerSentry(2000),
      flushLogs(),
    ]);
    process.exit(0);
  });

  setTimeout(() => {
    logger.error("Forced process shutdown after 10s timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

