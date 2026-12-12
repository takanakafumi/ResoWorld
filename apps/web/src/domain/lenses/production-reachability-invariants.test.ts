import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { recognitionLensDefinitions } from "@/app/review/use-atlas-lens-state";
import {
  registeredLensTopics,
  type LensPerspectiveId,
} from "@/domain/lens-packs/knowledge-registry";
import { resolveLensTopics } from "@/domain/lenses/topic-resolver";
import { TOPIC_STRUCTURAL_GUIDES } from "@/domain/lenses/structural-guides";
import { listRegisteredTopicVisuals } from "@/domain/lenses/topic-visuals";
import type {
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

const INTENTIONAL_NON_RUNTIME_MODULES: Record<string, string> = {
  "domain/knowledge/fixtures.ts": "Shared Vitest fixtures referenced only from *.test.ts suites",
  "domain/ontology/adr-index.ts": "Architecture governance ADR metadata audited by ontology-invariants.test.ts",
  "domain/ontology/ontology-audit.ts": "CI-only ontology auditor invoked by ontology-invariants.test.ts",
  "test/server-only.ts": "Vitest alias stub for Next.js server-only marker in vitest.gold.config.mts",
};

function toPosix(filePath: string): string {
  return filePath.split(path.sep).join("/");
}

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(fullPath));
    } else {
      out.push(fullPath);
    }
  }
  return out;
}

function isRuntimeCodeFile(filePath: string): boolean {
  if (!/\.tsx?$/.test(filePath)) return false;
  if (filePath.endsWith(".d.ts")) return false;
  if (/\.test\.tsx?$/.test(filePath) || /\.spec\.tsx?$/.test(filePath)) return false;
  return true;
}

function resolveRelativeOrAliasImport(
  fromFile: string,
  specifier: string,
  srcRoot: string,
): string | null {
  let base: string;
  if (specifier.startsWith("@/")) {
    base = path.join(srcRoot, specifier.slice(2));
  } else if (specifier.startsWith("./") || specifier.startsWith("../")) {
    base = path.resolve(path.dirname(fromFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];

  if (base.endsWith(".js") || base.endsWith(".mjs")) {
    const stem = base.replace(/\.m?js$/, "");
    candidates.push(`${stem}.ts`, `${stem}.tsx`);
  }

  for (const candidate of candidates) {
    if (
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile() &&
      isRuntimeCodeFile(candidate)
    ) {
      return path.resolve(candidate);
    }
  }
  return null;
}

describe("Production Reachability & 5-Layer LENS Bijection Invariants (AGENTS.md 原則2 CI Guard)", () => {
  it("Invariant 1: Zero Test-Locked Legacy - Every non-test src module is reachable from Next.js App Router or CLI scripts", () => {
    const webRoot = path.resolve(__dirname, "../../..");
    const srcRoot = path.join(webRoot, "src");
    const scriptsRoot = path.join(webRoot, "scripts");

    const srcCodeFiles = walkFiles(srcRoot).filter(isRuntimeCodeFile).map((f) => path.resolve(f));
    const scriptCodeFiles = walkFiles(scriptsRoot).filter(isRuntimeCodeFile).map((f) => path.resolve(f));

    const nextEntryRegex =
      /\/src\/app\/(?:.*\/)?(page|layout|loading|error|not-found|route|global-error|template|default|middleware)\.tsx?$/;
    const seeds = [
      ...srcCodeFiles.filter((filePath) => nextEntryRegex.test(toPosix(filePath))),
      ...scriptCodeFiles,
    ];
    expect(seeds.length).toBeGreaterThanOrEqual(10);

    const visited = new Set<string>(seeds);
    const queue = [...seeds];
    const importRegex =
      /(?:import|export)\s+(?:type\s+)?(?:[^;]*?\bfrom\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']/g;

    while (queue.length > 0) {
      const current = queue.shift()!;
      const sourceText = fs.readFileSync(current, "utf8");
      for (const match of sourceText.matchAll(importRegex)) {
        const specifier = match[1] ?? match[2];
        if (!specifier) continue;
        const resolved = resolveRelativeOrAliasImport(current, specifier, srcRoot);
        if (resolved && !visited.has(resolved)) {
          visited.add(resolved);
          queue.push(resolved);
        }
      }
    }

    const unreachableRelative = srcCodeFiles
      .filter((filePath) => !visited.has(filePath))
      .map((filePath) => toPosix(path.relative(srcRoot, filePath)))
      .sort();

    const unexpectedUnreachable = unreachableRelative.filter(
      (relPath) => !(relPath in INTENTIONAL_NON_RUNTIME_MODULES),
    );
    expect(
      unexpectedUnreachable,
      `Found unreachable non-test src modules (Test-Locked Legacy or dead code): ${unexpectedUnreachable.join(", ")}`,
    ).toEqual([]);

    const unreachableSet = new Set(unreachableRelative);
    for (const allowlisted of Object.keys(INTENTIONAL_NON_RUNTIME_MODULES)) {
      const absAllowlisted = path.join(srcRoot, allowlisted);
      expect(
        fs.existsSync(absAllowlisted),
        `Stale allowlist entry (file deleted): ${allowlisted}`,
      ).toBe(true);
      expect(
        unreachableSet.has(allowlisted),
        `Stale allowlist entry (now reachable from runtime): ${allowlisted}`,
      ).toBe(true);
    }
  });

  it("Invariant 2: Dataset topicId/lensId Integrity - Zero broken topic links in published Atlas suggestions and connections", () => {
    const dataset = publishedDataset as unknown as ReviewDataset;
    const atlas = dataset.atlas as {
      suggestions?: ReviewExplorationSuggestion[];
      connections?: ReviewAtlasConnection[];
    };
    const topicById = new Map(registeredLensTopics.map((topic) => [topic.id, topic]));

    for (const suggestion of atlas.suggestions ?? []) {
      if (!suggestion.topicId) continue;
      const registered = topicById.get(suggestion.topicId);
      expect(
        registered,
        `Suggestion "${suggestion.id}" references unknown topicId "${suggestion.topicId}"`,
      ).toBeDefined();
      if (suggestion.lensId && registered) {
        expect(
          suggestion.lensId,
          `Suggestion "${suggestion.id}" lensId "${suggestion.lensId}" disagrees with topic "${suggestion.topicId}" perspectiveId "${registered.perspectiveId}"`,
        ).toBe(registered.perspectiveId);
      }
    }

    for (const connection of atlas.connections ?? []) {
      if (!connection.topicId) continue;
      const registered = topicById.get(connection.topicId);
      expect(
        registered,
        `Connection "${connection.id}" references unknown topicId "${connection.topicId}"`,
      ).toBeDefined();
      if (connection.lensId && registered) {
        expect(
          connection.lensId,
          `Connection "${connection.id}" lensId "${connection.lensId}" disagrees with topic "${connection.topicId}" perspectiveId "${registered.perspectiveId}"`,
        ).toBe(registered.perspectiveId);
      }
    }
  });

  it("Invariant 3: Exact 5-Layer LENS Bijection across Pack Presets, Registry, UI Resolver, Guides, and Visuals", () => {
    const dataset = publishedDataset as unknown as ReviewDataset;
    const allSpots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];

    // Layer 1: registeredLensTopics (unique IDs & >= 34)
    const registeredIds = new Set(registeredLensTopics.map((topic) => topic.id));
    expect(registeredIds.size).toBeGreaterThanOrEqual(34);
    expect(registeredLensTopics).toHaveLength(registeredIds.size);

    // Layer 2: Pack Presets <-> Registered Topic pack/preset bindings
    const uniquePacks = [...new Set(registeredLensTopics.map((topic) => topic.pack))];
    const allPackPresetKeys = new Set(
      uniquePacks.flatMap((pack) => pack.presets.map((preset) => `${pack.id}::${preset.id}`)),
    );
    const registeredPackPresetKeys = new Set(
      registeredLensTopics.map((topic) => `${topic.pack.id}::${topic.presetId}`),
    );
    expect(registeredPackPresetKeys).toEqual(allPackPresetKeys);
    expect(registeredPackPresetKeys.size).toBe(registeredIds.size);

    // Layer 3: resolveLensTopics() UI reachability across all 5 LENS perspectives
    const perspectives = recognitionLensDefinitions
      .filter((lens): lens is typeof lens & { id: LensPerspectiveId } => lens.id !== "overview")
      .map((lens) => lens.id);
    const resolvedUiIds = new Set<string>();
    for (const perspectiveId of perspectives) {
      for (const topic of resolveLensTopics({
        perspectiveId,
        claims: dataset.claims,
        spots: allSpots,
      })) {
        resolvedUiIds.add(topic.id);
      }
    }
    expect(resolvedUiIds).toEqual(registeredIds);

    // Layer 4: Structural guides
    const guideIds = new Set(Object.keys(TOPIC_STRUCTURAL_GUIDES));
    expect(guideIds).toEqual(registeredIds);

    // Layer 5: Topic symbolic visuals
    const visualIds = new Set(listRegisteredTopicVisuals().map((visual) => visual.topicId));
    expect(visualIds).toEqual(registeredIds);
  });
});
