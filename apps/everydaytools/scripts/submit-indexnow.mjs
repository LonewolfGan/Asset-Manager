#!/usr/bin/env node
/**
 * EverydayTools — Instant Search Engine Indexing via IndexNow Protocol
 *
 * Submits all public URLs to the IndexNow API (Bing, Yandex, Seznam, Naver).
 * Spec: https://www.indexnow.org/documentation
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs              # Submits to IndexNow API
 *   node scripts/submit-indexnow.mjs --dry-run    # Inspects URLs and payload without network request
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DEFAULT_HOST = 'everydaytools.qzz.io';
const INDEXNOW_API_ENDPOINT = 'https://api.indexnow.org/indexnow';

/**
 * Discovers the 32-character hex IndexNow key from the public directory.
 */
export function getIndexNowKey(publicDir = resolve(ROOT, 'public')) {
  if (!existsSync(publicDir)) {
    throw new Error(`Public directory not found at: ${publicDir}`);
  }

  const files = readdirSync(publicDir);
  const keyFile = files.find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));

  if (!keyFile) {
    throw new Error('No 32-hex IndexNow key file found in public/ directory.');
  }

  const keyPath = resolve(publicDir, keyFile);
  return readFileSync(keyPath, 'utf-8').trim();
}

/**
 * Extracts all unique URLs from sitemap.xml and ensures root URL is included.
 */
export function getIndexNowUrls(sitemapPath = resolve(ROOT, 'public/sitemap.xml'), host = DEFAULT_HOST) {
  if (!existsSync(sitemapPath)) {
    throw new Error(`Sitemap not found at: ${sitemapPath}`);
  }

  const xmlContent = readFileSync(sitemapPath, 'utf-8');
  const locMatches = [...xmlContent.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

  const urls = new Set(locMatches);
  urls.add(`https://${host}/`);

  return Array.from(urls);
}

/**
 * Formats payload according to IndexNow standard JSON schema.
 */
export function buildIndexNowPayload({ host = DEFAULT_HOST, key, keyLocation, urls = [] }) {
  if (!key) {
    throw new Error('IndexNow key is required.');
  }

  return {
    host,
    key,
    keyLocation: keyLocation || `https://${host}/${key}.txt`,
    urlList: urls,
  };
}

/**
 * Submits URL list to IndexNow API endpoint.
 */
export async function submitToIndexNow({
  host = DEFAULT_HOST,
  key,
  urls,
  endpoint = INDEXNOW_API_ENDPOINT,
  dryRun = false,
} = {}) {
  const publicDir = resolve(ROOT, 'public');
  const resolvedKey = key || getIndexNowKey(publicDir);
  const resolvedUrls = urls || getIndexNowUrls(resolve(publicDir, 'sitemap.xml'), host);

  const payload = buildIndexNowPayload({
    host,
    key: resolvedKey,
    urls: resolvedUrls,
  });

  console.log(`\n==========================================================`);
  console.log(`⚡ IndexNow Submission: ${host}`);
  console.log(`🔑 Key: ${resolvedKey}`);
  console.log(`📄 Key Location: ${payload.keyLocation}`);
  console.log(`🌐 Total URLs to Index: ${resolvedUrls.length}`);
  console.log(`==========================================================\n`);

  if (dryRun) {
    console.log('[DRY RUN] IndexNow payload prepared successfully. No network call sent.');
    return { ok: true, status: 200, dryRun: true, count: resolvedUrls.length };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 200 || res.status === 202) {
      console.log(`✅ IndexNow HTTP ${res.status}: ${res.status === 200 ? 'OK - URLs Submitted' : 'Accepted - Key Pending Validation'}`);
      return { ok: true, status: res.status, count: resolvedUrls.length };
    }

    const text = await res.text();
    if (res.status === 403) {
      console.warn(`⚠️ IndexNow HTTP 403: Key file not reachable on public host yet.`);
      console.warn(`   Once changes are deployed to https://${host}/${resolvedKey}.txt, Bing will automatically validate.`);
    } else {
      console.error(`❌ IndexNow HTTP ${res.status}: ${text}`);
    }

    return { ok: false, status: res.status, error: text, count: resolvedUrls.length };
  } catch (err) {
    console.error('❌ IndexNow submission error:', err.message);
    return { ok: false, status: 0, error: err.message, count: resolvedUrls.length };
  }
}

// Direct CLI Execution
const isCLI = process.argv[1] && process.argv[1].endsWith('submit-indexnow.mjs');
if (isCLI) {
  const isDryRun = process.argv.includes('--dry-run');
  submitToIndexNow({ dryRun: isDryRun })
    .then((result) => {
      if (!result.ok && !isDryRun && result.status !== 403) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error('Fatal IndexNow error:', err);
      process.exitCode = 1;
    });
}
