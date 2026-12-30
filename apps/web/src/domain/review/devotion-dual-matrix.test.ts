import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  DEVOTION_LAYERS,
  buildDualStratumMatrixProjection,
  classifyDualMatrixQuadrant,
  getSpotDevotionMemberships,
  isSpotDevotionEligible,
  resolveDualMatrixFilterMeta,
} from "./devotion-types";
import { resolveSpotDeityContext } from "@/domain/knowledge/shrine-deity-registry";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "./stratum-types";
import type { ReviewAtlasSpot } from "./types";

describe("Issue #66/#67/#68 Dual-Axis Era × Devotion 2D Matrix, Live Filter Meta & Stratigraphy Completeness", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const claims = publishedDataset.claims as Claim[];
  const claimsById = buildClaimsByIdMap(claims);
  const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
  const devotionMemberships = getSpotDevotionMemberships(
    spots,
    DEVOTION_LAYERS,
    { claimsById },
    eraMemberships,
  );
  const matrix = buildDualStratumMatrixProjection(spots, eraMemberships, devotionMemberships);

  it("enforces MECE partition across all 36 grid cells and 4 quadrants for every eligible spot", () => {
    for (let era = 0; era <= 5; era++) {
      for (let dev = 0; dev <= 5; dev++) {
        expect(["bedrock_rich_devotion", "historical_rich_devotion", "deep_era_quiet_devotion", "surface_or_conception"])
          .toContain(classifyDualMatrixQuadrant(era, dev));
      }
    }

    expect(matrix.totalEligibleSpots + matrix.excludedCount).toBe(spots.length);
    expect(matrix.rows.map((r) => r.eraCount)).toEqual([5, 4, 3, 2, 1, 0]);
    for (const row of matrix.rows) {
      expect(row.cells.map((c) => c.devotionCount)).toEqual([0, 1, 2, 3, 4, 5]);
    }

    const quadrantSeenIds = new Set<string>();
    for (const quadrant of matrix.quadrants) {
      for (const entry of quadrant.members) {
        expect(isSpotDevotionEligible(entry.spot)).toBe(true);
        expect(quadrantSeenIds.has(entry.spot.id)).toBe(false);
        quadrantSeenIds.add(entry.spot.id);
      }
    }
    expect(quadrantSeenIds.size).toBe(matrix.totalEligibleSpots);

    const cellSeenIds = new Set<string>();
    for (const cell of matrix.cellsByKey.values()) {
      for (const entry of cell.members) {
        expect(entry.eraCount).toBe(cell.eraCount);
        expect(entry.devotionCount).toBe(cell.devotionCount);
        expect(cellSeenIds.has(entry.spot.id)).toBe(false);
        cellSeenIds.add(entry.spot.id);
      }
    }
    expect(cellSeenIds.size).toBe(matrix.totalEligibleSpots);
  });

  it("separates flagship bedrock sanctuaries, historical high-devotion shrines, quiet archaeological bedrocks, and modern conception facilities into their expected quadrants", () => {
    const q1Ids = new Set(matrix.quadrantById.bedrock_rich_devotion.members.map((e) => e.spot.id));
    for (const id of [
      "munakata-taisha",
      "usa-jingu",
      "spot-shikaumi-jinja",
      "spot-sumiyoshi-hakata",
      "spot-kamado-jinja-jogu",
      "spot-entity-20c6c6a47c1356d70583",
      "spot-kashii-gu",
      "spot-import-bf6c7dfe",
      "spot-ino-tenshoko-daijingu",
    ]) {
      expect(q1Ids, `Expected ${id} in Q1 bedrock_rich_devotion`).toContain(id);
    }

    const q2Ids = new Set(matrix.quadrantById.historical_rich_devotion.members.map((e) => e.spot.id));
    for (const id of [
      "spot-kora-taisha",
      "spot-entity-c7a88993fa1035fe5cf1",
      "spot-import-3048de44",
      "spot-hakozaki-gu",
      "spot-dazaifu-tenmangu",
      "spot-umi-hachimangu",
      "spot-yodohime-jinja",
      "spot-daibu-hachimangu",
      "spot-daizenji-tamataregu",
      "spot-ikazuchi-jinja-chugu",
      "spot-raizan-sennyoji-daihioin",
    ]) {
      expect(q2Ids, `Expected ${id} in Q2 historical_rich_devotion`).toContain(id);
    }

    const q3Ids = new Set(matrix.quadrantById.deep_era_quiet_devotion.members.map((e) => e.spot.id));
    for (const id of [
      "spot-yoshinogari-site",
      "spot-mizuki-fortification",
      "spot-entity-872826ac2b5728aa7095",
      "spot-kuri-sozui-kofun",
    ]) {
      expect(q3Ids, `Expected ${id} in Q3 deep_era_quiet_devotion`).toContain(id);
    }
    // Issue #82: Zenichida Kofun (pure L2 after 鍛冶職人(?!集団) fix) must no longer falsely enter Q3 (E>=2)
    expect(q3Ids.has("spot-zenichida-kofun-cluster")).toBe(false);

    const q4 = matrix.quadrantById.surface_or_conception.members;
    expect(q4.length).toBeGreaterThan(0);
    expect(q4[0]!.spot.id).toBe("spot-homan-shinguji");
    expect(q4[0]!.devotionMembership.isModernConceptionSignature).toBe(true);
  });

  it("resolves live map filter metadata deterministically for cell, quadrant, and all filters (Issue #67)", () => {
    expect(resolveDualMatrixFilterMeta(matrix, { kind: "all" })).toBeUndefined();

    const cellMeta = resolveDualMatrixFilterMeta(matrix, { kind: "cell", key: "5:5" });
    expect(cellMeta).toBeDefined();
    expect(cellMeta?.filterKey).toBe("cell:5:5");
    expect(cellMeta?.label).toBe("時代L5層 × 祈りP5相");
    expect(cellMeta?.quadrantId).toBe("bedrock_rich_devotion");
    expect(cellMeta?.spotIds.length).toBeGreaterThanOrEqual(5);
    expect(cellMeta?.spotIdSet.has("munakata-taisha")).toBe(true);

    const q2Meta = resolveDualMatrixFilterMeta(matrix, {
      kind: "quadrant",
      id: "historical_rich_devotion",
    });
    expect(q2Meta).toBeDefined();
    expect(q2Meta?.filterKey).toBe("quadrant:historical_rich_devotion");
    expect(q2Meta?.quadrantId).toBe("historical_rich_devotion");
    expect(q2Meta?.spotIdSet.has("spot-daibu-hachimangu")).toBe(true);
    expect(q2Meta?.spotIdSet.has("spot-daizenji-tamataregu")).toBe(true);
  });

  it("ensures 100% of Q1+Q2 shrines have a 7-item stratigraphy profile and preserves Ino Shrine P4 epistemic honesty (Issue #68)", () => {
    const richShrines = [
      ...matrix.quadrantById.bedrock_rich_devotion.members,
      ...matrix.quadrantById.historical_rich_devotion.members,
    ].filter((entry) => entry.spot.siteCategory === "shrine");

    expect(richShrines.length).toBeGreaterThanOrEqual(20);
    for (const entry of richShrines) {
      const ctx = resolveSpotDeityContext({
        id: entry.spot.id,
        name: entry.spot.name,
        kind: entry.spot.kind,
      });
      expect(
        ctx?.hasStratigraphyProfile,
        `Q1/Q2 shrine ${entry.spot.name} (${entry.spot.id}) must have a 7-item stratigraphy profile`,
      ).toBe(true);
    }

    const inoEntry = matrix.quadrantById.bedrock_rich_devotion.members.find(
      (entry) => entry.spot.id === "spot-ino-tenshoko-daijingu",
    );
    expect(inoEntry).toBeDefined();
    expect(inoEntry?.devotionCount).toBe(4);
    expect(
      inoEntry?.devotionMembership.layers.some((layer) => layer.id === "state_public"),
    ).toBe(false);
  });

  it("aligns L4-P3 Buddhist/esoteric evidence (Ekoin, Homan Akanoi) and surfaces Yoshinogari ancient ritual space in Q3 (Issue #69)", () => {
    const ekoin = matrix.quadrantById.deep_era_quiet_devotion.members.find(
      (entry) => entry.spot.id === "spot-ekoin-torodo",
    );
    expect(ekoin).toBeDefined();
    expect(ekoin?.eraCount).toBe(2);
    expect(ekoin?.devotionCount).toBe(1);
    expect(ekoin?.devotionMembership.layers.map((l) => l.code)).toContain("lord_sect");

    const akanoi = matrix.quadrantById.surface_or_conception.members.find(
      (entry) => entry.spot.id === "spot-homan-akanoi",
    );
    expect(akanoi).toBeDefined();
    expect(akanoi?.devotionCount).toBe(2);
    expect(akanoi?.devotionMembership.layers.map((l) => l.code)).toEqual(
      expect.arrayContaining(["nature_vessel", "lord_sect"]),
    );

    const yoshinogari = matrix.quadrantById.deep_era_quiet_devotion.members.find(
      (entry) => entry.spot.id === "spot-yoshinogari-site",
    );
    expect(yoshinogari).toBeDefined();
    expect(yoshinogari?.eraCount).toBe(4);
    expect(yoshinogari?.devotionCount).toBe(1);
    expect(yoshinogari?.devotionMembership.isDevotionalArchaeologicalSite).toBe(true);
    expect(yoshinogari?.devotionMembership.layers.map((l) => l.code)).toEqual(["nature_vessel"]);
  });

  it("pre-materializes bidirectional SanctuaryComplexResonance across primary hubs and inner-core sanctuaries", () => {
    const itsukushima = matrix.sanctuaryResonanceBySpotId.get("spot-import-3048de44");
    expect(itsukushima).toBeDefined();
    expect(itsukushima?.isPrimaryHub).toBe(true);
    expect(itsukushima?.complex.totalMemberCount).toBe(10);
    expect(itsukushima?.complex.functionalShrineCount).toBeGreaterThanOrEqual(6);

    for (const innerCoreId of [
      "omoto-jinja",
      "spot-import-ce8f62f9",
      "spot-umi-obiegaura-okumiya",
      "spot-kora-san-okunoin",
      "spot-tenkai-inari-okunoin",
    ]) {
      const res = matrix.sanctuaryResonanceBySpotId.get(innerCoreId);
      expect(res, `Expected SanctuaryComplexResonance for ${innerCoreId}`).toBeDefined();
      expect(res?.isInnerCore, `${innerCoreId} must have inner_core stance`).toBe(true);
    }

    const expectedComplexTiers: ReadonlyArray<readonly [string, number, number, number, number]> = [
      ["complex-usa-omoto", 4, 5, 5, 5],
      ["complex-itsukushima-misen", 3, 5, 4, 5],
      ["complex-kora-taisha", 3, 5, 4, 5],
      ["complex-takasu", 3, 5, 4, 5],
      ["complex-raizan", 2, 5, 3, 5],
      ["complex-kagamiyama-kagami-jinja", 2, 5, 3, 5],
    ];
    for (const [complexId, primaryE, primaryP, landscapeE, unionP] of expectedComplexTiers) {
      const c = matrix.complexById.get(complexId);
      expect(c, `Expected complex ${complexId}`).toBeDefined();
      expect(c!.primaryEraCount, `${complexId} primaryEraCount`).toBe(primaryE);
      expect(c!.primaryDevotionCount, `${complexId} primaryDevotionCount`).toBe(primaryP);
      expect(c!.landscapeEraCount, `${complexId} landscapeEraCount`).toBe(landscapeE);
      expect(c!.unionDevotionCount, `${complexId} unionDevotionCount`).toBe(unionP);
    }
  });
});

