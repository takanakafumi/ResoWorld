import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import { resolveEntityVisitState } from "@/domain/lens-packs/entity-visit-state";
import { registeredLensKnowledgePacks } from "@/domain/lens-packs/knowledge-registry";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { knowledgeVisitFrontierSuggestionsForVisitedSpots } from "@/domain/map/registry";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  resolveNonStratumReason,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";

const HOMAN_SPOT_IDS = [
  "spot-kamado-jinja-gegu",
  "spot-homan-akanoi",
  "spot-homan-kameishibo-rock-hotel",
  "spot-homan-chugu-ato",
  "spot-homan-bateiseki",
  "spot-homan-kongobyoekutsu",
  "spot-kamado-jinja-jogu",
  "spot-mikasa-no-yu",
] as const;

describe("2026-11-29 Mt. Homan & Kamado Jinja Travelogue Ingestion Semantic Invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);

  it("ingests all 8 Mt. Homan spots as confirmed visited-place with observed_place primary claims", () => {
    for (const spotId of HOMAN_SPOT_IDS) {
      const spot = spots.find((s) => s.id === spotId);
      expect(spot, `Expected ingested spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");

      const spotClaims = (spot!.claimIds ?? [])
        .map((id) => claimsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      expect(spotClaims.length).toBeGreaterThanOrEqual(1);
      expect(
        spotClaims.some((c) => c.places.some((p) => p.role === "observed_place")),
        `Spot ${spotId} must have at least one observed_place claim (Principle 17)`,
      ).toBe(true);
    }

    const itinerary = (dataset.atlas?.connections ?? []).find(
      (c) => c.id === "itinerary-homan-kamado-2026-11-29",
    );
    expect(itinerary).toBeDefined();
    expect(itinerary?.spotIds).toEqual([...HOMAN_SPOT_IDS]);
  });

  it("deterministically promotes place-kamado-jinja across Map, LENS, and Frontier (Principle 14)", () => {
    const shikinaishaEntry = registeredLensKnowledgePacks.find(
      (entry) => entry.pack.id === "shikinaisha-chikuzen-buzen",
    );
    expect(shikinaishaEntry).toBeDefined();

    const kamadoEntity = shikinaishaEntry!.pack.entities.find(
      (e) => e.id === "place-kamado-jinja",
    );
    expect(kamadoEntity).toBeDefined();
    expect(kamadoEntity?.primarySpotId).toBe("spot-kamado-jinja-gegu");

    const visitState = resolveEntityVisitState(kamadoEntity!, undefined, spots);
    expect(visitState.isVisited).toBe(true);
    if (visitState.granularity === "site") {
      expect(visitState.primarySpotId).toBe("spot-kamado-jinja-gegu");
    }

    const liveFrontiers = knowledgeVisitFrontierSuggestionsForVisitedSpots(spots);
    expect(liveFrontiers.some((f) => f.targetPlaceId === "place-kamado-jinja")).toBe(false);
  });

  it("classifies Kamado Jogu (summit) as A_BEDROCK_CONTINUITY primary sanctuary, keeps Gegu (foothills) free of historical_source leakage, and classifies Mikasa-no-Yu as 0-layer", () => {
    const gegu = spots.find((s) => s.id === "spot-kamado-jinja-gegu")!;
    const jogu = spots.find((s) => s.id === "spot-kamado-jinja-jogu")!;
    const onsen = spots.find((s) => s.id === "spot-mikasa-no-yu")!;

    const joguProfile = resolveSpotStratigraphyProfile(jogu);
    expect(joguProfile?.id).toBe("stratigraphy-kamado-homan");
    expect(joguProfile?.historicalNature).toBe("A_BEDROCK_CONTINUITY");
    expect(joguProfile?.formationModel).toBe("accumulated");
    expect(isPrimarySiteForStratigraphy(jogu, joguProfile!)).toBe(true);

    const joguReport = getSpotStratumDetailReport(jogu, CHRONOLOGICAL_STRATA, {
      claimsById,
      connections: dataset.atlas?.connections ?? [],
    });
    expect(joguReport.isMultiLayered).toBe(true);
    expect(joguReport.matchedCount).toBeGreaterThanOrEqual(4);

    // Gegu (foothills) still resolves the 7-item profile card for reference, but is a satellite (no historical_source leakage)
    const geguProfile = resolveSpotStratigraphyProfile(gegu);
    expect(geguProfile?.id).toBe("stratigraphy-kamado-homan");
    expect(isPrimarySiteForStratigraphy(gegu, geguProfile!)).toBe(false);

    const geguReport = getSpotStratumDetailReport(gegu, CHRONOLOGICAL_STRATA, {
      claimsById,
      connections: dataset.atlas?.connections ?? [],
    });
    expect(
      geguReport.details.every((d) => d.basis?.kind !== "historical_source"),
      "Foothills lower shrine must not inherit summit historical_source strata",
    ).toBe(true);
    expect(geguReport.matchedCount).toBeLessThan(joguReport.matchedCount);

    const onsenReport = getSpotStratumDetailReport(onsen, CHRONOLOGICAL_STRATA, {
      claimsById,
      connections: dataset.atlas?.connections ?? [],
    });
    expect(onsenReport.matchedCount).toBe(0);
    expect(resolveNonStratumReason(onsen)).toBe("modern_infrastructure");
  });

  it("maintains zero STRATUM and LENS governance violations after ingestion", () => {
    const stratumReport = auditStratumGovernance({ spots, claims });
    expect(stratumReport.calendarYearViolations).toEqual([]);
    expect(stratumReport.umbrellaClaimBleedViolations).toEqual([]);
    expect(stratumReport.kindMismatchViolations).toEqual([]);
    expect(stratumReport.unsafeRegexRuleViolations).toEqual([]);
    expect(stratumReport.archetypeSubstringViolations).toEqual([]);

    const lensReport = auditLensTopicGovernance();
    expect(lensReport.missingExplicitSpatialScaleTopicIds).toEqual([]);
    expect(lensReport.unusedTopicFocusKeys).toEqual([]);
    expect(lensReport.registryDriftViolations).toEqual([]);
    expect(lensReport.highDensityViolations).toEqual([]);
    expect(lensReport.unregisteredPresetViolations).toEqual([]);
    expect(lensReport.invalidScopeClusterRefs).toEqual([]);
  });
});
