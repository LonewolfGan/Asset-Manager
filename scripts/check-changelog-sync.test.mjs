import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractToolSlugs, evaluateChangelogRequirement } from "./check-changelog-sync.mjs";

describe("Smart Changelog Synchronization Guardrail", () => {
  const baseConfig = `
    export const tools = [
      { slug: 'pdf-merge', title: 'Merge PDF' },
      { slug: 'pdf-split', title: 'Split PDF' },
    ];
  `;

  it("extracts tool slugs from tools.config.ts content", () => {
    assert.deepEqual(extractToolSlugs(baseConfig), ["pdf-merge", "pdf-split"]);
  });

  it("passes without changelog edits when no tools were added or removed", () => {
    const res = evaluateChangelogRequirement({
      baseToolsSource: baseConfig,
      headToolsSource: baseConfig.replace("Split PDF", "Split PDF Fast"),
      changedFiles: ["apps/everydaytools/src/config/tools.config.ts"],
    });
    assert.equal(res.ok, true);
    assert.deepEqual(res.added, []);
    assert.deepEqual(res.removed, []);
  });

  it("blocks when a new tool is added without updating changelog-data.ts", () => {
    const headConfig = `
      export const tools = [
        { slug: 'pdf-merge', title: 'Merge PDF' },
        { slug: 'pdf-split', title: 'Split PDF' },
        { slug: 'pdf-sign', title: 'Sign PDF' },
      ];
    `;
    const res = evaluateChangelogRequirement({
      baseToolsSource: baseConfig,
      headToolsSource: headConfig,
      changedFiles: ["apps/everydaytools/src/config/tools.config.ts"],
    });
    assert.equal(res.ok, false);
    assert.deepEqual(res.added, ["pdf-sign"]);
  });

  it("passes when a new tool is added and changelog-data.ts is updated", () => {
    const headConfig = `
      export const tools = [
        { slug: 'pdf-merge', title: 'Merge PDF' },
        { slug: 'pdf-split', title: 'Split PDF' },
        { slug: 'pdf-sign', title: 'Sign PDF' },
      ];
    `;
    const res = evaluateChangelogRequirement({
      baseToolsSource: baseConfig,
      headToolsSource: headConfig,
      changedFiles: [
        "apps/everydaytools/src/config/tools.config.ts",
        "apps/everydaytools/src/config/changelog-data.ts",
      ],
    });
    assert.equal(res.ok, true);
  });
});
