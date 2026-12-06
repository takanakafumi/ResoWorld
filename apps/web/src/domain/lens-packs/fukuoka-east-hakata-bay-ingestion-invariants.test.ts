import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  isPrimarySiteForStratigraphy,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import { resolveEntityVisitState } from "@/domain/lens-packs/entity-visit-state";
import { registeredLensKnowledgePacks } from "@/domain/lens-packs/knowledge-registry";
import { auditLensTopicGovernance } from "@/domain/lenses/taxonomy-governance";
import { isVerifiedCoordinateSource } from "@/domain/map/coordinate-provenance";
import { knowledgeVisitFrontierSuggestionsForVisitedSpots } from "@/domain/map/registry";
import { resolveSanctuaryComplexForSpot } from "@/domain/ontology/sanctuary-complex";
import { auditStratumGovernance } from "@/domain/review/stratum-governance";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumDetailReport,
  resolveNonStratumReason,
  type StratumCode,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";

const FUKUOKA_EAST_HAKATA_BAY_SPOT_IDS = [
  "spot-kanenokuma-homan-gu",
  "spot-kanenokuma-ruins",
  "spot-imazato-fudo-kofun",
  "spot-shinmei-daijingu-kyushu",
  "spot-morooka-b-site",
  "spot-morooka-hachimangu",
  "spot-naka-hachiman-kofun",
  "spot-hie-warehouse-site",
  "spot-hakozaki-gu",
  "spot-ekoin-torodo",
  "spot-najima-jinja",
  "spot-najima-kofun",
  "spot-najima-castle-ruins",
  "spot-soei-ji-najima-benzaiten",
] as const;

function matchedStratumCodes(
  spot: ReviewAtlasSpot,
  claimsById: ReturnType<typeof buildClaimsByIdMap>,
): Set<StratumCode> {
  const report = getSpotStratumDetailReport(spot, CHRONOLOGICAL_STRATA, { claimsById });
  return new Set(report.details.filter((d) => d.matched).map((d) => d.layer.code));
}

describe("2026-12-05 Fukuoka Plain East & Hakata Bay Ingestion Semantic Invariants", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];
  const claims = dataset.claims ?? [];
  const claimsById = buildClaimsByIdMap(claims);
  const spotById = new Map(spots.map((s) => [s.id, s]));

  it("ingests all 14 field spots as visited-place with verified coordinateSource, observed_place SHA-256 claims, and itinerary order", () => {
    for (const spotId of FUKUOKA_EAST_HAKATA_BAY_SPOT_IDS) {
      const spot = spotById.get(spotId);
      expect(spot, `Expected spot ${spotId}`).toBeDefined();
      expect(spot!.mapRole).toBe("visited-place");
      expect(spot!.positionStatus).toBe("confirmed");
      expect(spot!.coordinateSource).toBeDefined();
      expect(isVerifiedCoordinateSource(spot!.coordinateSource!)).toBe(true);

      const spotClaims = (spot!.claimIds ?? [])
        .map((id) => claimsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      expect(spotClaims.length).toBeGreaterThanOrEqual(1);
      expect(
        spotClaims.some((c) => c.places.some((p) => p.role === "observed_place")),
        `Spot ${spotId} must carry observed_place claim (Principle 5)`,
      ).toBe(true);
      expect(
        spotClaims.every((c) => c.evidence.every((e) => Boolean(e.passage?.passageSha256))),
        `Spot ${spotId} claims must carry SHA-256 passage verification`,
      ).toBe(true);
    }

    const itinerary = (dataset.atlas?.connections ?? []).find(
      (c) => c.id === "itinerary-fukuoka-east-hakata-bay-2026-12-05",
    );
    expect(itinerary).toBeDefined();
    expect(itinerary?.spotIds).toEqual([...FUKUOKA_EAST_HAKATA_BAY_SPOT_IDS]);
  });

  it("classifies Shinmei Daijingu Kyushu Branch as modern_religious (0 layers) cleanly separated from ancient strata", () => {
    const shinmei = spotById.get("spot-shinmei-daijingu-kyushu")!;
    expect(shinmei.siteCategory).toBe("modern_religious");
    const report = getSpotStratumDetailReport(shinmei, CHRONOLOGICAL_STRATA, { claimsById });
    expect(report.matchedCount).toBe(0);
    expect(resolveNonStratumReason(shinmei)).toBe("modern_conception_religious");
  });

  it("promotes all 9 bound LENS pack entities deterministically and keeps Hakata Reizen-tsu notsu-miyake-site unvisited", () => {
    const packById = new Map(registeredLensKnowledgePacks.map((entry) => [entry.pack.id, entry.pack]));

    const expectedVisitedBindings: ReadonlyArray<{
      packId: string;
      entityId: string;
      expectedSpotId: string;
    }> = [
      { packId: "jingu-kogo-legend-network", entityId: "hakozaki-gu", expectedSpotId: "spot-hakozaki-gu" },
      { packId: "jingu-kogo-legend-network", entityId: "najima-jinja", expectedSpotId: "spot-najima-jinja" },
      { packId: "ichinomiya-western-network", entityId: "place-hakozaki-gu", expectedSpotId: "spot-hakozaki-gu" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-naka-hachiman-kofun", expectedSpotId: "spot-naka-hachiman-kofun" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-hie-warehouse-site", expectedSpotId: "spot-hie-warehouse-site" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-kanenokuma-ruins", expectedSpotId: "spot-kanenokuma-ruins" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-morooka-b-site", expectedSpotId: "spot-morooka-b-site" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-najima-kofun", expectedSpotId: "spot-najima-kofun" },
      { packId: "fukuoka-naka-hie-network", entityId: "place-imazato-fudo-kofun", expectedSpotId: "spot-imazato-fudo-kofun" },
    ];

    for (const { packId, entityId, expectedSpotId } of expectedVisitedBindings) {
      const pack = packById.get(packId);
      const entity = pack?.entities.find((e) => e.id === entityId);
      expect(entity, `${packId}::${entityId} must exist`).toBeDefined();
      expect(entity?.primarySpotId).toBe(expectedSpotId);

      const visitState = resolveEntityVisitState(entity!, undefined, spots);
      expect(visitState.isVisited, `${packId}::${entityId} must be visited`).toBe(true);
      if (visitState.granularity === "site") {
        expect(visitState.primarySpotId).toBe(expectedSpotId);
      }
    }

    const liveFrontiers = knowledgeVisitFrontierSuggestionsForVisitedSpots(spots);
    for (const { entityId } of expectedVisitedBindings) {
      expect(liveFrontiers.some((f) => f.targetPlaceId === entityId)).toBe(false);
    }

    const marinePack = packById.get("marine-deities-network");
    const notsuNode = marinePack?.entities.find((e) => e.id === "notsu-miyake-site");
    expect(notsuNode).toBeDefined();
    expect(resolveEntityVisitState(notsuNode!, undefined, spots).isVisited).toBe(false);
  });

  it("links Hakozaki-gu/Ekoin-Torodo and Najima-jinja/Soei-ji as Lv.3 SanctuaryComplex pairs", () => {
    const hakozaki = resolveSanctuaryComplexForSpot("spot-hakozaki-gu");
    const ekoin = resolveSanctuaryComplexForSpot("spot-ekoin-torodo");
    expect(hakozaki?.complex.id).toBe("complex-hakozaki-gu");
    expect(ekoin?.complex.id).toBe("complex-hakozaki-gu");
    expect(hakozaki?.member.role).toBe("primary_precinct");
    expect(ekoin?.member.role).toBe("sub_precinct");

    const najima = resolveSanctuaryComplexForSpot("spot-najima-jinja");
    const soeiji = resolveSanctuaryComplexForSpot("spot-soei-ji-najima-benzaiten");
    const najimaCastle = resolveSanctuaryComplexForSpot("spot-najima-castle-ruins");
    const najimaKofun = resolveSanctuaryComplexForSpot("spot-najima-kofun");
    expect(najima?.complex.id).toBe("complex-najima-jinja");
    expect(soeiji?.complex.id).toBe("complex-najima-jinja");
    expect(najimaCastle?.complex.id).toBe("complex-najima-jinja");
    expect(najima?.member.role).toBe("primary_precinct");
    expect(soeiji?.member.role).toBe("sub_precinct");
    expect(najimaCastle?.member.role).toBe("historic_monument");
    expect(najimaKofun).toBeUndefined();
  });

  it("enforces STRATUM layer accuracy and isolates Category-C origins from false ancient strata leakage", () => {
    const hakozaki = spotById.get("spot-hakozaki-gu")!;
    const hakozakiProfile = resolveSpotStratigraphyProfile(hakozaki);
    expect(hakozakiProfile?.id).toBe("stratigraphy-hakozaki-gu");
    expect(isPrimarySiteForStratigraphy(hakozaki, hakozakiProfile!)).toBe(true);
    const hakozakiReport = getSpotStratumDetailReport(hakozaki, CHRONOLOGICAL_STRATA, { claimsById });
    const hakozakiCodes = matchedStratumCodes(hakozaki, claimsById);
    expect(hakozakiCodes.has("animism")).toBe(false);
    expect(hakozakiCodes.has("ancient-state")).toBe(false);
    expect(hakozakiCodes.has("ritsuryo")).toBe(true);
    expect(hakozakiCodes.has("syncretism")).toBe(true);
    expect(hakozakiCodes.has("modern-reconstruction")).toBe(true);
    const hakozakiL1 = hakozakiReport.details.find((d) => d.layer.code === "animism");
    expect(hakozakiL1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
    expect(hakozakiL1?.referenceBasis?.matchedToken).toBe("お潮井");

    const najima = spotById.get("spot-najima-jinja")!;
    const najimaProfile = resolveSpotStratigraphyProfile(najima);
    expect(najimaProfile?.id).toBe("stratigraphy-najima-jinja");
    expect(najimaProfile?.historicalNature).toBe("C_LATER_RECONSTITUTION");
    const najimaReport = getSpotStratumDetailReport(najima, CHRONOLOGICAL_STRATA, { claimsById });
    const najimaCodes = matchedStratumCodes(najima, claimsById);
    expect(najimaCodes.has("animism")).toBe(false);
    expect(najimaCodes.has("ancient-state")).toBe(false);
    expect(najimaCodes.has("ritsuryo")).toBe(false);
    expect(najimaCodes.has("syncretism")).toBe(true);
    expect(najimaCodes.has("modern-reconstruction")).toBe(true);
    const najimaL1 = najimaReport.details.find((d) => d.layer.code === "animism");
    expect(najimaL1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
    expect(najimaL1?.referenceBasis?.matchedToken).toBe("帆柱石");

    for (const templeId of ["spot-ekoin-torodo", "spot-soei-ji-najima-benzaiten"] as const) {
      const codes = matchedStratumCodes(spotById.get(templeId)!, claimsById);
      expect(codes.has("animism")).toBe(false);
      expect(codes.has("ancient-state")).toBe(false);
      expect(codes.has("ritsuryo")).toBe(false);
      expect(codes.has("syncretism")).toBe(true);
      expect(codes.has("modern-reconstruction")).toBe(true);
    }

    const homan = spotById.get("spot-kanenokuma-homan-gu")!;
    const homanCodes = matchedStratumCodes(homan, claimsById);
    expect([...homanCodes]).toEqual(["modern-reconstruction"]);
    const homanL1 = getSpotStratumDetailReport(homan, CHRONOLOGICAL_STRATA, { claimsById }).details.find(
      (d) => d.layer.code === "animism",
    );
    expect(homanL1?.groundingTier).toBe("C_FOLK_NATURE_TRADITION");
    expect(homanL1?.referenceBasis?.matchedToken).toBe("鏡石");

    const morookaSite = spotById.get("spot-morooka-b-site")!;
    expect(morookaSite.siteCategory).toBe("archaeological_site");
    const morookaSiteCodes = matchedStratumCodes(morookaSite, claimsById);
    expect(morookaSiteCodes.has("animism")).toBe(true);
    expect(morookaSiteCodes.has("ancient-state")).toBe(true);
    expect(morookaSiteCodes.has("ritsuryo")).toBe(false);
    expect(morookaSiteCodes.has("syncretism")).toBe(true);
    expect(morookaSiteCodes.has("modern-reconstruction")).toBe(false);

    const morookaShrine = spotById.get("spot-morooka-hachimangu")!;
    expect(morookaShrine.siteCategory).toBe("shrine");
    const morookaShrineCodes = matchedStratumCodes(morookaShrine, claimsById);
    expect([...morookaShrineCodes]).toEqual(["modern-reconstruction"]);

    const nakaCodes = matchedStratumCodes(spotById.get("spot-naka-hachiman-kofun")!, claimsById);
    expect(nakaCodes.has("animism")).toBe(true);
    expect(nakaCodes.has("ancient-state")).toBe(true);

    const kanenokumaRuins = spotById.get("spot-kanenokuma-ruins")!;
    const kanenokumaCodes = matchedStratumCodes(kanenokumaRuins, claimsById);
    expect(kanenokumaCodes.has("animism")).toBe(true);
    expect(kanenokumaCodes.has("ancient-state")).toBe(true);
    expect(
      getSpotStratumDetailReport(kanenokumaRuins, CHRONOLOGICAL_STRATA, { claimsById }).details.find(
        (d) => d.layer.code === "animism",
      )?.groundingTier,
    ).toBe("A_ARCHAEOLOGICAL");

    const imazatoCodes = matchedStratumCodes(spotById.get("spot-imazato-fudo-kofun")!, claimsById);
    expect(imazatoCodes.has("animism")).toBe(false);
    expect(imazatoCodes.has("ancient-state")).toBe(true);
    expect(imazatoCodes.has("syncretism")).toBe(true);
  });

  it("passes ADR-0029 and ADR-0030 governance audits with zero violations", () => {
    const stratumReport = auditStratumGovernance({ spots, claims });
    expect(stratumReport.calendarYearViolations).toEqual([]);
    expect(stratumReport.umbrellaClaimBleedViolations).toEqual([]);
    expect(stratumReport.kindMismatchViolations).toEqual([]);
    expect(stratumReport.unsafeRegexRuleViolations).toEqual([]);
    expect(stratumReport.archetypeSubstringViolations).toEqual([]);
    expect(stratumReport.multiPrecinctPrimaryViolations).toEqual([]);
    expect(stratumReport.categoryCClaimedOriginAncientViolations).toEqual([]);
    expect(stratumReport.l1FolkNatureInflationViolations).toEqual([]);

    const lensReport = auditLensTopicGovernance();
    expect(lensReport.missingExplicitSpatialScaleTopicIds).toEqual([]);
    expect(lensReport.unusedTopicFocusKeys).toEqual([]);
    expect(lensReport.registryDriftViolations).toEqual([]);
    expect(lensReport.highDensityViolations).toEqual([]);
    expect(lensReport.unregisteredPresetViolations).toEqual([]);
    expect(lensReport.invalidScopeClusterRefs).toEqual([]);
  });
});
