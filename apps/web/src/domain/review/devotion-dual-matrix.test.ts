import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import type { Claim } from "@/domain/knowledge/schema";
import {
  DEVOTION_LAYERS,
  buildDualStratumMatrixProjection,
  classifyDualMatrixQuadrant,
  getSpotDevotionMemberships,
  isSpotDevotionEligible,
} from "./devotion-types";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "./stratum-types";
import type { ReviewAtlasSpot } from "./types";

describe("Issue #66 Dual-Axis Era × Devotion 2D Matrix & 4-Quadrant Invariants", () => {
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
      "spot-kora-taisha",
      "spot-sumiyoshi-hakata",
      "spot-kamado-jinja-jogu",
      "spot-entity-c7a88993fa1035fe5cf1",
      "spot-entity-20c6c6a47c1356d70583",
      "spot-kashii-gu",
      "spot-import-3048de44",
    ]) {
      expect(q1Ids, `Expected ${id} in Q1 bedrock_rich_devotion`).toContain(id);
    }

    const q2Ids = new Set(matrix.quadrantById.historical_rich_devotion.members.map((e) => e.spot.id));
    for (const id of [
      "spot-hakozaki-gu",
      "spot-dazaifu-tenmangu",
      "spot-umi-hachimangu",
      "spot-yodohime-jinja",
    ]) {
      expect(q2Ids, `Expected ${id} in Q2 historical_rich_devotion`).toContain(id);
    }

    const q3Ids = new Set(matrix.quadrantById.deep_era_quiet_devotion.members.map((e) => e.spot.id));
    for (const id of [
      "spot-yoshinogari-site",
      "spot-mizuki-fortification",
      "spot-zenichida-kofun-cluster",
    ]) {
      expect(q3Ids, `Expected ${id} in Q3 deep_era_quiet_devotion`).toContain(id);
    }

    const q4 = matrix.quadrantById.surface_or_conception.members;
    expect(q4.length).toBeGreaterThan(0);
    expect(q4[0]!.spot.id).toBe("spot-homan-shinguji");
    expect(q4[0]!.devotionMembership.isModernConceptionSignature).toBe(true);
  });
});
