#!/usr/bin/env node
/**
 * Smart Changelog Guardrail:
 * Only requires an update to apps/everydaytools/src/config/changelog-data.ts
 * when tools are added or removed in apps/everydaytools/src/config/tools.config.ts.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TOOLS_CONFIG_PATH = "apps/everydaytools/src/config/tools.config.ts";
const CHANGELOG_DATA_PATH = "apps/everydaytools/src/config/changelog-data.ts";

export function extractToolSlugs(sourceText) {
  return [...sourceText.matchAll(/\bslug:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
}

export function evaluateChangelogRequirement({ baseToolsSource, headToolsSource, changedFiles }) {
  const baseSet = new Set(extractToolSlugs(baseToolsSource));
  const headSet = new Set(extractToolSlugs(headToolsSource));

  const added = [...headSet].filter((s) => !baseSet.has(s));
  const removed = [...baseSet].filter((s) => !headSet.has(s));

  if (added.length === 0 && removed.length === 0) {
    return { ok: true, added, removed };
  }

  const changelogUpdated = changedFiles.includes(CHANGELOG_DATA_PATH);
  return { ok: changelogUpdated, added, removed };
}

function tryGit(args) {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function resolveBaseRef() {
  if (process.env.GITHUB_BASE_REF) {
    return `origin/${process.env.GITHUB_BASE_REF}`;
  }
  const eventBefore = process.env.GITHUB_EVENT_BEFORE?.trim();
  if (eventBefore && !/^0+$/.test(eventBefore) && tryGit(["rev-parse", "--verify", eventBefore])) {
    return eventBefore;
  }
  const upstream = tryGit(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  if (upstream) return upstream;
  if (tryGit(["rev-parse", "--verify", "origin/main"])) return "origin/main";
  if (tryGit(["rev-parse", "--verify", "HEAD~1"])) return "HEAD~1";
  return null;
}

function runCli() {
  const baseRef = resolveBaseRef();
  if (!baseRef) {
    console.log("✔ Changelog sync skipped (no base git ref available).");
    return;
  }

  const headSha = tryGit(["rev-parse", "HEAD"]);
  let mergeBase = tryGit(["merge-base", baseRef, "HEAD"]) ?? baseRef;
  if (headSha && mergeBase === headSha && tryGit(["rev-parse", "--verify", "HEAD~1"])) {
    mergeBase = "HEAD~1";
  }

  const diffOutput = tryGit(["diff", "--name-only", `${mergeBase}..HEAD`]) ?? "";
  const changedFiles = diffOutput ? diffOutput.split("\n").filter(Boolean) : [];

  if (!changedFiles.includes(TOOLS_CONFIG_PATH)) {
    console.log("✔ Changelog sync OK (no tool catalog changes).");
    return;
  }

  const baseToolsSource = tryGit(["show", `${mergeBase}:${TOOLS_CONFIG_PATH}`]);
  if (baseToolsSource === null) {
    console.log("✔ Changelog sync OK (initial tools catalog commit).");
    return;
  }

  const headToolsSource =
    tryGit(["show", `HEAD:${TOOLS_CONFIG_PATH}`]) ?? readFileSync(TOOLS_CONFIG_PATH, "utf8");
  const result = evaluateChangelogRequirement({ baseToolsSource, headToolsSource, changedFiles });

  if (!result.ok) {
    console.error("❌ Tool catalog changed without updating changelog-data.ts:");
    if (result.added.length) console.error(`   + Added tools:   ${result.added.join(", ")}`);
    if (result.removed.length) console.error(`   - Removed tools: ${result.removed.join(", ")}`);
    console.error(`   Please add/update a release entry in ${CHANGELOG_DATA_PATH}.`);
    process.exit(1);
  }

  console.log("✔ Changelog sync OK.");
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  runCli();
}
