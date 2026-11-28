import pino from "pino";
import { Logtail } from "@logtail/node";
import { LogtailStream } from "@logtail/pino";

const isProduction = process.env.NODE_ENV === "production";
const logtailToken = process.env.BETTERSTACK_LOGS_TOKEN ?? process.env.LOGTAIL_SOURCE_TOKEN;
const logtailEndpoint = process.env.BETTERSTACK_LOGS_ENDPOINT;

let logtailClient: Logtail | null = null;

const redact = [
  "req.headers.authorization",
  "req.headers.cookie",
  "res.headers['set-cookie']",
];

function createLogger() {
  const level = process.env.LOG_LEVEL ?? "info";

  if (!isProduction) {
    return pino({
      level,
      redact,
      transport: {
        target: "pino-pretty",
        options: { colorize: true },
      },
    });
  }

  // In production, if Better Stack Logs token is set, broadcast to both stdout and Better Stack
  if (logtailToken) {
    try {
      const endpoint = logtailEndpoint?.trim()
        ? (logtailEndpoint.startsWith("http") ? logtailEndpoint.trim() : `https://${logtailEndpoint.trim()}`)
        : undefined;
      logtailClient = new Logtail(logtailToken, {
        ...(endpoint ? { endpoint } : {}),
      });
      const stream = new LogtailStream(logtailClient);
      return pino(
        { level, redact },
        pino.multistream([
          { stream: process.stdout },
          { stream },
        ]),
      );
    } catch {
      // Fallback silently to standard stdout logging
    }
  }

  return pino({ level, redact });
}

export const logger = createLogger();

/**
 * Flushes pending buffered log items to Better Stack before process termination.
 */
export async function flushLogs(): Promise<void> {
  if (logtailClient) {
    try {
      await logtailClient.flush();
    } catch {
      // Ignore flush failures on exit
    }
  }
}
