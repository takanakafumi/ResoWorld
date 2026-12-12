import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { isVerifiedCoordinateSource } from "@/domain/map/coordinate-provenance";
import { knowledgeVisitFrontierSuggestionsForVisitedSpots } from "@/domain/map/registry";
import { auditDevotionGovernance } from "@/domain/review/devotion/governance";
import { getSpotDevotionMemberships } from "@/domain/review/devotion/matcher";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  resolveNonStratumReason,
  type StratumCode,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import { resolveEntityVisitState } from "./entity-visit-state";
import { buildLensExplorationLinksByIdentity } from "./exploration-links";
import { registeredLensTopics } from "./knowledge-registry";
import { projectLensPreset } from "./projection";

const KARATSU_YOBUKO_NAGOYA_SPOT_IDS = [
  "spot-nabatake-matsurokan",
  "spot-tajima-jinja-kabeshima",
  "spot-yobuko-tourism-hall",
  "spot-hyotanzuka-kofun-kabeshima",
  "spot-nagoya-castle-museum",
  "spot-nagoya-castle-ruins",
  "spot-hadomisaki-undersea-tower",
] as const;

function matchedStratumCodes(
  spot: ReviewAtlasSpot,
  claimsById: ReturnType<typeof buildClaimsByIdMap>,
): Set<StratumCode> {
  const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
  return new Set(report.details.filter((d) => d.matched).map((d) => d.layer.code));
}

describe("Karatsu, Yobuko & Nagoya 2026-12-12 Travelogue Ingestion & Tri-Space Invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const suggestions = dataset.atlas?.suggestions ?? [];
  const journeys = dataset.atlas?.journeys ?? [];
  const connections = dataset.atlas?.connections ?? [];
  const documents = (dataset as unknown as { documents?: Array<{ id: string; title: string; path: string }> }).documents ?? [];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);

  it("ingests both travelogue documents, all 7 visited spots with verified provenance, observed_place SHA-256 claims, zero leaks, and ordered itinerary", () => {
    const mainDoc = documents.find((d) => d.path === "旅行記/唐津・呼子・名護屋探索記録_2026-12-12.md");
    const suppDoc = documents.find((d) => d.path === "旅行記/唐津・呼子・名護屋探索記録_ファクト補遺_2026-12-12.md");
    expect(mainDoc).toBeDefined();
    expect(suppDoc).toBeDefined();
    expect(documents.every((d) => !d.path.startsWith("/"))).toBe(true);

    const journey = journeys.find((j) => j.id === "journey-karatsu-yobuko-nagoya-2026-12-12");
    expect(journey).toBeDefined();
    expect(journey?.spotIds).toEqual([...KARATSU_YOBUKO_NAGOYA_SPOT_IDS]);
    expect(journey?.documentIds).toEqual(expect.arrayContaining([mainDoc!.id, suppDoc!.id]));

    for (const spotId of KARATSU_YOBUKO_NAGOYA_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Atlas must contain ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.kind).not.toMatch(/候補|要確認|未定|仮/);
      expect(spot!.coordinateSource).toBeDefined();
      expect(isVerifiedCoordinateSource(spot!.coordinateSource!)).toBe(true);

      const spotClaims = (spot!.claimIds ?? [])
        .map((id) => claimsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      expect(spotClaims.length).toBeGreaterThanOrEqual(3);

      for (const claim of spotClaims) {
        expect(
          claim.places.some((p) => p.entityId === spotId && p.role === "observed_place"),
          `Claim ${claim.id} must deterministically carry role="observed_place" for ${spotId}`,
        ).toBe(true);
        expect(claim.statement).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
        for (const ev of claim.evidence) {
          expect(ev.passage.passageSha256).toBeTruthy();
          expect(ev.passage.quote).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
        }
      }
    }

    const itinerary = connections.find((c) => c.id === "itinerary-karatsu-yobuko-nagoya-2026-12-12");
    expect(itinerary).toBeDefined();
    expect(itinerary?.connectionKind).toBe("itinerary");
    expect(itinerary?.displayMode).toBe("line");
    expect(itinerary?.spotIds).toEqual([...KARATSU_YOBUKO_NAGOYA_SPOT_IDS]);
  });

  it("enforces deterministic tri-space promotion for Wajinden karatsu, Yayoi place-nabatake, Marine tajima-shrine, unvisited Kakarashima, and 3 Plan-A Frontier suggestions", () => {
    const topicById = new Map(registeredLensTopics.map((t) => [t.id, t]));

    // 1. wajinden-route-comparison: area node "karatsu" auto-promotes via spot-nabatake-matsurokan
    const wajindenTopic = topicById.get("wajinden-route-comparison");
    expect(wajindenTopic).toBeDefined();
    const wajindenProj = projectLensPreset(wajindenTopic!.pack, wajindenTopic!.presetId);
    const wajindenLinks = buildLensExplorationLinksByIdentity(claims, spots, wajindenProj.nodes);
    const karatsuArea = wajindenProj.nodes.find((n) => n.id === "karatsu");
    expect(karatsuArea).toBeDefined();
    expect(resolveEntityVisitState(karatsuArea!, wajindenLinks.get(karatsuArea!.id), spots).isVisited).toBe(true);

    // 2. yayoi-archaeology-preset: place-nabatake promoted to visited via spot-nabatake-matsurokan
    const yayoiTopic = topicById.get("yayoi-archaeology-preset");
    expect(yayoiTopic).toBeDefined();
    const yayoiProj = projectLensPreset(yayoiTopic!.pack, yayoiTopic!.presetId);
    const yayoiLinks = buildLensExplorationLinksByIdentity(claims, spots, yayoiProj.nodes);
    const nabatakeNode = yayoiProj.nodes.find((n) => n.id === "place-nabatake");
    expect(nabatakeNode).toBeDefined();
    const nabatakeVisit = resolveEntityVisitState(nabatakeNode!, yayoiLinks.get(nabatakeNode!.id), spots);
    expect(nabatakeVisit.isVisited).toBe(true);
    expect(nabatakeVisit.primarySpotId).toBe("spot-nabatake-matsurokan");

    // 3. marine-deities-preset: tajima-shrine promoted to visited via spot-tajima-jinja-kabeshima
    const marineTopic = topicById.get("marine-deities-preset");
    expect(marineTopic).toBeDefined();
    expect(marineTopic?.perspectiveId).toBe("mythology");
    const marineProj = projectLensPreset(marineTopic!.pack, marineTopic!.presetId);
    const marineLinks = buildLensExplorationLinksByIdentity(claims, spots, marineProj.nodes);
    const tajimaNode = marineProj.nodes.find((n) => n.id === "tajima-shrine");
    expect(tajimaNode).toBeDefined();
    const tajimaVisit = resolveEntityVisitState(tajimaNode!, marineLinks.get(tajimaNode!.id), spots);
    expect(tajimaVisit.isVisited).toBe(true);
    expect(tajimaVisit.primarySpotId).toBe("spot-tajima-jinja-kabeshima");

    // 4. jingu-kogo-legend-preset: kakarashima-obiyaura exists cleanly as unvisited
    const jinguTopic = topicById.get("jingu-kogo-legend-preset");
    expect(jinguTopic).toBeDefined();
    const jinguProj = projectLensPreset(jinguTopic!.pack, jinguTopic!.presetId);
    const jinguLinks = buildLensExplorationLinksByIdentity(claims, spots, jinguProj.nodes);
    const kakaraNode = jinguProj.nodes.find((n) => n.id === "kakarashima-obiyaura");
    expect(kakaraNode).toBeDefined();
    expect(resolveEntityVisitState(kakaraNode!, jinguLinks.get(kakaraNode!.id), spots).isVisited).toBe(false);

    // 5. Plan A Frontier suggestions (3 strictly LENS-scoped spots) and absence of visited nodes in live Frontier
    const kuri = suggestions.find((s) => s.id === "next-kuri-sozui-kofun");
    expect(kuri).toMatchObject({ lensId: "route", topicId: "wajinden-route-comparison" });

    const kakaraSugg = suggestions.find((s) => s.id === "next-kakarashima-obiyaura");
    expect(kakaraSugg).toMatchObject({
      lensId: "mythology",
      topicId: "jingu-kogo-legend-preset",
      targetPlaceId: "kakarashima-obiyaura",
    });

    const kagamiyama = suggestions.find((s) => s.id === "next-kagamiyama-karatsu");
    expect(kagamiyama).toMatchObject({ lensId: "mythology", topicId: "marine-deities-preset" });

    const liveFrontier = knowledgeVisitFrontierSuggestionsForVisitedSpots(spots, {
      includeUnanchored: true,
    });
    expect(liveFrontier.some((s) => s.targetPlaceId === "place-nabatake")).toBe(false);
    expect(liveFrontier.some((s) => s.targetPlaceId === "tajima-shrine")).toBe(false);
  });

  it("enforces exact STRATUM layers, Devotion P1-P5 (for Tajima Shrine), Non-Stratum reasons, and zero governance violations", () => {
    const nabatake = spotById.get("spot-nabatake-matsurokan")!;
    expect([...matchedStratumCodes(nabatake, claimsById)]).toEqual(["animism"]);

    const hyotanzuka = spotById.get("spot-hyotanzuka-kofun-kabeshima")!;
    expect([...matchedStratumCodes(hyotanzuka, claimsById)]).toEqual(["ancient-state"]);

    const tajima = spotById.get("spot-tajima-jinja-kabeshima")!;
    expect(resolveSpotStratigraphyProfile(tajima)?.id).toBe("stratigraphy-tajima-jinja-kabeshima");
    const tajimaReport = getSpotStratumDetailReport(tajima, CHRONOLOGICAL_STRATA, { claimsById });
    const tajimaCodes = new Set(tajimaReport.details.filter((d) => d.matched).map((d) => d.layer.code));
    expect(tajimaCodes).toEqual(new Set(["ritsuryo", "syncretism", "modern-reconstruction"]));
    expect(tajimaCodes.has("animism")).toBe(false);
    expect(tajimaCodes.has("ancient-state")).toBe(false);
    const tajimaL1 = tajimaReport.details.find((d) => d.layer.code === "animism");
    expect(tajimaL1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
    expect(tajimaL1?.referenceBasis?.matchedToken).toBe("巨樹");

    const devotionMemberships = getSpotDevotionMemberships(spots, undefined, { claimsById });
    const tajimaDevotion = devotionMemberships.get("spot-tajima-jinja-kabeshima");
    expect(tajimaDevotion).toBeDefined();
    expect(tajimaDevotion!.layers.map((l) => l.code)).toEqual(
      expect.arrayContaining(["nature_vessel", "folk_ritual", "lord_sect", "state_public", "narrative_memory"]),
    );

    const nagoyaRuins = spotById.get("spot-nagoya-castle-ruins")!;
    expect(matchedStratumCodes(nagoyaRuins, claimsById)).toEqual(
      new Set(["syncretism", "modern-reconstruction"]),
    );

    for (const museumId of ["spot-yobuko-tourism-hall", "spot-nagoya-castle-museum"] as const) {
      const museum = spotById.get(museumId)!;
      const report = getSpotStratumDetailReport(museum, CHRONOLOGICAL_STRATA, { claimsById });
      expect(report.matchedCount).toBe(0);
      expect(resolveNonStratumReason(museum)).toBe("museum_archive");
    }

    const hadomisaki = spotById.get("spot-hadomisaki-undersea-tower")!;
    const hadomisakiReport = getSpotStratumDetailReport(hadomisaki, CHRONOLOGICAL_STRATA, { claimsById });
    expect(hadomisakiReport.matchedCount).toBe(0);
    expect(resolveNonStratumReason(hadomisaki)).toBe("scenic_landscape");

    const stratumAudit = auditStratumGovernance({ spots, claims });
    expect(stratumAudit.calendarYearViolations).toEqual([]);
    expect(stratumAudit.umbrellaClaimBleedViolations).toEqual([]);
    expect(stratumAudit.kindMismatchViolations).toEqual([]);
    expect(stratumAudit.unsafeRegexRuleViolations).toEqual([]);
    expect(stratumAudit.archetypeSubstringViolations).toEqual([]);

    const devotionAudit = auditDevotionGovernance({ spots, claims });
    expect(devotionAudit.conceptionLeakViolations).toEqual([]);
    expect(devotionAudit.ineligibleSpotViolations).toEqual([]);
    expect(devotionAudit.routineSonshaP4Violations).toEqual([]);
    expect(devotionAudit.unsafeRegexViolations).toEqual([]);
    expect(devotionAudit.borrowedMotifLeakViolations).toEqual([]);

    const lensAudit = auditLensTopicGovernance();
    expect(lensAudit.missingExplicitSpatialScaleTopicIds).toEqual([]);
    expect(lensAudit.unusedTopicFocusKeys).toEqual([]);
    expect(lensAudit.registryDriftViolations).toEqual([]);
    expect(lensAudit.highDensityViolations).toEqual([]);
    expect(lensAudit.unregisteredPresetViolations).toEqual([]);
    expect(lensAudit.invalidScopeClusterRefs).toEqual([]);
  });
});
