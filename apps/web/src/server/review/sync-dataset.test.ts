import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { syncReviewDatasets } from "../../../scripts/sync-dataset";

const tempDirs: string[] = [];

function createFixtureRepo(options: {
  published: unknown;
  localDataset?: unknown;
  localAtlas?: unknown;
}): string {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "resoworld-sync-check-"));
  tempDirs.push(rootDir);

  const publishedPath = path.join(rootDir, "apps/web/src/data/published-review-dataset.json");
  fs.mkdirSync(path.dirname(publishedPath), { recursive: true });
  fs.writeFileSync(publishedPath, JSON.stringify(options.published, null, 2) + "\n", "utf8");

  if (options.localDataset !== undefined) {
    const localDatasetPath = path.join(rootDir, "data/imports/tomono-review-draft.json");
    fs.mkdirSync(path.dirname(localDatasetPath), { recursive: true });
    fs.writeFileSync(localDatasetPath, JSON.stringify(options.localDataset, null, 2) + "\n", "utf8");
  }

  if (options.localAtlas !== undefined) {
    const localAtlasPath = path.join(rootDir, "data/imports/review/travel-atlas.yamatai.json");
    fs.mkdirSync(path.dirname(localAtlasPath), { recursive: true });
    fs.writeFileSync(localAtlasPath, JSON.stringify(options.localAtlas, null, 2) + "\n", "utf8");
  }

  return rootDir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("syncReviewDatasets --check mode (ADR-0031 / Issue #63)", () => {
  it("returns in-sync when all 3 dataset files match", () => {
    const rootDir = createFixtureRepo({
      published: {
        datasetId: "test",
        privacy: "anonymized-demo",
        documents: [{ id: "doc-1", title: "テスト記録" }],
        claims: [{ id: "claim-1" }],
        atlas: { spots: [{ id: "spot-1", name: "テスト地点" }] },
      },
      localDataset: {
        schemaVersion: "0.2.0",
        datasetId: "gold",
        privacy: "local-only",
        documents: [{ id: "doc-1", title: "テスト記録" }],
        sources: [],
        claims: [{ id: "claim-1" }],
      },
      localAtlas: {
        spots: [{ id: "spot-1", name: "テスト地点" }],
      },
    });

    const result = syncReviewDatasets("check", { repoRootDir: rootDir, log: false });
    expect(result.direction).toBe("in-sync");
    expect(result.spotsCount).toBe(1);
    expect(result.claimsCount).toBe(1);
  });

  it("returns out-of-sync without mutating any file when datasets diverge", () => {
    const publishedObj = {
      datasetId: "test",
      privacy: "anonymized-demo",
      documents: [{ id: "doc-1", title: "テスト記録" }],
      claims: [{ id: "claim-1" }],
      atlas: { spots: [{ id: "spot-1", name: "更新後地点" }] },
    };
    const localDatasetObj = {
      schemaVersion: "0.2.0",
      datasetId: "gold",
      privacy: "local-only",
      documents: [{ id: "doc-1", title: "テスト記録" }],
      sources: [],
      claims: [{ id: "claim-1" }],
    };
    const localAtlasObj = {
      spots: [{ id: "spot-1", name: "更新前地点" }],
    };

    const rootDir = createFixtureRepo({
      published: publishedObj,
      localDataset: localDatasetObj,
      localAtlas: localAtlasObj,
    });

    const publishedBefore = fs.readFileSync(
      path.join(rootDir, "apps/web/src/data/published-review-dataset.json"),
      "utf8",
    );
    const localAtlasBefore = fs.readFileSync(
      path.join(rootDir, "data/imports/review/travel-atlas.yamatai.json"),
      "utf8",
    );

    const result = syncReviewDatasets("check", { repoRootDir: rootDir, log: false });
    expect(result.direction).toBe("out-of-sync");
    expect(result.message).toContain("OUT OF SYNC");

    expect(
      fs.readFileSync(path.join(rootDir, "apps/web/src/data/published-review-dataset.json"), "utf8"),
    ).toBe(publishedBefore);
    expect(
      fs.readFileSync(path.join(rootDir, "data/imports/review/travel-atlas.yamatai.json"), "utf8"),
    ).toBe(localAtlasBefore);
  });

  it("returns out-of-sync without creating missing local master files", () => {
    const rootDir = createFixtureRepo({
      published: {
        datasetId: "test",
        privacy: "anonymized-demo",
        documents: [],
        claims: [],
        atlas: { spots: [] },
      },
    });

    const result = syncReviewDatasets("check", { repoRootDir: rootDir, log: false });
    expect(result.direction).toBe("out-of-sync");
    expect(result.message).toContain("missing:");
    expect(fs.existsSync(path.join(rootDir, "data/imports/tomono-review-draft.json"))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, "data/imports/review/travel-atlas.yamatai.json"))).toBe(
      false,
    );
  });

  it("confirms the real repository 3 master dataset files are in sync", () => {
    const result = syncReviewDatasets("check", { log: false });
    expect(result.direction).toBe("in-sync");
  });
});
