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

const RAIZAN_SPOT_IDS = [
  "spot-misaka-jinja-itoshima",
  "spot-raizan-sennyoji-daihioin",
  "spot-ikazuchi-jinja-chugu",
  "spot-ikazuchi-jinja-jogu",
  "spot-raizan-kogoishi",
  "spot-ito-no-yudokoro",
] as const;

const SUBSTANTIVE_SPOT_IDS = RAIZAN_SPOT_IDS.slice(0, 5);
const COMPLEX_SPOT_IDS = [
  "spot-ikazuchi-jinja-chugu",
  "spot-raizan-sennyoji-daihioin",
  "spot-ikazuchi-jinja-jogu",
  "spot-raizan-kogoishi",
] as const;

const DOCUMENT_ID = "document-927e30c70d63d0c6";
const DOCUMENT_SHA256 = "927e30c70d63d0c68c27ef1f333cf4ae22c264b3f7d9c0e3cbd81fd9250d7749";
const CANONICAL_REGION_PATTERN = /^(?:北海道|東京都|大阪府|京都府|.{2,3}県) · \S+/;

describe("Itoshima / Raizan (2026-12-30) ingestion, complex-raizan, and epistemic invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const journeys = dataset.atlas?.journeys ?? [];
  const connections = dataset.atlas?.connections ?? [];
  const documents =
    (dataset as unknown as { documents?: Array<{ id: string; title: string; path: string }> }).documents ?? [];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);

  it("verifies all 6 visited spots, observed_place claims, itinerary, canonical metadata, and zero URL/path leaks", () => {
    const doc = documents.find((d) => d.id === DOCUMENT_ID);
    expect(doc).toBeDefined();
    expect(doc!.path).toBe("旅行記/糸島・雷山_古層祭祀景観探索記録_2026-12-30.md");
    expect(JSON.stringify(doc)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);

    const journey = journeys.find((j) => j.id === "journey-raizan-itoshima-2026-12-30");
    expect(journey).toBeDefined();
    expect(journey?.spotIds).toEqual([...RAIZAN_SPOT_IDS]);
    expect(journey?.documentIds).toContain(DOCUMENT_ID);

    const itinerary = connections.find((c) => c.id === "itinerary-raizan-itoshima-2026-12-30");
    expect(itinerary).toBeDefined();
    expect(itinerary!.connectionKind).toBe("itinerary");
    expect(itinerary!.displayMode).toBe("line");
    expect(itinerary!.spotIds).toEqual([
      "spot-misaka-jinja-itoshima",
      "spot-raizan-sennyoji-daihioin",
      "spot-ikazuchi-jinja-chugu",
      "spot-raizan-kogoishi",
      "spot-ikazuchi-jinja-jogu",
      "spot-ito-no-yudokoro",
    ]);

    for (const spotId of RAIZAN_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Missing ingested spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.kind).not.toMatch(/候補|要確認|未定|仮/);
      expect(spot!.region).toMatch(CANONICAL_REGION_PATTERN);
      expect(spot!.coordinateSource).toBeDefined();
      expect(isVerifiedCoordinateSource(spot!.coordinateSource!)).toBe(true);

      const spotClaims = (spot!.claimIds ?? [])
        .map((id) => claimsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      expect(spotClaims.length).toBeGreaterThanOrEqual(1);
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

    for (const spotId of SUBSTANTIVE_SPOT_IDS) {
      expect(spotById.get(spotId)!.lensCue?.trim().length).toBeGreaterThan(0);
    }
    expect(spotById.get("spot-ito-no-yudokoro")!.siteCategory).toBe("infrastructure");

    const docClaims = claims.filter((c) => c.evidence.some((e) => e.passage.documentId === DOCUMENT_ID));
    expect(docClaims.length).toBeGreaterThanOrEqual(14);
    for (const claim of docClaims) {
      expect(claim.places.some((p) => p.role === "observed_place")).toBe(true);
      expect(JSON.stringify(claim)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
    }
  });

  it("promotes place-raizan-shinogoseki in ancient-defense-network deterministically via primarySpotId", () => {
    const pack = registeredLensKnowledgePacks.find((entry) => entry.pack.id === "ancient-defense-network")?.pack;
    expect(pack).toBeDefined();
    const entity = pack!.entities.find((e) => e.id === "place-raizan-shinogoseki");
    expect(entity).toBeDefined();
    expect(entity!.primarySpotId).toBe("spot-raizan-kogoishi");

    const state = resolveEntityVisitState(entity!, undefined, spots);
    expect(state.isVisited).toBe(true);
    expect(state.primarySpotId).toBe("spot-raizan-kogoishi");
  });

  it("enforces Dual-Axis independence and zero cross-layer bleed across all 6 spots", () => {
    const eraCodesOf = (spotId: string) =>
      getSpotStratumDetailReport(spotById.get(spotId)!, CHRONOLOGICAL_STRATA, { claimsById })
        .details.filter((d) => d.matched)
        .map((d) => d.layer.code);
    const devotionOf = (spotId: string) =>
      detectSpotDevotionMembership(spotById.get(spotId)!, { claimsById });

    expect(eraCodesOf("spot-misaka-jinja-itoshima")).toEqual(["modern-reconstruction"]);
    expect(devotionOf("spot-misaka-jinja-itoshima").layers).toHaveLength(0);

    expect(eraCodesOf("spot-raizan-sennyoji-daihioin")).toEqual(["modern-reconstruction", "syncretism"]);
    expect(devotionOf("spot-raizan-sennyoji-daihioin").layers.map((l) => l.code)).toEqual([
      "nature_vessel",
      "folk_ritual",
      "lord_sect",
      "state_public",
      "narrative_memory",
    ]);

    expect(eraCodesOf("spot-ikazuchi-jinja-chugu")).toEqual(["modern-reconstruction", "syncretism"]);
    expect(devotionOf("spot-ikazuchi-jinja-chugu").layers.map((l) => l.code)).toEqual([
      "nature_vessel",
      "folk_ritual",
      "lord_sect",
      "state_public",
      "narrative_memory",
    ]);

    expect(eraCodesOf("spot-ikazuchi-jinja-jogu")).toEqual(["modern-reconstruction"]);
    expect(devotionOf("spot-ikazuchi-jinja-jogu").layers.map((l) => l.code)).toEqual(["lord_sect"]);

    const kogoishiReport = getSpotStratumDetailReport(spotById.get("spot-raizan-kogoishi")!, CHRONOLOGICAL_STRATA, {
      claimsById,
    });
    const kogoishiMatched = kogoishiReport.details.filter((d) => d.matched);
    expect(kogoishiMatched.map((d) => d.layer.code)).toEqual(["ancient-state"]);
    expect(kogoishiMatched[0]?.groundingTier).toBe("A_ARCHAEOLOGICAL");
    expect(devotionOf("spot-raizan-kogoishi").layers).toHaveLength(0);

    expect(getSpotStratumDetailReport(spotById.get("spot-ito-no-yudokoro")!, CHRONOLOGICAL_STRATA, { claimsById }).matchedCount).toBe(0);
    expect(devotionOf("spot-ito-no-yudokoro").eligible).toBe(false);
  });

  it("unifies the 4 Raizan precincts under complex-raizan with shinbutsu-bunri pairing and resonance", () => {
    for (const spotId of COMPLEX_SPOT_IDS) {
      expect(resolveSanctuaryComplexForSpot(spotId)?.complex.id).toBe("complex-raizan");
    }
    expect(resolveSanctuaryComplexForSpot("spot-misaka-jinja-itoshima")).toBeUndefined();

    const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, { claimsById });
    const devotionMemberships = getSpotDevotionMemberships(spots, DEVOTION_LAYERS, { claimsById }, eraMemberships);
    const projection = buildDualStratumMatrixProjection(spots, eraMemberships, devotionMemberships);

    const raizanComplex = projection.complexById.get("complex-raizan");
    expect(raizanComplex).toBeDefined();
    expect(raizanComplex!.hasShinbutsuPair).toBe(true);
    expect(raizanComplex!.members).toHaveLength(4);
    expect(raizanComplex!.primaryEraCount).toBe(2);
    expect(raizanComplex!.primaryDevotionCount).toBe(5);
    expect(raizanComplex!.landscapeEraCount).toBe(3);
    expect(raizanComplex!.landscapeEraCodes).toEqual([
      "ancient-state",
      "syncretism",
      "modern-reconstruction",
    ]);
    expect(raizanComplex!.unionDevotionCount).toBe(5);

    expect(projection.sanctuaryResonanceBySpotId.get("spot-ikazuchi-jinja-chugu")?.isPrimaryHub).toBe(true);
    expect(projection.sanctuaryResonanceBySpotId.get("spot-ikazuchi-jinja-jogu")?.isInnerCore).toBe(true);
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
