import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import { resolveSpotStratigraphyProfile } from "@/domain/knowledge/stratigraphy-profiles";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { isVerifiedCoordinateSource } from "@/domain/map/coordinate-provenance";
import { knowledgeVisitFrontierSuggestionsForVisitedSpots } from "@/domain/map/registry";
import { resolveSanctuaryComplexForSpot } from "@/domain/ontology/sanctuary-complex";
import { auditDevotionGovernance } from "@/domain/review/devotion/governance";
import { DEVOTION_LAYERS, getSpotDevotionMemberships } from "@/domain/review/devotion-types";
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

const KARATSU_ITOSHIMA_SPOT_IDS = [
  "spot-karatsu-jinja",
  "spot-karatsu-castle-outer-moat",
  "spot-kumanohara-jinja",
  "spot-karatsu-nishiteramachi-temples",
  "spot-kasuga-jinja-yobuta",
  "spot-kuri-sozui-kofun",
  "spot-kagami-jinja-karatsu",
  "spot-kagamiyama-jinja",
  "spot-sayohime-jinja-kagamiyama",
  "spot-aizenin-kagamiyama",
  "spot-kagamiyama-dosojin",
  "spot-tamashima-jinja",
  "spot-taniguchi-kofun",
  "spot-fuchikami-jinja",
  "spot-chinkaiseki-hachimangu",
] as const;

const DOCUMENT_ID = "document-44f7a549670e4f76";

function matchedStratumCodes(
  spot: ReviewAtlasSpot,
  claimsById: ReturnType<typeof buildClaimsByIdMap>,
): Set<StratumCode> {
  const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
  return new Set(report.details.filter((detail) => detail.matched).map((detail) => detail.layer.code));
}

describe("Karatsu & Itoshima (2026-12-13) Plan A ingestion & governance invariants", () => {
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

  it("verifies all 15 visited spots, observed_place claims, 15-spot itinerary, and zero leak paths", () => {
    const doc = documents.find((d) => d.id === DOCUMENT_ID);
    expect(doc).toBeDefined();
    expect(doc!.path).toBe("旅行記/唐津・糸島古代史祭祀景観探索記録_2026-12-13.md");
    expect(documents.every((d) => !d.path.startsWith("/"))).toBe(true);
    expect(JSON.stringify(doc)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);

    const journey = journeys.find((j) => j.id === "journey-karatsu-itoshima-2026-12-13");
    expect(journey).toBeDefined();
    expect(journey?.spotIds).toEqual([...KARATSU_ITOSHIMA_SPOT_IDS]);
    expect(journey?.documentIds).toContain(DOCUMENT_ID);

    for (const spotId of KARATSU_ITOSHIMA_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Missing ingested spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.kind).not.toMatch(/候補|要確認|未定|仮/);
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
          expect(ev.passage.documentSha256).toBe(
            "44f7a549670e4f768c0c76e49a409883d7d2aa3abf10a1d3c5606a95abae8b68",
          );
          expect(ev.passage.passageSha256).toBeTruthy();
          expect(ev.passage.quote).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
        }
      }
    }

    const docClaims = claims.filter((c) => c.evidence.some((e) => e.passage.documentId === DOCUMENT_ID));
    expect(docClaims).toHaveLength(32);
    for (const claim of docClaims) {
      expect(claim.places.some((p) => p.role === "observed_place")).toBe(true);
      expect(JSON.stringify(claim)).not.toMatch(/\/home\/antigravity|images\.openai\.com/);
    }

    const itinerary = connections.find(
      (c) => c.id === "itinerary-karatsu-itoshima-2026-12-13",
    );
    expect(itinerary).toBeDefined();
    expect(itinerary!.connectionKind).toBe("itinerary");
    expect(itinerary!.displayMode).toBe("line");
    expect(itinerary!.spotIds).toEqual([...KARATSU_ITOSHIMA_SPOT_IDS]);
  });

  it("promotes visited nodes across 3 LENS topics and retires/registers Plan A Frontier suggestions", () => {
    const jinguTopic = registeredLensTopics.find((t) => t.id === "jingu-kogo-legend-preset");
    expect(jinguTopic).toBeDefined();
    const jinguProj = projectLensPreset(jinguTopic!.pack, jinguTopic!.presetId);
    const jinguLinks = buildLensExplorationLinksByIdentity(claims, spots, jinguProj.nodes);
    for (const nodeId of [
      "kagami-jinja-karatsu",
      "kagamiyama-jinja",
      "tamashima-jinja",
      "chinkaiseki-hachimangu",
    ] as const) {
      const node = jinguProj.nodes.find((n) => n.id === nodeId);
      expect(node, `Missing Jingu node ${nodeId}`).toBeDefined();
      expect(resolveEntityVisitState(node!, jinguLinks.get(node!.id), spots).isVisited).toBe(true);
    }

    const marineTopic = registeredLensTopics.find((t) => t.id === "marine-deities-preset");
    expect(marineTopic).toBeDefined();
    const marineProj = projectLensPreset(marineTopic!.pack, marineTopic!.presetId);
    const marineLinks = buildLensExplorationLinksByIdentity(claims, spots, marineProj.nodes);
    const karatsuNode = marineProj.nodes.find((n) => n.id === "karatsu-shrine");
    const kashiwajimaNode = marineProj.nodes.find((n) => n.id === "kashiwajima-sumiyoshi");
    expect(karatsuNode).toBeDefined();
    expect(kashiwajimaNode).toBeDefined();
    expect(resolveEntityVisitState(karatsuNode!, marineLinks.get(karatsuNode!.id), spots).isVisited).toBe(true);
    expect(
      resolveEntityVisitState(kashiwajimaNode!, marineLinks.get(kashiwajimaNode!.id), spots).isVisited,
    ).toBe(false);

    const sankakuTopic = registeredLensTopics.find((t) => t.id === "sankakubuchi-alliance-preset");
    expect(sankakuTopic).toBeDefined();
    const sankakuProj = projectLensPreset(sankakuTopic!.pack, sankakuTopic!.presetId);
    const sankakuLinks = buildLensExplorationLinksByIdentity(claims, spots, sankakuProj.nodes);
    const taniguchiNode = sankakuProj.nodes.find((n) => n.id === "place-taniguchi-kofun");
    expect(taniguchiNode).toBeDefined();
    expect(
      resolveEntityVisitState(taniguchiNode!, sankakuLinks.get(taniguchiNode!.id), spots).isVisited,
    ).toBe(true);

    // Retired Frontier suggestions must be gone
    expect(suggestions.find((s) => s.id === "next-kuri-sozui-kofun")).toBeUndefined();
    expect(suggestions.find((s) => s.id === "next-kagamiyama-karatsu")).toBeUndefined();

    // Newly registered LENS-scoped Frontier suggestions must exist
    expect(suggestions.find((s) => s.id === "next-tsukada-minami-fukae-ekika")).toMatchObject({
      lensId: "route",
      topicId: "ancient-highways-preset",
    });
    expect(suggestions.find((s) => s.id === "next-kashiwajima-sumiyoshi")).toMatchObject({
      lensId: "mythology",
      topicId: "marine-deities-preset",
      targetPlaceId: "kashiwajima-sumiyoshi",
    });

    // Visited LENS nodes must be filtered out of live Frontier suggestions
    const liveFrontier = knowledgeVisitFrontierSuggestionsForVisitedSpots(spots, {
      includeUnanchored: true,
    });
    for (const visitedEntityId of [
      "kagami-jinja-karatsu",
      "kagamiyama-jinja",
      "tamashima-jinja",
      "chinkaiseki-hachimangu",
      "karatsu-shrine",
      "place-taniguchi-kofun",
    ] as const) {
      expect(liveFrontier.some((s) => s.targetPlaceId === visitedEntityId)).toBe(false);
    }
  });

  it("enforces exact STRATUM layers, non-leakage of unattested lower strata, and zero governance violations", () => {
    const expectedProfiles: ReadonlyArray<readonly [string, string]> = [
      ["spot-kagami-jinja-karatsu", "stratigraphy-kagami-jinja-karatsu"],
      ["spot-karatsu-jinja", "stratigraphy-karatsu-jinja"],
      ["spot-tamashima-jinja", "stratigraphy-tamashima-jinja"],
      ["spot-chinkaiseki-hachimangu", "stratigraphy-chinkaiseki-hachimangu"],
      ["spot-kagamiyama-jinja", "stratigraphy-kagamiyama-jinja"],
      ["spot-kasuga-jinja-yobuta", "stratigraphy-kasuga-jinja-yobuta"],
      ["spot-fuchikami-jinja", "stratigraphy-fuchikami-jinja"],
    ];
    for (const [spotId, profileId] of expectedProfiles) {
      const spot = spotById.get(spotId)!;
      expect(resolveSpotStratigraphyProfile(spot)?.id).toBe(profileId);
    }

    // Zero L1 (animism) leak on all 7 profiled shrines + Summit shrines
    for (const spotId of [
      "spot-kagami-jinja-karatsu",
      "spot-karatsu-jinja",
      "spot-tamashima-jinja",
      "spot-chinkaiseki-hachimangu",
      "spot-kagamiyama-jinja",
      "spot-kasuga-jinja-yobuta",
      "spot-sayohime-jinja-kagamiyama",
      "spot-aizenin-kagamiyama",
      "spot-kagamiyama-dosojin",
      "spot-fuchikami-jinja",
    ] as const) {
      expect(matchedStratumCodes(spotById.get(spotId)!, claimsById).has("animism")).toBe(false);
    }

    // Tamashima Jinja: L2 B_ANCIENT_TEXTUAL (Manyoshu/Fudoki) + L4 + L5, without ritsuryo
    const tamashimaReport = getSpotStratumDetailReport(
      spotById.get("spot-tamashima-jinja")!,
      CHRONOLOGICAL_STRATA,
      { claimsById },
    );
    expect(matchedStratumCodes(spotById.get("spot-tamashima-jinja")!, claimsById)).toEqual(
      new Set(["ancient-state", "syncretism", "modern-reconstruction"]),
    );
    expect(tamashimaReport.details.find((d) => d.layer.code === "ancient-state")?.groundingTier).toBe(
      "B_ANCIENT_TEXTUAL",
    );

    // Chinkaiseki Hachimangu: L2 B_ANCIENT_TEXTUAL (Manyoshu/Fudoki) + L5, without ritsuryo/syncretism
    const chinkaisekiReport = getSpotStratumDetailReport(
      spotById.get("spot-chinkaiseki-hachimangu")!,
      CHRONOLOGICAL_STRATA,
      { claimsById },
    );
    expect(matchedStratumCodes(spotById.get("spot-chinkaiseki-hachimangu")!, claimsById)).toEqual(
      new Set(["ancient-state", "modern-reconstruction"]),
    );
    expect(chinkaisekiReport.details.find((d) => d.layer.code === "ancient-state")?.groundingTier).toBe(
      "B_ANCIENT_TEXTUAL",
    );

    // Kagami Jinja: L4 + L5 only (no L1/L2/L3)
    expect(matchedStratumCodes(spotById.get("spot-kagami-jinja-karatsu")!, claimsById)).toEqual(
      new Set(["syncretism", "modern-reconstruction"]),
    );

    // Karatsu Jinja, Yobuta Kasuga Jinja, and Fuchikami Jinja (Meiji 42 amalgamation): L5 only
    for (const l5OnlySpotId of [
      "spot-karatsu-jinja",
      "spot-kasuga-jinja-yobuta",
      "spot-fuchikami-jinja",
    ] as const) {
      expect(matchedStratumCodes(spotById.get(l5OnlySpotId)!, claimsById)).toEqual(
        new Set(["modern-reconstruction"]),
      );
    }

    // Early Kofun sites: L2 A_ARCHAEOLOGICAL grounded; Kuri Sozui additionally preserves late-Heian 経塚 (L4)
    const kuriReport = getSpotStratumDetailReport(spotById.get("spot-kuri-sozui-kofun")!, CHRONOLOGICAL_STRATA, {
      claimsById,
    });
    expect(matchedStratumCodes(spotById.get("spot-kuri-sozui-kofun")!, claimsById)).toEqual(
      new Set(["ancient-state", "syncretism"]),
    );
    expect(kuriReport.details.find((d) => d.layer.code === "ancient-state")?.groundingTier).toBe(
      "A_ARCHAEOLOGICAL",
    );

    const taniguchiReport = getSpotStratumDetailReport(spotById.get("spot-taniguchi-kofun")!, CHRONOLOGICAL_STRATA, {
      claimsById,
    });
    expect(matchedStratumCodes(spotById.get("spot-taniguchi-kofun")!, claimsById)).toEqual(
      new Set(["ancient-state"]),
    );
    expect(taniguchiReport.details.find((d) => d.layer.code === "ancient-state")?.groundingTier).toBe(
      "A_ARCHAEOLOGICAL",
    );

    // Sayohime Shrine (2012 modern legend founding): 0 matched strata, cleanly categorized without under_investigation
    const sayohimeSpot = spotById.get("spot-sayohime-jinja-kagamiyama")!;
    expect(sayohimeSpot.siteCategory).toBe("modern_religious");
    expect(matchedStratumCodes(sayohimeSpot, claimsById).size).toBe(0);
    expect(resolveNonStratumReason(sayohimeSpot, resolveSpotStratigraphyProfile(sayohimeSpot))).toBe(
      "modern_conception_religious",
    );

    // Kagamiyama Summit: L2 B_ANCIENT_TEXTUAL (Hizen Fudoki & Manyoshu Vol.5) + L5 (Meiji 40 Gosoku no Kutsu literary monuments) + Tier C reference, ZERO L1/L3/L4
    const kagamiyamaSpot = spotById.get("spot-kagamiyama-jinja")!;
    const kagamiyamaReport = getSpotStratumDetailReport(kagamiyamaSpot, CHRONOLOGICAL_STRATA, { claimsById });
    expect(matchedStratumCodes(kagamiyamaSpot, claimsById)).toEqual(
      new Set(["ancient-state", "modern-reconstruction"]),
    );
    expect(kagamiyamaReport.details.find((d) => d.layer.code === "ancient-state")?.groundingTier).toBe(
      "B_ANCIENT_TEXTUAL",
    );
    expect(kagamiyamaReport.hasTierCReference).toBe(true);

    const stratumAudit = auditStratumGovernance({ spots, claims });
    expect(stratumAudit.calendarYearViolations).toEqual([]);
    expect(stratumAudit.umbrellaClaimBleedViolations).toEqual([]);
    expect(stratumAudit.kindMismatchViolations).toEqual([]);
    expect(stratumAudit.unsafeRegexRuleViolations).toEqual([]);
    expect(stratumAudit.archetypeSubstringViolations).toEqual([]);
    expect(stratumAudit.multiPrecinctPrimaryViolations).toEqual([]);
    expect(stratumAudit.categoryCClaimedOriginAncientViolations).toEqual([]);
    expect(stratumAudit.l1FolkNatureInflationViolations).toEqual([]);
    expect(stratumAudit.l2LaterLegendInflationViolations).toEqual([]);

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

  it("illuminates orthogonal Devotion phases (P1–P5) across Mt. Kagamiyama & Karatsu-Itoshima and unites Mt. Kagamiyama in SanctuaryComplex", () => {
    const devotionMemberships = getSpotDevotionMemberships(spots, DEVOTION_LAYERS, { claimsById });
    const devotionCodes = (spotId: string) =>
      devotionMemberships.get(spotId)!.layers.map((layer) => layer.code);

    expect(devotionCodes("spot-kagami-jinja-karatsu")).toEqual([
      "nature_vessel",
      "folk_ritual",
      "lord_sect",
      "state_public",
      "narrative_memory",
    ]);
    expect(devotionCodes("spot-kagamiyama-jinja")).toEqual(["nature_vessel", "narrative_memory"]);
    expect(devotionCodes("spot-aizenin-kagamiyama")).toEqual(["nature_vessel", "lord_sect"]);
    expect(devotionCodes("spot-kagamiyama-dosojin")).toEqual(["folk_ritual", "lord_sect", "narrative_memory"]);
    expect(devotionCodes("spot-sayohime-jinja-kagamiyama")).toEqual([]);
    expect(devotionCodes("spot-karatsu-jinja")).toEqual([
      "folk_ritual",
      "lord_sect",
      "narrative_memory",
    ]);
    expect(devotionCodes("spot-tamashima-jinja")).toEqual([
      "nature_vessel",
      "folk_ritual",
      "lord_sect",
      "narrative_memory",
    ]);
    expect(devotionCodes("spot-chinkaiseki-hachimangu")).toEqual([
      "nature_vessel",
      "folk_ritual",
      "narrative_memory",
    ]);
    expect(devotionCodes("spot-karatsu-nishiteramachi-temples")).toEqual(["lord_sect"]);
    expect(devotionCodes("spot-fuchikami-jinja")).toEqual([]);

    // Ontology Lv.3 Composite SanctuaryComplex linking Kagami Jinja (foot) with the 4 Mt. Kagamiyama summit spots
    const kagamiFoot = resolveSanctuaryComplexForSpot("spot-kagami-jinja-karatsu");
    expect(kagamiFoot?.complex.id).toBe("complex-kagamiyama-kagami-jinja");
    expect(kagamiFoot?.member.role).toBe("primary_precinct");

    for (const summitId of [
      "spot-kagamiyama-jinja",
      "spot-aizenin-kagamiyama",
      "spot-kagamiyama-dosojin",
      "spot-sayohime-jinja-kagamiyama",
    ] as const) {
      const m = resolveSanctuaryComplexForSpot(summitId);
      expect(m?.complex.id, `Expected ${summitId} in complex-kagamiyama-kagami-jinja`).toBe(
        "complex-kagamiyama-kagami-jinja",
      );
      expect(m?.member.role).not.toBe("primary_precinct");
    }
  });
});
