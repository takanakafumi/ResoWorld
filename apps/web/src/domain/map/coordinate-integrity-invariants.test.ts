import { describe, expect, it } from "vitest";

import publishedDataset from "@/data/published-review-dataset.json";
import { registeredLensKnowledgePacks } from "@/domain/lens-packs/knowledge-registry";
import { getAllLoadedKnowledgePacks } from "@/domain/lens-packs/pack-loader";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import {
  CoordinateSourceSchema,
  haversineDistanceKm,
  isVerifiedCoordinateSource,
  resolveLensEntityCoordinateSource,
} from "@/domain/map/coordinate-provenance";
import type { ReviewAtlasSpot, ReviewExplorationSuggestion } from "@/domain/review/types";

/**
 * Atlas ⇔ LENS 座標 SSOT 不変条件テスト（ADR-0031 / Issue #60 / #61 / #63）
 *
 * 原則㉑準拠：成長する正本データに対し総件数ハードコードを行わず、
 * オフラインCI上で成立すべき意味的不変条件のみを検証する。
 */
const MAX_ATLAS_LENS_DRIFT_KM = 0.5;
const ARCHIVAL_BOUNDS = {
  minLat: 20,
  maxLat: 46,
  minLon: 122,
  maxLon: 154,
} as const;

function collectAllPacks(): LensKnowledgePack[] {
  const byId = new Map<string, LensKnowledgePack>();
  for (const entry of registeredLensKnowledgePacks) {
    byId.set(entry.pack.id, entry.pack);
  }
  for (const pack of getAllLoadedKnowledgePacks()) {
    if (!byId.has(pack.id)) {
      byId.set(pack.id, pack);
    }
  }
  return [...byId.values()];
}

function isWithinArchivalBounds(latitude: number, longitude: number): boolean {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (latitude === 0 && longitude === 0) return false;
  return (
    latitude >= ARCHIVAL_BOUNDS.minLat &&
    latitude <= ARCHIVAL_BOUNDS.maxLat &&
    longitude >= ARCHIVAL_BOUNDS.minLon &&
    longitude <= ARCHIVAL_BOUNDS.maxLon
  );
}

describe("Coordinate integrity & Atlas-LENS SSOT invariants (ADR-0031 / Issue #60 / #61 / #63)", () => {
  const spots = publishedDataset.atlas.spots as ReviewAtlasSpot[];
  const suggestions = (publishedDataset.atlas.suggestions ?? []) as ReviewExplorationSuggestion[];
  const packs = collectAllPacks();

  it("C1: All Atlas spots and exploration suggestions have finite coordinates within archival bounds", () => {
    expect(spots.length).toBeGreaterThanOrEqual(1);

    const invalidSpots = spots
      .filter((spot) => !isWithinArchivalBounds(spot.latitude, spot.longitude))
      .map((spot) => `${spot.id} (${spot.name}): (${spot.latitude}, ${spot.longitude})`);
    expect(invalidSpots, "Out-of-bounds Atlas spots").toEqual([]);

    const invalidSuggestions = suggestions
      .filter((s) => !isWithinArchivalBounds(s.latitude, s.longitude))
      .map((s) => `${s.id} (${s.targetName}): (${s.latitude}, ${s.longitude})`);
    expect(invalidSuggestions, "Out-of-bounds Frontier suggestions").toEqual([]);
  });

  it("C2: All Atlas & LENS coordinateSource entries satisfy CoordinateSourceSchema and unverified provenance is never marked confirmed", () => {
    const schemaViolations: string[] = [];
    const falseConfirmedViolations: string[] = [];

    for (const spot of spots) {
      if (spot.coordinateSource === undefined) continue;
      const parsed = CoordinateSourceSchema.safeParse(spot.coordinateSource);
      if (!parsed.success) {
        schemaViolations.push(`atlas::${spot.id}: ${parsed.error.message}`);
        continue;
      }
      if (!isVerifiedCoordinateSource(parsed.data) && spot.positionStatus === "confirmed") {
        falseConfirmedViolations.push(
          `${spot.id} (${spot.name}) has unverified coordinateSource yet positionStatus='confirmed'`,
        );
      }
    }

    for (const pack of packs) {
      for (const entity of pack.entities) {
        if (entity.coordinateSource === undefined) continue;
        const parsed = CoordinateSourceSchema.safeParse(entity.coordinateSource);
        if (!parsed.success) {
          schemaViolations.push(`lens::${pack.id}::${entity.id}: ${parsed.error.message}`);
        }
      }
    }

    expect(schemaViolations, "Invalid coordinateSource schema entries").toEqual([]);
    expect(falseConfirmedViolations, "Unverified spots marked confirmed").toEqual([]);
  });

  it("C3: Every LENS pack entity bound via primarySpotId resolves to an Atlas spot and stays within <= 0.5 km", () => {
    const spotById = new Map(spots.map((spot) => [spot.id, spot]));
    const missingSpotViolations: string[] = [];
    const driftViolations: string[] = [];

    for (const pack of packs) {
      for (const entity of pack.entities) {
        if (!entity.primarySpotId) continue;
        const atlasSpot = spotById.get(entity.primarySpotId);
        if (!atlasSpot) {
          missingSpotViolations.push(
            `${pack.id}::${entity.id} references unknown primarySpotId="${entity.primarySpotId}"`,
          );
          continue;
        }
        if (!entity.coordinates) continue;
        const driftKm = haversineDistanceKm(
          atlasSpot.latitude,
          atlasSpot.longitude,
          entity.coordinates.latitude,
          entity.coordinates.longitude,
        );
        if (driftKm > MAX_ATLAS_LENS_DRIFT_KM) {
          driftViolations.push(
            `${pack.id}::${entity.id} (${entity.coordinates.latitude}, ${entity.coordinates.longitude}) drifts ${driftKm.toFixed(3)} km from Atlas ${atlasSpot.id} (${atlasSpot.latitude}, ${atlasSpot.longitude})`,
          );
        }
      }
    }

    expect(missingSpotViolations, "LENS entities with missing primarySpotId target").toEqual([]);
    expect(
      driftViolations,
      `LENS entity vs Atlas coordinate drift > ${MAX_ATLAS_LENS_DRIFT_KM} km`,
    ).toEqual([]);
  });

  it("C4: Multiple LENS packs referencing the same primarySpotId agree on coordinates within <= 0.5 km", () => {
    type EntityCoordRef = { packId: string; entityId: string; lat: number; lon: number };
    const byPrimarySpot = new Map<string, EntityCoordRef[]>();

    for (const pack of packs) {
      for (const entity of pack.entities) {
        if (!entity.primarySpotId || !entity.coordinates) continue;
        const list = byPrimarySpot.get(entity.primarySpotId) ?? [];
        list.push({
          packId: pack.id,
          entityId: entity.id,
          lat: entity.coordinates.latitude,
          lon: entity.coordinates.longitude,
        });
        byPrimarySpot.set(entity.primarySpotId, list);
      }
    }

    const crossPackViolations: string[] = [];
    for (const [primarySpotId, refs] of byPrimarySpot) {
      for (let i = 0; i < refs.length; i++) {
        for (let j = i + 1; j < refs.length; j++) {
          const driftKm = haversineDistanceKm(refs[i].lat, refs[i].lon, refs[j].lat, refs[j].lon);
          if (driftKm > MAX_ATLAS_LENS_DRIFT_KM) {
            crossPackViolations.push(
              `${primarySpotId}: ${refs[i].packId}::${refs[i].entityId} vs ${refs[j].packId}::${refs[j].entityId} diverge by ${driftKm.toFixed(3)} km`,
            );
          }
        }
      }
    }

    expect(crossPackViolations, "Cross-pack coordinate divergence").toEqual([]);
  });

  it("C5: Atlas spots do not collapse onto shared fallback centroids across unrelated spots", () => {
    const visited = new Set<string>();
    const clusters: ReviewAtlasSpot[][] = [];

    for (const spot of spots) {
      if (visited.has(spot.id)) continue;
      const cluster = [spot];
      visited.add(spot.id);
      for (const other of spots) {
        if (visited.has(other.id)) continue;
        if (haversineDistanceKm(spot.latitude, spot.longitude, other.latitude, other.longitude) < 0.001) {
          cluster.push(other);
          visited.add(other.id);
        }
      }
      if (cluster.length > 1) {
        clusters.push(cluster);
      }
    }

    const collapseViolations: string[] = [];
    for (const cluster of clusters) {
      const prefTokens = new Set(cluster.map((s) => s.region.split(/[·・\s]/)[0] ?? s.region));
      if (cluster.length >= 3 || prefTokens.size > 1) {
        collapseViolations.push(
          `Collapsed centroid (${cluster.length} spots): ${cluster.map((s) => `${s.id}[${s.region}]`).join(", ")}`,
        );
      }
    }

    expect(collapseViolations, "Geocoder fallback centroid collapse detected").toEqual([]);
  });

  it("C6: Every Atlas spot carries a verified coordinateSource (100% provenance coverage)", () => {
    expect(spots.length).toBeGreaterThanOrEqual(1);

    const unverifiedSpots = spots
      .filter((spot) => !isVerifiedCoordinateSource(spot.coordinateSource))
      .map((spot) => `${spot.id} (${spot.name})`);

    expect(
      unverifiedSpots,
      "Atlas spots missing verified coordinateSource",
    ).toEqual([]);
  });

  it("C7: Every coordinate-bearing LENS entity across all packs resolves to a verified coordinateSource (explicit or Atlas SSOT inheritance)", () => {
    expect(packs.length).toBeGreaterThanOrEqual(1);
    const spotById = new Map(spots.map((spot) => [spot.id, spot]));

    let coordinateBearingCount = 0;
    const unverifiedLensEntities: string[] = [];

    for (const pack of packs) {
      for (const entity of pack.entities) {
        if (!entity.coordinates) continue;
        coordinateBearingCount += 1;
        const resolved = resolveLensEntityCoordinateSource(entity, spotById);
        if (!resolved) {
          unverifiedLensEntities.push(
            `${pack.id}::${entity.id} (${entity.label}) @ ${entity.coordinates.latitude}, ${entity.coordinates.longitude}`,
          );
        }
      }
    }

    expect(coordinateBearingCount).toBeGreaterThanOrEqual(1);
    expect(
      unverifiedLensEntities,
      "LENS entities missing verified coordinateSource (neither explicit nor Atlas SSOT inherited)",
    ).toEqual([]);
  });

  it("C8: Every Atlas spot region uses canonical '<都道府県> · <市区町村...>' format", () => {
    const canonicalRegionPattern = /^(?:北海道|東京都|大阪府|京都府|.{2,3}県) · \S+/;
    const nonCanonical = spots
      .filter((spot) => !canonicalRegionPattern.test(spot.region))
      .map((spot) => `${spot.id} (${spot.name}): ${JSON.stringify(spot.region)}`);

    expect(
      nonCanonical,
      "Atlas spots with non-canonical region format (expected '<都道府県> · <市区町村...>')",
    ).toEqual([]);
  });

  it("C9: Every substantive Atlas spot (excluding infrastructure and area_region) carries a concise lensCue", () => {
    const missingLensCue = spots
      .filter(
        (spot) =>
          spot.siteCategory !== "infrastructure" &&
          spot.siteCategory !== "area_region" &&
          !spot.lensCue?.trim(),
      )
      .map((spot) => `${spot.id} (${spot.name} / ${spot.siteCategory ?? "unknown"})`);

    expect(
      missingLensCue,
      "Substantive Atlas spots missing lensCue",
    ).toEqual([]);
  });
});

