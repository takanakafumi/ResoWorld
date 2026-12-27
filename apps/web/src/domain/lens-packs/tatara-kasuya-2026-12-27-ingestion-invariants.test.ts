import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { evaluateVisitCandidate } from "@/domain/exploration/suggestion-policy";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { isVerifiedCoordinateSource } from "@/domain/map/coordinate-provenance";
import { auditDevotionGovernance } from "@/domain/review/devotion/governance";
import { detectSpotDevotionMembership } from "@/domain/review/devotion/matcher";
import { DEVOTION_LAYERS } from "@/domain/review/devotion-types";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  type StratumCode,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { resolveEntityVisitState } from "./entity-visit-state";
import { registeredLensKnowledgePacks } from "./knowledge-registry";

const TATARA_KASUYA_SPOT_IDS = [
  "spot-matsuzaki-jinja-higashi",
  "spot-oonamochi-jinja-tatara",
  "spot-wakahachiman-jinja-tatara",
  "spot-tatara-oimatsu-jinja",
  "spot-kenkoji-ato-tatara",
  "spot-tsuya-tenjinsha",
  "spot-uchihashi-kumano-jinja",
  "spot-himori-jinja-kasuya",
  "spot-yusu-tenmangu",
] as const;

const DOCUMENT_ID = "document-10041164fdc5107e";
const DOCUMENT_SHA256 = "10041164fdc5107e81b204c071e6fb81d5303cef980e77b258ceb2614d22cc63";
const CANONICAL_REGION_PATTERN = /^(?:北海道|東京都|大阪府|京都府|.{2,3}県) · \S+/;

function matchedStratumCodes(
  spot: ReviewAtlasSpot,
  claimsById: ReturnType<typeof buildClaimsByIdMap>,
): Set<StratumCode> {
  const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
  return new Set(report.details.filter((detail) => detail.matched).map((detail) => detail.layer.code));
}

describe("Tatara River Basin & Kasuya Town (2026-12-27) ingestion & epistemic invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const suggestions = dataset.atlas?.suggestions ?? [];
  const journeys = dataset.atlas?.journeys ?? [];
  const connections = dataset.atlas?.connections ?? [];
  const documents =
    (dataset as unknown as { documents?: Array<{ id: string; title: string; path: string }> }).documents ?? [];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);

  it("verifies all 9 visited spots, observed_place claims, itinerary, canonical metadata, and zero URL/path leaks", () => {
    const doc = documents.find((d) => d.id === DOCUMENT_ID);
    expect(doc).toBeDefined();
    expect(doc!.path).toBe("旅行記/多々良川流域・粕屋町_神社と古代交通探索記録_2026-12-27.md");
    expect(JSON.stringify(doc)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);

    const journey = journeys.find((j) => j.id === "journey-tatara-kasuya-2026-12-27");
    expect(journey).toBeDefined();
    expect(journey?.spotIds).toEqual([...TATARA_KASUYA_SPOT_IDS]);
    expect(journey?.documentIds).toContain(DOCUMENT_ID);

    const itinerary = connections.find((c) => c.id === "itinerary-tatara-kasuya-2026-12-27");
    expect(itinerary).toBeDefined();
    expect(itinerary!.connectionKind).toBe("itinerary");
    expect(itinerary!.displayMode).toBe("line");
    expect(itinerary!.spotIds).toEqual([...TATARA_KASUYA_SPOT_IDS]);

    for (const spotId of TATARA_KASUYA_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Missing ingested spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.kind).not.toMatch(/候補|要確認|未定|仮/);
      expect(spot!.region).toMatch(CANONICAL_REGION_PATTERN);
      expect(spot!.lensCue?.trim().length).toBeGreaterThan(0);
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

    const docClaims = claims.filter((c) => c.evidence.some((e) => e.passage.documentId === DOCUMENT_ID));
    expect(docClaims.length).toBeGreaterThanOrEqual(25);
    for (const claim of docClaims) {
      expect(claim.places.some((p) => p.role === "observed_place")).toBe(true);
      expect(JSON.stringify(claim)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
    }
  });

  it("registers Kenkoji-ato as visited (temple in Fukuoka Higashi-ku) and only Uchihashi-Tsubomi as NEXT suggestion", () => {
    const kenkoji = spotById.get("spot-kenkoji-ato-tatara")!;
    expect(kenkoji.mapRole).toBe("visited-place");
    expect(kenkoji.siteCategory).toBe("temple");
    expect(kenkoji.region).toBe("福岡県 · 福岡市東区");
    expect(suggestions.some((s) => s.targetName.includes("顕孝寺"))).toBe(false);

    const tsubomi = suggestions.find((s) => s.id === "next-uchihashi-tsubomi-iseki");
    expect(tsubomi).toBeDefined();
    expect(tsubomi!.lensId).toBe("route");
    expect(tsubomi!.topicId).toBe("ancient-highways-preset");
    expect(tsubomi!.lensCue?.trim().length).toBeGreaterThan(0);
    expect(tsubomi!.claimIds.every((id) => claimsById.has(id))).toBe(true);
    expect(tsubomi!.anchorSpotIds.every((id) => spotById.has(id))).toBe(true);
    expect(evaluateVisitCandidate(tsubomi!).accepted).toBe(true);
  });

  it("prevents false-positive ancient strata from modern monuments, open questions, and reserved hypotheses", () => {
    // 日守神社: 1983 万葉歌碑 must stay L5 only (no L1/L2 leak)
    const himoriLayers = matchedStratumCodes(spotById.get("spot-himori-jinja-kasuya")!, claimsById);
    expect(himoriLayers.has("animism")).toBe(false);
    expect(himoriLayers.has("ancient-state")).toBe(false);
    expect(himoriLayers.has("modern-reconstruction")).toBe(true);

    // 内橋熊野神社: unverified 「古墳」 question, reserved 「那津官家」, and 1930 engi inscription must NOT fire L1–L4
    const uchihashi = spotById.get("spot-uchihashi-kumano-jinja")!;
    const uchihashiLayers = matchedStratumCodes(uchihashi, claimsById);
    expect(uchihashiLayers.has("animism")).toBe(false);
    expect(uchihashiLayers.has("ancient-state")).toBe(false);
    expect(uchihashiLayers.has("ritsuryo")).toBe(false);
    expect(uchihashiLayers.has("syncretism")).toBe(false);
    expect(uchihashiLayers.has("modern-reconstruction")).toBe(true);
    const uchihashiDevotion = detectSpotDevotionMembership(uchihashi, { claimsById });
    expect(uchihashiDevotion.layers.map((l) => l.code)).toEqual([
      "nature_vessel",
      "folk_ritual",
      "narrative_memory",
    ]);

    // 正徳2年 / 宝暦元年 -> L5 (modern-reconstruction), 顕孝寺跡 -> L4 (syncretism)
    expect(matchedStratumCodes(spotById.get("spot-oonamochi-jinja-tatara")!, claimsById).has("modern-reconstruction")).toBe(true);
    expect(matchedStratumCodes(spotById.get("spot-tatara-oimatsu-jinja")!, claimsById).has("modern-reconstruction")).toBe(true);
    expect(matchedStratumCodes(spotById.get("spot-kenkoji-ato-tatara")!, claimsById).has("syncretism")).toBe(true);

    // 津屋天神社・柚須天満宮: grounded strictly via 『福岡県神社誌』 Layer-2 profile (L5 only, NO L1–L4 fabrication)
    for (const id of ["spot-tsuya-tenjinsha", "spot-yusu-tenmangu"] as const) {
      const codes = matchedStratumCodes(spotById.get(id)!, claimsById);
      expect(codes.has("animism")).toBe(false);
      expect(codes.has("ancient-state")).toBe(false);
      expect(codes.has("ritsuryo")).toBe(false);
      expect(codes.has("syncretism")).toBe(false);
      expect(codes.has("modern-reconstruction")).toBe(true);
    }

    // Open question claims remain attached for SpotQuestionsCard
    const docQuestions = claims.filter(
      (c) => c.claimKind === "question" && c.evidence.some((e) => e.passage.documentId === DOCUMENT_ID),
    );
    expect(docQuestions.length).toBeGreaterThanOrEqual(8);

    // Direct regression guard: claimKind === "question" never triggers Era or Devotion layers
    const syntheticSpot: ReviewAtlasSpot = {
      id: "spot-synthetic-question-guard",
      name: "検証用神社",
      region: "福岡県 · 福岡市東区",
      kind: "神社",
      siteCategory: "shrine",
      latitude: 33.6,
      longitude: 130.4,
      mapRole: "visited-place",
      positionStatus: "confirmed",
      claimIds: ["claim-synthetic-q"],
    };
    const syntheticClaims = buildClaimsByIdMap([
      {
        schemaVersion: "0.2.0",
        id: "claim-synthetic-q",
        statement: "古墳・那津官家・放生会との関連は未確認。",
        subject: { id: syntheticSpot.id, name: syntheticSpot.name, type: "Place" },
        predicate: "raises_question",
        object: { kind: "entity", entity: { name: "未確認論点", type: "Concept" } },
        qualifiers: {},
        claimKind: "question",
        originType: "user",
        reviewStatus: "confirmed",
        epistemic: { verification: "personal-evidence", modality: "question" },
        temporalScope: "historical_target",
        historicalTime: { kind: "unknown", label: "未確認" },
        places: [{ entityId: syntheticSpot.id, name: syntheticSpot.name, role: "observed_place" }],
        evidence: [
          {
            role: "supports",
            sourceNature: "UserHypothesis",
            documentVoice: "user-narrator",
            passage: {
              documentId: "doc-test",
              documentSha256: "a".repeat(64),
              startLine: 1,
              endLine: 1,
              quote: "古墳・那津官家・放生会との関連は未確認。",
            },
          },
        ],
        createdAt: "2026-12-27T12:00:00Z",
      },
    ]);
    expect(matchedStratumCodes(syntheticSpot, syntheticClaims).size).toBe(0);
    expect(detectSpotDevotionMembership(syntheticSpot, { claimsById: syntheticClaims }).layers).toHaveLength(0);
    expect(DEVOTION_LAYERS.length).toBe(5);
  });

  it("does not falsely promote unrelated homonymous shrines in Miyama or Kasuga", () => {
    const newSpots = TATARA_KASUYA_SPOT_IDS.map((id) => spotById.get(id)!);
    const packById = new Map(registeredLensKnowledgePacks.map((entry) => [entry.pack.id, entry.pack]));

    for (const { packId, entityId } of [
      { packId: "ancient-chieftains-network", entityId: "yamato-oimatsu-shrine" },
      { packId: "matsuroi-kyushu-network", entityId: "place-oimatsu-kumozuka" },
    ]) {
      const entity = packById.get(packId)?.entities.find((e) => e.id === entityId);
      expect(entity, `Missing ${packId}:${entityId}`).toBeDefined();
      const state = resolveEntityVisitState(entity!, undefined, newSpots);
      expect(state.isVisited, `False promotion of ${packId}:${entityId} by Tatara-Kasuya spots`).toBe(false);
    }

    const okamoto = packById.get("religion-relations")?.entities.find((e) => e.id === "okamoto-kumano-shrine");
    expect(okamoto).toBeDefined();
    const okamotoState = resolveEntityVisitState(okamoto!, undefined, spots);
    expect(okamotoState.isVisited).toBe(true);
    expect(okamotoState.primarySpotId).toBe("spot-entity-a53cfb5c6869c4a342d4");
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
    const lensTotal = Object.values(auditLensTopicGovernance()).reduce(
      (sum, list) => sum + list.length,
      0,
    );
    expect(stratumTotal).toBe(0);
    expect(devotionTotal).toBe(0);
    expect(lensTotal).toBe(0);
  });
});
