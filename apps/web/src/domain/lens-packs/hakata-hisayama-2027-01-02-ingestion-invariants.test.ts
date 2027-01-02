import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { isVerifiedCoordinateSource } from "@/domain/map/coordinate-provenance";
import { resolveSanctuaryComplexForSpot } from "@/domain/ontology/sanctuary-complex";
import { auditDevotionGovernance } from "@/domain/review/devotion/governance";
import { buildDualStratumMatrixProjection } from "@/domain/review/devotion/dual-matrix";
import { detectSpotDevotionMembership } from "@/domain/review/devotion/matcher";
import { DEVOTION_LAYERS, getSpotDevotionMemberships } from "@/domain/review/devotion-types";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  getSpotStratumMemberships,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { resolveEntityVisitState } from "./entity-visit-state";
import { registeredLensKnowledgePacks } from "./knowledge-registry";

const HAKATA_HISAYAMA_SPOT_IDS = [
  "spot-shitateruhime-shrine",
  "spot-kushida-shrine",
  "spot-kuroo-jinja-hisayama",
  "spot-nagatani-suga-jinja",
] as const;

const DOCUMENT_ID = "document-988b293dcabc640d";
const DOCUMENT_SHA256 = "988b293dcabc640db701739b3d08603f331fe7a0cfb73eb311733dd6dc9657b3";
const JOURNEY_ID = "journey-hakata-hisayama-2027-01-02";
const CANONICAL_REGION_PATTERN = /^(?:北海道|東京都|大阪府|京都府|.{2,3}県) · \S+/;

describe("Hakata / Hisayama (2027-01-02) ingestion, Dual-Axis orthogonality, and sanctuary complex invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const journeys = dataset.atlas?.journeys ?? [];
  const connections = dataset.atlas?.connections ?? [];
  const documents =
    (dataset as unknown as { documents?: Array<{ id: string; title: string; path: string }> }).documents ?? [];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);

  it("verifies all 4 visited spots, observed_place claims, SHA-256 passages, no fake single-day itinerary line, and zero URL/path leaks", () => {
    const doc = documents.find((d) => d.id === DOCUMENT_ID);
    expect(doc).toBeDefined();
    expect(doc!.path).toBe("旅行記/博多・久山周辺_神社と地域祭祀の探索記録_2027-01-02.md");
    expect(JSON.stringify(doc)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);

    const journey = journeys.find((j) => j.id === JOURNEY_ID);
    expect(journey).toBeDefined();
    expect(journey?.spotIds).toEqual([...HAKATA_HISAYAMA_SPOT_IDS]);
    expect(journey?.documentIds).toContain(DOCUMENT_ID);

    // Multi-day compilation: must NOT create a synthetic single-day itinerary line.
    expect(connections.find((c) => c.id === "itinerary-hakata-hisayama-2027-01-02")).toBeUndefined();

    for (const spotId of HAKATA_HISAYAMA_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Missing ingested spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.kind).not.toMatch(/候補|要確認|未定|仮/);
      expect(spot!.siteCategory).toBe("shrine");
      expect(spot!.region).toMatch(CANONICAL_REGION_PATTERN);
      expect(spot!.lensCue?.trim().length).toBeGreaterThan(0);
      expect(spot!.coordinateSource).toBeDefined();
      expect(isVerifiedCoordinateSource(spot!.coordinateSource!)).toBe(true);

      const spotClaims = (spot!.claimIds ?? [])
        .map((id) => claimsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      expect(spotClaims.length).toBeGreaterThanOrEqual(2);
      for (const claim of spotClaims) {
        expect(claim.places.some((p) => p.entityId === spotId && p.role === "observed_place")).toBe(true);
        for (const ev of claim.evidence) {
          expect(ev.passage.documentId).toBe(DOCUMENT_ID);
          expect(ev.passage.documentSha256).toBe(DOCUMENT_SHA256);
          expect(ev.passage.passageSha256).toBeTruthy();
          expect(ev.passage.quote).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
        }
      }
    }

    const docClaims = claims.filter((c) => c.evidence.some((e) => e.passage.documentId === DOCUMENT_ID));
    expect(docClaims.length).toBeGreaterThanOrEqual(17);
    for (const claim of docClaims) {
      expect(claim.places.some((p) => p.role === "observed_place")).toBe(true);
      expect(JSON.stringify(claim)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
    }
  });

  it("promotes Kushida, Shitateruhime, and Kuroo deterministically via explicit primarySpotId bindings", () => {
    const portPack = registeredLensKnowledgePacks.find((entry) => entry.pack.id === "early-modern-port-network")?.pack;
    expect(portPack).toBeDefined();

    for (const [entityId, expectedSpotId] of [
      ["kushida-shrine-hakata", "spot-kushida-shrine"],
      ["shitateruhime-shrine", "spot-shitateruhime-shrine"],
    ] as const) {
      const entity = portPack!.entities.find((e) => e.id === entityId);
      expect(entity, `Missing entity ${entityId} in early-modern-port-network`).toBeDefined();
      expect(entity!.primarySpotId).toBe(expectedSpotId);
      const state = resolveEntityVisitState(entity!, undefined, spots);
      expect(state.isVisited).toBe(true);
      expect(state.primarySpotId).toBe(expectedSpotId);
    }

    const jinguPack = registeredLensKnowledgePacks.find((entry) => entry.pack.id === "jingu-kogo-legend-network")?.pack;
    expect(jinguPack).toBeDefined();
    const kurooEntity = jinguPack!.entities.find((e) => e.id === "kuroo-jinja-hisayama");
    expect(kurooEntity).toBeDefined();
    expect(kurooEntity!.primarySpotId).toBe("spot-kuroo-jinja-hisayama");
    const kurooState = resolveEntityVisitState(kurooEntity!, undefined, spots);
    expect(kurooState.isVisited).toBe(true);
    expect(kurooState.primarySpotId).toBe("spot-kuroo-jinja-hisayama");
  });

  it("enforces Dual-Axis orthogonality and zero cross-layer bleed across all 4 shrines", () => {
    const eraCodesOf = (spotId: string) =>
      getSpotStratumDetailReport(spotById.get(spotId)!, CHRONOLOGICAL_STRATA, { claimsById })
        .details.filter((d) => d.matched)
        .map((d) => d.layer.code);
    const devotionCodesOf = (spotId: string) =>
      detectSpotDevotionMembership(spotById.get(spotId)!, { claimsById }).layers.map((l) => l.code);

    // 櫛田神社: E2 (L4 syncretism + L5 modern-reconstruction) × P4 (no state_public P4)
    expect(eraCodesOf("spot-kushida-shrine")).toEqual(["modern-reconstruction", "syncretism"]);
    expect(devotionCodesOf("spot-kushida-shrine")).toEqual([
      "nature_vessel",
      "folk_ritual",
      "lord_sect",
      "narrative_memory",
    ]);

    // 下照姫神社: E1 (L5 modern-reconstruction only, no syncretism bleed) × P3 (no state_public P4)
    expect(eraCodesOf("spot-shitateruhime-shrine")).toEqual(["modern-reconstruction"]);
    expect(devotionCodesOf("spot-shitateruhime-shrine")).toEqual([
      "folk_ritual",
      "lord_sect",
      "narrative_memory",
    ]);

    // 黒男神社（久山町山田）: E1 (L5 modern-reconstruction only, no ancient-state / syncretism bleed) × P2
    expect(eraCodesOf("spot-kuroo-jinja-hisayama")).toEqual(["modern-reconstruction"]);
    expect(devotionCodesOf("spot-kuroo-jinja-hisayama")).toEqual([
      "folk_ritual",
      "narrative_memory",
    ]);

    // 須賀神社（長谷須賀神社）: E0 (時? preserved despite undated 千手観音堂; Tier C deity-name reference recorded outside count) × P2 (folk_ritual + lord_sect)
    const sugaReport = getSpotStratumDetailReport(spotById.get("spot-nagatani-suga-jinja")!, CHRONOLOGICAL_STRATA, {
      claimsById,
    });
    expect(sugaReport.matchedCount).toBe(0);
    expect(sugaReport.hasTierCReference).toBe(true);
    expect(eraCodesOf("spot-nagatani-suga-jinja")).toEqual([]);
    expect(devotionCodesOf("spot-nagatani-suga-jinja")).toEqual(["folk_ritual", "lord_sect"]);
  });

  it("assigns Shitateruhime to complex-sumiyoshi-hakata and Kuroo to complex-ino-yamada while keeping Kushida and Nagatani Suga independent", () => {
    expect(resolveSanctuaryComplexForSpot("spot-shitateruhime-shrine")?.complex.id).toBe("complex-sumiyoshi-hakata");
    expect(resolveSanctuaryComplexForSpot("spot-kuroo-jinja-hisayama")?.complex.id).toBe("complex-ino-yamada");
    expect(resolveSanctuaryComplexForSpot("spot-kushida-shrine")).toBeUndefined();
    expect(resolveSanctuaryComplexForSpot("spot-nagatani-suga-jinja")).toBeUndefined();

    const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
    const devotionMemberships = getSpotDevotionMemberships(spots, DEVOTION_LAYERS, { claimsById }, eraMemberships);
    const projection = buildDualStratumMatrixProjection(spots, eraMemberships, devotionMemberships);

    const sumiyoshiComplex = projection.complexById.get("complex-sumiyoshi-hakata");
    expect(sumiyoshiComplex).toBeDefined();
    expect(sumiyoshiComplex!.members.some((m) => m.spot.id === "spot-shitateruhime-shrine")).toBe(true);
    expect(sumiyoshiComplex!.members.length).toBeGreaterThanOrEqual(3);
    expect(projection.sanctuaryResonanceBySpotId.get("spot-shitateruhime-shrine")).toBeDefined();

    const inoComplex = projection.complexById.get("complex-ino-yamada");
    expect(inoComplex).toBeDefined();
    expect(inoComplex!.members.some((m) => m.spot.id === "spot-kuroo-jinja-hisayama")).toBe(true);
    expect(inoComplex!.members.length).toBeGreaterThanOrEqual(5);
    expect(projection.sanctuaryResonanceBySpotId.get("spot-kuroo-jinja-hisayama")).toBeDefined();
  });

  it("maintains zero governance violations across STRATUM, Devotion, and LENS taxonomy", () => {
    const stratumTotal = Object.values(auditStratumGovernance({ spots, claims })).reduce(
      (sum, list) => sum + list.length,
      0,
    );
    const devotionTotal = Object.values(auditDevotionGovernance({ spots, claims })).reduce(
      (sum, list) => sum + list.length,
      0,
    );
    const lensTotal = Object.values(auditLensTopicGovernance()).reduce((sum, list) => sum + list.length, 0);
    expect(stratumTotal).toBe(0);
    expect(devotionTotal).toBe(0);
    expect(lensTotal).toBe(0);
  });
});
