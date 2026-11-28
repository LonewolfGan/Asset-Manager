import { logger } from "./logger.js";

/**
 * Pings the Better Stack Heartbeat endpoint to signal that background daemons
 * and scheduled workers (temp file cleanup, queue management) are healthy.
 *
 * If BETTERSTACK_HEARTBEAT_URL is unset, this is a zero-overhead no-op.
 * Any network failures are captured safely without interrupting background tasks.
 *
 * @param url Optional explicit heartbeat URL; defaults to BETTERSTACK_HEARTBEAT_URL
 * @param fetchFn Dependency injection for fetch (default: global fetch)
 * @returns Promise<boolean> indicating whether the heartbeat succeeded or was skipped
 */
export async function sendHeartbeat(
  url?: string,
  fetchFn: typeof fetch = globalThis.fetch,
): Promise<boolean> {
  const targetUrl = (url ?? process.env["BETTERSTACK_HEARTBEAT_URL"])?.trim();

  if (!targetUrl) {
    return true;
  }

  try {
    const res = await fetchFn(targetUrl, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      logger.debug({ url: targetUrl, status: res.status }, "Better Stack heartbeat signal dispatched");
      return true;
    }

    logger.warn({ url: targetUrl, status: res.status }, "Better Stack heartbeat responded with non-200 status");
    return false;
  } catch (err) {
    logger.warn({ err, url: targetUrl }, "Failed to send Better Stack heartbeat ping");
    return false;
  }
}
