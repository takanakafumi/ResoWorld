import { describe, expect, it } from "vitest";
import type { ReviewAtlas, ReviewDataset } from "@/domain/review/types";
import {
  ingestTravelogue,
  TravelogueIngestManifestSchema,
  type TravelogueIngestManifest,
} from "./ingest-travelogue";

function makeBaseDataset(): ReviewDataset & {
  documents: Array<Record<string, unknown>>;
  atlas: ReviewAtlas;
} {
  return {
    datasetId: "test-dataset",
    privacy: "local-only",
    documents: [],
    claims: [],
    atlas: {
      title: "Test Atlas",
      spots: [],
      connections: [],
      journeys: [],
      suggestions: [
        {
          id: "next-old-yoshinogari",
          title: "吉野ヶ里を比較訪問",
          targetName: "吉野ヶ里遺跡",
          targetPlaceId: "place-yoshinogari",
          targetKind: "knowledge_unvisited",
          actionType: "field_visit",
          latitude: 33.327,
          longitude: 130.384,
          question: "問い",
          missingInformation: "不足",
          reason: "理由",
          expectedObservation: "観察",
          uncertainty: "不確実性",
          claimIds: [],
          anchorSpotIds: [],
          connectionIds: [],
          lensId: "politics",
          topicId: "yayoi-archaeology-preset",
          initialStatus: "suggested",
        },
      ],
    },
  };
}

const SAMPLE_TRAVELOGUE = [
  "# 2026年12月01日 テスト探索記",
  "吉野ヶ里遺跡の北墳丘墓と外壕を見学した。",
  "与止日女神社で嘉瀬川沿いの大楠と肥前鳥居を確認した。",
].join("\n");

const BASE_MANIFEST: TravelogueIngestManifest = {
  schemaVersion: "0.1.0",
  document: {
    title: "2026年12月01日 テスト探索記",
    logicalPath: "旅行記/テスト探索記_2026-12-01.md",
    observedAt: "2026-12-01",
  },
  journey: {
    id: "journey-test-2026-12-01",
    label: "テスト探索（吉野ヶ里・與止日女）",
  },
  spots: [
    {
      id: "spot-yoshinogari-site",
      name: "吉野ヶ里遺跡",
      region: "佐賀県 · 吉野ヶ里町",
      kind: "弥生環濠集落遺跡",
      latitude: 33.3270916,
      longitude: 130.3842637,
      coordinateSource: {
        provider: "gsi-geocoder",
        reference: "佐賀県神埼郡吉野ヶ里町田手1843 吉野ヶ里歴史公園",
        verifiedAt: "2026-12-01",
      },
    },
    {
      id: "spot-yodohime-jinja",
      name: "與止日女神社",
      region: "佐賀県 · 佐賀市大和町",
      kind: "神社",
      latitude: 33.32627,
      longitude: 130.268321,
      coordinateSource: {
        provider: "gsi-geocoder",
        reference: "佐賀県佐賀市大和町大字川上1 與止日女神社",
        verifiedAt: "2026-12-01",
      },
    },
  ],
  claims: [
    {
      id: "claim-test-001",
      spotId: "spot-yoshinogari-site",
      statement: "吉野ヶ里遺跡で北墳丘墓と外壕を現地確認した。",
      predicate: "observed_archaeological_feature",
      objectName: "北墳丘墓・外壕",
      objectType: "Place",
      claimKind: "observation",
      sourceNature: "Archaeology",
      modality: "asserted",
      certaintyTier: "A",
      historicalTime: { kind: "named", label: "弥生時代中期〜後期", precision: "broad-range" },
      startLine: 2,
      endLine: 2,
    },
    {
      id: "claim-test-002",
      spotId: "spot-yodohime-jinja",
      statement: "與止日女神社で1608年銘の肥前鳥居と大楠を確認した。",
      predicate: "observed_shrine_architecture",
      objectName: "肥前鳥居・大楠",
      objectType: "Artifact",
      claimKind: "observation",
      sourceNature: "HistoricalSource",
      modality: "asserted",
      certaintyTier: "A",
      historicalTime: { kind: "calendar", startYear: 1608, endYear: 1608, approximate: false, label: "江戸時代初期" },
      startLine: 3,
      endLine: 3,
    },
  ],
  itineraryConnection: {
    id: "itinerary-test-2026-12-01",
    eyebrow: "2026-12-01 テスト行程",
    title: "吉野ヶ里遺跡から與止日女神社へ",
    summary: "佐賀平野と川上峡を巡ったテスト行程。",
    concepts: ["吉野ヶ里遺跡", "與止日女神社"],
    facets: [{ id: "itinerary", label: "現地訪問行程", weight: 4 }],
  },
  retireSuggestionIds: ["next-old-yoshinogari"],
  addSuggestions: [
    {
      id: "next-test-kyoseki",
      title: "巨石パークを訪問する",
      targetName: "肥前大和巨石パーク",
      latitude: 33.337914,
      longitude: 130.262871,
      question: "川上信仰と巨石群の地形的関係は？",
      missingInformation: "未訪問",
      reason: "雨天見送り",
      expectedObservation: "巨石配置",
      uncertainty: "自然形成との区別",
      claimIds: ["claim-test-002"],
      anchorSpotIds: ["spot-yodohime-jinja"],
      connectionIds: [],
      lensId: "religion",
      topicId: "archaic-local-shrines",
    },
  ],
};

describe("ingestTravelogue canonical pipeline", () => {
  it("materializes spots, mandatory observed_place claims, itinerary, Frontier updates, promotion report, and is idempotent", () => {
    const first = ingestTravelogue({
      dataset: makeBaseDataset(),
      rawText: SAMPLE_TRAVELOGUE,
      manifest: BASE_MANIFEST,
      runGovernanceAudit: true,
    });

    expect(first.governance.totalViolations).toBe(0);
    expect(first.governance.devotion.conceptionLeakViolations).toEqual([]);
    expect(first.governance.devotion.ineligibleSpotViolations).toEqual([]);
    expect(first.governance.devotion.routineSonshaP4Violations).toEqual([]);
    expect(first.governance.devotion.unsafeRegexViolations).toEqual([]);
    expect(first.governance.devotion.borrowedMotifLeakViolations).toEqual([]);
    expect(first.completenessReport.spotDiagnostics).toHaveLength(2);
    expect(first.summary.ingestedClaimCount).toBe(2);
    expect(first.summary.totalSpots).toBe(2);
    expect(first.summary.totalJourneys).toBe(1);
    expect(first.summary.unverifiedCoordinateSpotIds).toEqual([]);

    // Every claim carries deterministic observed_place + exact quote & SHA-256
    for (const claim of first.dataset.claims) {
      expect(claim.places.some((p) => p.role === "observed_place")).toBe(true);
      expect(claim.evidence[0]?.passage.quote).toBeTruthy();
      expect(claim.evidence[0]?.passage.passageSha256).toMatch(/^[a-f0-9]{64}$/);
    }

    // Spots are confirmed visited-place with verified coordinateSource and clean physical kinds
    for (const spot of first.dataset.atlas.spots) {
      expect(spot.mapRole).toBe("visited-place");
      expect(spot.positionStatus).toBe("confirmed");
      expect(spot.coordinateSource?.provider).toBe("gsi-geocoder");
    }

    // Itinerary connection complies with ADR-0028
    const itin = first.dataset.atlas.connections.find((c) => c.id === "itinerary-test-2026-12-01");
    expect(itin).toMatchObject({
      connectionKind: "itinerary",
      lensId: "itinerary",
      topicId: null,
      displayMode: "line",
    });

    // Frontier retirement & addition
    expect(first.dataset.atlas.suggestions?.some((s) => s.id === "next-old-yoshinogari")).toBe(false);
    expect(first.dataset.atlas.suggestions?.some((s) => s.id === "next-test-kyoseki")).toBe(true);

    // Promotion report discovers matching LENS pack entities
    expect(first.promotionReport.matchedPackNodes.some((n) => n.entityId === "place-yoshinogari")).toBe(true);
    expect(first.promotionReport.matchedPackNodes.some((n) => n.entityId === "place-yodohime-jinja")).toBe(true);

    // Idempotent re-run produces identical counts
    const second = ingestTravelogue({
      dataset: first.dataset,
      rawText: SAMPLE_TRAVELOGUE,
      manifest: BASE_MANIFEST,
      runGovernanceAudit: true,
    });
    expect(second.summary.totalSpots).toBe(first.summary.totalSpots);
    expect(second.summary.totalClaims).toBe(first.summary.totalClaims);
    expect(second.summary.totalJourneys).toBe(first.summary.totalJourneys);
    expect(second.summary.totalSuggestions).toBe(first.summary.totalSuggestions);
  });

  it("keeps positionStatus as candidate when coordinateSource is missing or unverified, and promotes to confirmed once verified provenance is supplied", () => {
    const manifestMissingSource: TravelogueIngestManifest = {
      ...BASE_MANIFEST,
      spots: BASE_MANIFEST.spots.map((spot) => ({
        id: spot.id,
        name: spot.name,
        region: spot.region,
        kind: spot.kind,
        latitude: spot.latitude,
        longitude: spot.longitude,
      })),
    };
    const withoutSource = ingestTravelogue({
      dataset: makeBaseDataset(),
      rawText: SAMPLE_TRAVELOGUE,
      manifest: manifestMissingSource,
      runGovernanceAudit: false,
    });
    expect(withoutSource.summary.unverifiedCoordinateSpotIds).toEqual([
      "spot-yoshinogari-site",
      "spot-yodohime-jinja",
    ]);
    for (const spot of withoutSource.dataset.atlas.spots) {
      expect(spot.mapRole).toBe("visited-place");
      expect(spot.positionStatus).toBe("candidate");
      expect(spot.coordinateSource).toBeUndefined();
    }

    const manifestExplicitUnverified: TravelogueIngestManifest = {
      ...BASE_MANIFEST,
      spots: BASE_MANIFEST.spots.map((spot) => ({
        ...spot,
        coordinateSource: {
          provider: "unverified" as const,
          reference: "LLM推定座標（要現地確認）",
        },
      })),
    };
    const withUnverified = ingestTravelogue({
      dataset: makeBaseDataset(),
      rawText: SAMPLE_TRAVELOGUE,
      manifest: manifestExplicitUnverified,
      runGovernanceAudit: false,
    });
    expect(withUnverified.summary.unverifiedCoordinateSpotIds).toEqual([
      "spot-yoshinogari-site",
      "spot-yodohime-jinja",
    ]);
    for (const spot of withUnverified.dataset.atlas.spots) {
      expect(spot.positionStatus).toBe("candidate");
      expect(spot.coordinateSource?.provider).toBe("unverified");
    }

    const promoted = ingestTravelogue({
      dataset: withUnverified.dataset,
      rawText: SAMPLE_TRAVELOGUE,
      manifest: BASE_MANIFEST,
      runGovernanceAudit: false,
    });
    expect(promoted.summary.unverifiedCoordinateSpotIds).toEqual([]);
    for (const spot of promoted.dataset.atlas.spots) {
      expect(spot.positionStatus).toBe("confirmed");
      expect(spot.coordinateSource?.provider).toBe("gsi-geocoder");
    }
  });

  it("enforces structural guards against absolute local paths, status-polluted kind, and invalid suggestion topic scoping", () => {
    expect(() =>
      TravelogueIngestManifestSchema.parse({
        ...BASE_MANIFEST,
        document: { ...BASE_MANIFEST.document, logicalPath: "/home/antigravity/secret.txt" },
      }),
    ).toThrow(/logicalPath/);

    expect(() =>
      TravelogueIngestManifestSchema.parse({
        ...BASE_MANIFEST,
        spots: [{ ...BASE_MANIFEST.spots[0], kind: "訪問地点候補" }],
      }),
    ).toThrow(/spot\.kind/);

    expect(() =>
      ingestTravelogue({
        dataset: makeBaseDataset(),
        rawText: SAMPLE_TRAVELOGUE,
        manifest: {
          ...BASE_MANIFEST,
          addSuggestions: [
            {
              ...BASE_MANIFEST.addSuggestions[0],
              lensId: "route", // mismatches archaic-local-shrines perspectiveId ("religion")
            },
          ],
        },
        runGovernanceAudit: false,
      }),
    ).toThrow(/does not match/);
  });

  it("surfaces Dual-Axis completeness advisories for zero-devotion sacred sites, zero-era sites, suppressed classical mentions, and unclustered nearby spots", () => {
    const rawText = [
      "# テスト診断旅行記",
      "テスト神社Aを参拝し、肥前国風土記に関わる現地案内板を読んだが建築年次情報のみ現代だった。",
      "徒歩5分圏内のテスト末社Bを確認したが祭祀記録は未確認だった。",
    ].join("\n");

    const diagnosticManifest: TravelogueIngestManifest = {
      schemaVersion: "0.1.0",
      document: {
        title: "診断テスト記録",
        logicalPath: "旅行記/診断テスト_2026-12-13.md",
        observedAt: "2026-12-13",
      },
      journey: {
        id: "journey-diagnostic-test",
        label: "診断テスト行程",
      },
      spots: [
        {
          id: "spot-test-sacred-a",
          name: "テスト山麓社A",
          region: "佐賀県 · テスト市",
          kind: "神社",
          siteCategory: "shrine",
          latitude: 33.5,
          longitude: 130.5,
          coordinateSource: {
            provider: "gsi-geocoder",
            reference: "テスト座標A",
            verifiedAt: "2026-12-13",
          },
        },
        {
          id: "spot-test-sacred-b",
          name: "テスト山頂社B",
          region: "佐賀県 · テスト市",
          kind: "神社",
          siteCategory: "shrine",
          latitude: 33.504,
          longitude: 130.5,
          coordinateSource: {
            provider: "gsi-geocoder",
            reference: "テスト座標B",
            verifiedAt: "2026-12-13",
          },
        },
      ],
      claims: [
        {
          id: "claim-diag-a",
          spotId: "spot-test-sacred-a",
          statement: "肥前国風土記の伝承について現代設置の案内板を確認した。",
          predicate: "observed_modern_signage",
          objectName: "現代案内板",
          objectType: "Concept",
          claimKind: "observation",
          sourceNature: "Observation",
          modality: "qualified",
          certaintyTier: "A",
          historicalTime: {
            kind: "calendar",
            startYear: 2000,
            endYear: 2026,
            approximate: false,
            label: "現代",
          },
          startLine: 2,
          endLine: 2,
        },
        {
          id: "claim-diag-b",
          spotId: "spot-test-sacred-b",
          statement: "山頂域の無銘小祠を実認した。",
          predicate: "observed_undocumented_shrine",
          objectName: "無銘小祠",
          objectType: "Place",
          claimKind: "observation",
          sourceNature: "Observation",
          modality: "asserted",
          certaintyTier: "A",
          historicalTime: {
            kind: "unknown",
            label: "年代未詳",
          },
          startLine: 3,
          endLine: 3,
        },
      ],
      retireSuggestionIds: [],
      addSuggestions: [],
    };

    const diagResult = ingestTravelogue({
      dataset: makeBaseDataset(),
      rawText,
      manifest: diagnosticManifest,
      runGovernanceAudit: true,
    });

    expect(diagResult.governance.totalViolations).toBe(0);
    expect(diagResult.completenessReport.zeroDevotionSacredSpotIds).toContain("spot-test-sacred-b");
    expect(diagResult.completenessReport.zeroEraNonModernSpotIds).toEqual([
      "spot-test-sacred-a",
      "spot-test-sacred-b",
    ]);
    expect(diagResult.completenessReport.ancientTextSuppressedSpotIds).toEqual([
      "spot-test-sacred-a",
    ]);
    expect(diagResult.completenessReport.unclusteredSpatialGroups).toHaveLength(1);
    expect(diagResult.completenessReport.unclusteredSpatialGroups[0]?.spotIds).toEqual([
      "spot-test-sacred-a",
      "spot-test-sacred-b",
    ]);
    expect(diagResult.completenessReport.unclusteredSpatialGroups[0]?.maxPairwiseDistanceMeters).toBeLessThanOrEqual(
      1600,
    );
  });
});
