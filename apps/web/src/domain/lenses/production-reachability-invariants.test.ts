import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { recognitionLensDefinitions } from "@/app/review/use-atlas-lens-state";
import {
  registeredLensTopics,
  type LensPerspectiveId,
} from "@/domain/lens-packs/knowledge-registry";
import { getAllLoadedKnowledgePacks } from "@/domain/lens-packs/pack-loader";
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

const INTENTIONAL_AUDIT_ONLY_EXPORTS: Record<string, string> = {
  "domain/lenses/topic-visuals.ts#listRegisteredTopicVisuals":
    "CI bijection & asset auditor invoked by production-reachability-invariants.test.ts and topic-visuals.test.ts",
  "domain/ontology/core-ontology.ts#FORBIDDEN_CONFLATIONS":
    "Executable ontology prohibition registry audited by ontology-invariants.test.ts",
};

const FACADE_BARREL_MODULES = new Set([
  "domain/ontology/core-ontology.ts",
  "domain/review/stratum-types.ts",
  "domain/review/devotion-types.ts",
  "domain/archaeology/artifact-data.ts",
]);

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

  it("Invariant 4: Zero Dead or Test-Locked Value Exports (Symbol-Level TS AST Guard)", () => {
    const webRoot = path.resolve(__dirname, "../../..");
    const srcRoot = path.join(webRoot, "src");
    const scriptsRoot = path.join(webRoot, "scripts");
    const tsconfigPath = path.join(webRoot, "tsconfig.json");

    const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
    expect(configFile.error).toBeUndefined();
    const parsedConfig = ts.parseJsonConfigFileContent(configFile.config, ts.sys, webRoot);

    const runtimeFiles = [...walkFiles(srcRoot), ...walkFiles(scriptsRoot)]
      .filter(isRuntimeCodeFile)
      .map((file) => toPosix(path.resolve(file)));
    const runtimeFileSet = new Set(runtimeFiles);

    const externalImporters = new Map<string, Set<string>>();
    const namespaceImportedFiles = new Set<string>();
    const recordExternalUsage = (targetFile: string, exportName: string, fromFile: string) => {
      const key = `${targetFile}::${exportName}`;
      if (!externalImporters.has(key)) externalImporters.set(key, new Set());
      externalImporters.get(key)!.add(fromFile);
    };

    for (const file of runtimeFiles) {
      const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      sf.forEachChild((node) => {
        if (
          (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
          node.moduleSpecifier &&
          ts.isStringLiteral(node.moduleSpecifier)
        ) {
          if (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly) return;
          if (ts.isExportDeclaration(node) && node.isTypeOnly) return;
          const resolved = ts.resolveModuleName(node.moduleSpecifier.text, file, parsedConfig.options, ts.sys);
          const resolvedFile = resolved.resolvedModule?.resolvedFileName
            ? toPosix(path.resolve(resolved.resolvedModule.resolvedFileName))
            : null;
          if (!resolvedFile || !runtimeFileSet.has(resolvedFile) || resolvedFile === file) return;

          if (ts.isImportDeclaration(node) && node.importClause) {
            if (node.importClause.name) recordExternalUsage(resolvedFile, "default", file);
            const namedBindings = node.importClause.namedBindings;
            if (namedBindings && ts.isNamespaceImport(namedBindings)) {
              namespaceImportedFiles.add(resolvedFile);
            }
            if (namedBindings && ts.isNamedImports(namedBindings)) {
              for (const el of namedBindings.elements) {
                if (!el.isTypeOnly) {
                  recordExternalUsage(resolvedFile, (el.propertyName ?? el.name).text, file);
                }
              }
            }
          }
          if (ts.isExportDeclaration(node)) {
            if (!node.exportClause || ts.isNamespaceExport(node.exportClause)) {
              namespaceImportedFiles.add(resolvedFile);
            } else if (ts.isNamedExports(node.exportClause)) {
              for (const el of node.exportClause.elements) {
                if (!el.isTypeOnly) {
                  recordExternalUsage(resolvedFile, (el.propertyName ?? el.name).text, file);
                }
              }
            }
          }
        }
      });
    }

    const isPureTypePosition = (node: ts.Node): boolean => {
      let cur: ts.Node = node;
      while (cur.parent) {
        if (ts.isTypeQueryNode(cur.parent) && cur.parent.exprName === cur) return false;
        if (
          ts.isTypeNode(cur) ||
          ts.isTypeAliasDeclaration(cur) ||
          ts.isInterfaceDeclaration(cur) ||
          ts.isTypeParameterDeclaration(cur)
        ) {
          return true;
        }
        cur = cur.parent;
      }
      return false;
    };

    const program = ts.createProgram({
      rootNames: runtimeFiles,
      options: { ...parsedConfig.options, noEmit: true },
    });
    const checker = program.getTypeChecker();

    const VALUE_SYMBOL_MASK =
      ts.SymbolFlags.Function |
      ts.SymbolFlags.Variable |
      ts.SymbolFlags.Class |
      ts.SymbolFlags.Enum |
      ts.SymbolFlags.ConstEnum |
      ts.SymbolFlags.ValueModule;
    const NEXT_PAGE_EXPORTS = new Set(["default", "metadata", "dynamic", "generateMetadata", "generateStaticParams"]);
    const NEXT_ROUTE_EXPORTS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS", "dynamic", "runtime"]);

    for (const barrelRel of FACADE_BARREL_MODULES) {
      expect(fs.existsSync(path.join(srcRoot, barrelRel)), `Missing facade barrel: ${barrelRel}`).toBe(true);
    }

    const flaggedExports: string[] = [];
    const srcPrefix = `${toPosix(srcRoot)}/`;
    for (const file of runtimeFiles) {
      if (!file.startsWith(srcPrefix)) continue;
      const rel = toPosix(path.relative(srcRoot, file));
      if (rel in INTENTIONAL_NON_RUNTIME_MODULES) continue;

      const sf = program.getSourceFile(file);
      if (!sf) continue;
      const moduleSymbol = checker.getSymbolAtLocation(sf);
      if (!moduleSymbol) continue;

      const isPageOrLayout = /(^|\/)(page|layout)\.tsx$/.test(rel);
      const isRoute = /(^|\/)route\.ts$/.test(rel);

      const intraFileRefCounts = new Map<string, number>();
      const walkAst = (node: ts.Node) => {
        if (ts.isIdentifier(node) && !isPureTypePosition(node)) {
          const parent = node.parent;
          const isDeclOrBinding =
            ((ts.isFunctionDeclaration(parent) ||
              ts.isClassDeclaration(parent) ||
              ts.isVariableDeclaration(parent) ||
              ts.isEnumDeclaration(parent)) &&
              parent.name === node) ||
            ts.isImportSpecifier(parent) ||
            ts.isImportClause(parent) ||
            ts.isNamespaceImport(parent) ||
            ts.isExportSpecifier(parent);
          const isPropertyKey =
            (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
            (ts.isPropertyAssignment(parent) && parent.name === node);
          if (!isDeclOrBinding && !isPropertyKey) {
            intraFileRefCounts.set(node.text, (intraFileRefCounts.get(node.text) ?? 0) + 1);
          }
        }
        ts.forEachChild(node, walkAst);
      };
      walkAst(sf);

      for (const exp of checker.getExportsOfModule(moduleSymbol)) {
        const exportName = exp.getName();
        if (isPageOrLayout && NEXT_PAGE_EXPORTS.has(exportName)) continue;
        if (isRoute && NEXT_ROUTE_EXPORTS.has(exportName)) continue;

        const resolvedSymbol = (exp.flags & ts.SymbolFlags.Alias) !== 0
          ? checker.getAliasedSymbol(exp)
          : exp;
        if ((resolvedSymbol.flags & VALUE_SYMBOL_MASK) === 0) continue;

        const decls = exp.getDeclarations() ?? [];
        const isReexportFromDecl = decls.every(
          (decl) => toPosix(decl.getSourceFile().fileName) !== file || ts.isExportSpecifier(decl),
        );
        if (FACADE_BARREL_MODULES.has(rel) && isReexportFromDecl) continue;

        const externalCallers =
          (externalImporters.get(`${file}::${exportName}`)?.size ?? 0) +
          (namespaceImportedFiles.has(file) ? 1 : 0);
        const localRefs = intraFileRefCounts.get(exportName) ?? 0;
        if (externalCallers === 0 && localRefs === 0) {
          flaggedExports.push(`${rel}#${exportName}`);
        }
      }
    }

    const unexpectedFlagged = flaggedExports.filter((key) => !(key in INTENTIONAL_AUDIT_ONLY_EXPORTS));
    expect(
      unexpectedFlagged,
      `Found dead or test-locked exported value symbols (zero runtime callers): ${unexpectedFlagged.join(", ")}`,
    ).toEqual([]);

    const flaggedSet = new Set(flaggedExports);
    for (const allowlistedKey of Object.keys(INTENTIONAL_AUDIT_ONLY_EXPORTS)) {
      expect(
        flaggedSet.has(allowlistedKey),
        `Stale INTENTIONAL_AUDIT_ONLY_EXPORTS entry (now has runtime callers or was removed): ${allowlistedKey}`,
      ).toBe(true);
    }
  }, 30_000);

  it("Invariant 5: Zero Unregistered JSON Knowledge Packs (100% Disk <-> Loader <-> Registry Parity)", () => {
    const webRoot = path.resolve(__dirname, "../../..");
    const packsDir = path.resolve(webRoot, "../../data/knowledge-packs");
    const jsonFiles = fs.readdirSync(packsDir)
      .filter((name) => name.endsWith(".json"))
      .sort();

    expect(jsonFiles.length).toBeGreaterThan(0);

    const diskPackIds = new Set<string>();
    for (const fileName of jsonFiles) {
      const raw = JSON.parse(fs.readFileSync(path.join(packsDir, fileName), "utf8")) as { id?: string };
      expect(typeof raw.id, `Knowledge pack JSON ${fileName} must declare a string id`).toBe("string");
      diskPackIds.add(raw.id!);
    }

    const loadedPackIds = new Set(getAllLoadedKnowledgePacks().map((pack) => pack.id));
    expect(loadedPackIds).toEqual(diskPackIds);

    const registeredPackIds = new Set(registeredLensTopics.map((topic) => topic.pack.id));
    for (const packId of diskPackIds) {
      expect(
        registeredPackIds.has(packId),
        `Unregistered JSON knowledge pack on disk (zero active topic mappings): ${packId}`,
      ).toBe(true);
    }
  });
});
