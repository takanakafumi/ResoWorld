import { describe, expect, it } from "vitest";

import { projectMapMarkers } from "./markers";
import type { MapConnectionProjection } from "./connections";
import type { ReviewAtlasSpot, ReviewExplorationSuggestion } from "../review/types";

describe("projectMapMarkers", () => {
  const dummySpot: ReviewAtlasSpot = {
    id: "spot-1",
    name: "太宰府天満宮",
    kind: "神社",
    region: "筑前",
    latitude: 33.52,
    longitude: 130.53,
    claimIds: [],
  };

  const dummySuggestion: ReviewExplorationSuggestion = {
    id: "sugg-1",
    targetName: "吉野ヶ里遺跡",
    actionType: "field_visit",
    latitude: 33.32,
    longitude: 130.38,
    title: "弥生時代の集落構造",
    reason: "古代国家形成の比較",
    question: "環濠集落の特徴は？",
    expectedObservation: "主祭殿と物見やぐら",
    missingInformation: "最新発掘成果",
    uncertainty: "邪馬台国論争",
    anchorSpotIds: ["spot-1"],
    claimIds: [],
    connectionIds: [],
    initialStatus: "suggested",
  };

  it("projects spots as visited markers", () => {
    const markers = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      selectedSpotId: "spot-1",
    });

    expect(markers).toHaveLength(1);
    expect(markers[0]).toMatchObject({
      id: "spot-1",
      kind: "visited",
      label: "太宰府天満宮",
      isActive: true,
      isVisible: true,
    });
  });

  it("handles suggestions visibility toggle", () => {
    const visibleMarkers = projectMapMarkers({
      spots: [],
      suggestions: [dummySuggestion],
      suggestionsVisible: true,
    });
    expect(visibleMarkers[0].isVisible).toBe(true);

    const hiddenMarkers = projectMapMarkers({
      spots: [],
      suggestions: [dummySuggestion],
      suggestionsVisible: false,
    });
    expect(hiddenMarkers[0].isVisible).toBe(false);
  });

  it("marks selected suggestion as active by id, targetPlaceId, or targetName", () => {
    const suggestionWithPlace = {
      ...dummySuggestion,
      id: "frontier:test-network:place-xyz",
      targetPlaceId: "place-xyz",
      targetName: "特定候補地",
    };

    // By ID
    const byId = projectMapMarkers({
      spots: [],
      suggestions: [suggestionWithPlace],
      selectedSuggestionId: "frontier:test-network:place-xyz",
    });
    expect(byId[0].isActive).toBe(true);

    // By targetPlaceId (e.g. from Lens node click)
    const byPlaceId = projectMapMarkers({
      spots: [],
      suggestions: [suggestionWithPlace],
      selectedSuggestionId: "place-xyz",
    });
    expect(byPlaceId[0].isActive).toBe(true);

    // By targetName
    const byName = projectMapMarkers({
      spots: [],
      suggestions: [suggestionWithPlace],
      selectedSuggestionId: "特定候補地",
    });
    expect(byName[0].isActive).toBe(true);
  });

  it("projects provenance origin badge and emphasis exclusively when matching artifact overlay is active", () => {
    const itoigawaSuggestion: ReviewExplorationSuggestion = {
      ...dummySuggestion,
      id: "frontier:prehistoric-resource-corridor:place-itoigawa-jade",
      targetPlaceId: "place-itoigawa-jade",
      targetName: "糸魚川ヒスイ原産地",
      latitude: 36.9856,
      longitude: 137.8592,
      topicId: "prehistoric-supply-chain-preset",
    };
    const wakasugiSuggestion: ReviewExplorationSuggestion = {
      ...dummySuggestion,
      id: "frontier:prehistoric-resource-corridor:place-wakasugiyama",
      targetPlaceId: "place-wakasugiyama",
      targetName: "若杉山辰砂採掘遺跡",
      latitude: 33.91,
      longitude: 134.52,
      topicId: "prehistoric-supply-chain-preset",
    };
    const niutsuhimeSuggestion: ReviewExplorationSuggestion = {
      ...dummySuggestion,
      id: "frontier:prehistoric-resource-corridor:site-niutsuhime",
      targetPlaceId: "site-niutsuhime",
      targetName: "丹生都比売神社",
      latitude: 34.26,
      longitude: 135.52,
      topicId: "prehistoric-supply-chain-preset",
    };

    const suggestions = [itoigawaSuggestion, wakasugiSuggestion, niutsuhimeSuggestion];

    // Case 1: Normal LENS browsing without artifact overlay (activeArtifactOverlay is undefined or "none")
    const normalMarkers = projectMapMarkers({
      spots: [],
      suggestions,
      activeArtifactOverlay: "none",
    });
    expect(normalMarkers).toHaveLength(3);
    for (const m of normalMarkers) {
      expect(m.isProvenanceOrigin).toBe(false);
      expect(m.provenanceBadgeText).toBeUndefined();
      expect(m.color).toBe("#d7a6ff"); // Standard candidate color (purple)
      expect(m.icon).toBe("⚑");
    }

    // Case 2: Cinnabar pigments overlay is active -> Wakasugiyama & Niutsuhime display origin badge
    const cinnabarMarkers = projectMapMarkers({
      spots: [],
      suggestions,
      activeArtifactOverlay: "cinnabar-red-pigments",
      selectedSuggestionId: "frontier:prehistoric-resource-corridor:place-wakasugiyama",
    });
    const wakasugi = cinnabarMarkers.find((m) => m.id === wakasugiSuggestion.id);
    const niutsuhime = cinnabarMarkers.find((m) => m.id === niutsuhimeSuggestion.id);
    const itoigawa = cinnabarMarkers.find((m) => m.id === itoigawaSuggestion.id);

    expect(wakasugi?.isProvenanceOrigin).toBe(true);
    expect(wakasugi?.provenanceBadgeText).toContain("辰砂");
    expect(wakasugi?.color).toBe("#fde047");
    expect(wakasugi?.isOriginEmphasized).toBe(true);

    expect(niutsuhime?.isProvenanceOrigin).toBe(true);
    expect(niutsuhime?.provenanceBadgeText).toContain("丹生水銀");
    expect(niutsuhime?.color).toBe("#fde047");

    // Itoigawa is jade, so in cinnabar overlay it stays as regular candidate
    expect(itoigawa?.isProvenanceOrigin).toBe(false);
    expect(itoigawa?.provenanceBadgeText).toBeUndefined();
    expect(itoigawa?.color).toBe("#d7a6ff");

    // Case 3: Jade & jasper overlay is active -> Itoigawa displays origin badge
    const jadeMarkers = projectMapMarkers({
      spots: [],
      suggestions,
      activeArtifactOverlay: "jade-and-jasper",
      selectedSuggestionId: "frontier:prehistoric-resource-corridor:place-itoigawa-jade",
    });
    const itoigawaInJade = jadeMarkers.find((m) => m.id === itoigawaSuggestion.id);
    const wakasugiInJade = jadeMarkers.find((m) => m.id === wakasugiSuggestion.id);

    expect(itoigawaInJade?.isProvenanceOrigin).toBe(true);
    expect(itoigawaInJade?.provenanceBadgeText).toContain("ヒスイ");
    expect(itoigawaInJade?.color).toBe("#fde047");
    expect(itoigawaInJade?.isOriginEmphasized).toBe(true);

    expect(wakasugiInJade?.isProvenanceOrigin).toBe(false);
    expect(wakasugiInJade?.provenanceBadgeText).toBeUndefined();
    expect(wakasugiInJade?.color).toBe("#d7a6ff");
  });

  it("unifies unvisited reference points from connections into candidate markers (kind: suggestion)", () => {
    const markers = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [
        {
          id: "conn-1",
          sourceId: "conn-1",
          title: "古代交通線",
          summary: "古代官道の接続",
          displayMode: "line",
          origin: "knowledge-pack",
          connectionKind: "knowledge",
          selected: false,
          emphasized: true,
          points: [
            { id: "spot-1", label: "太宰府天満宮", latitude: 33.52, longitude: 130.53, kind: "visited" },
            { id: "ref-1", label: "赤間関（関門海峡）", latitude: 33.95, longitude: 130.94, kind: "reference" },
          ],
          claimIds: [],
          assertionIds: [],
          sourceIds: [],
          confidences: [],
          relationFamilies: [],
          reviewStatus: "reviewed",
          lensRefs: [],
        },
      ],
    });

    const candidates = markers.filter((m) => m.kind === "suggestion");
    const references = markers.filter((m) => m.kind === "reference");

    expect(references).toHaveLength(0);
    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      label: "赤間関（関門海峡）",
      kind: "suggestion",
      icon: "⚑",
      color: "#d7a6ff",
      eyebrow: "次の候補",
      isVisible: true,
    });
    expect(candidates[0].referenceConnections).toHaveLength(1);
    expect(candidates[0].referenceConnections?.[0].id).toBe("conn-1");
  });

  it("attaches matching referenceConnections to existing suggestions", () => {
    const markers = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [dummySuggestion],
      mapConnections: [
        {
          id: "conn-yoshinogari",
          sourceId: "conn-yoshinogari",
          title: "弥生拠点接続",
          summary: "吉野ヶ里との接続",
          displayMode: "line",
          origin: "knowledge-pack",
          connectionKind: "knowledge",
          selected: false,
          emphasized: true,
          points: [
            { id: "spot-1", label: "太宰府天満宮", latitude: 33.52, longitude: 130.53, kind: "visited" },
            { id: "sugg-1", label: "吉野ヶ里遺跡", latitude: 33.32, longitude: 130.38, kind: "suggested" },
          ],
          claimIds: [],
          assertionIds: [],
          sourceIds: [],
          confidences: [],
          relationFamilies: [],
          reviewStatus: "reviewed",
          lensRefs: [],
        },
      ],
    });

    const yoshinoMarker = markers.find((m) => m.id === "sugg-1");
    expect(yoshinoMarker).toBeDefined();
    expect(yoshinoMarker?.referenceConnections).toHaveLength(1);
    expect(yoshinoMarker?.referenceConnections?.[0].id).toBe("conn-yoshinogari");
  });

  it("reflects accepted suggestion status as an exploration plan", () => {
    const markers = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [dummySuggestion],
      suggestionStatuses: {
        "sugg-1": "accepted",
      },
    });

    const candidate = markers.find((m) => m.id === "sugg-1");
    expect(candidate).toBeDefined();
    expect(candidate).toMatchObject({
      status: "accepted",
      eyebrow: "探索計画",
      color: "#ffd166",
      title: "吉野ヶ里遺跡 · 探索計画（関心あり）",
    });
  });

  it("projects candidate frontier spots with candidate styling (Issue #36)", () => {
    const candidateSpot: ReviewAtlasSpot = {
      id: "spot-candidate-ae-kanga",
      name: "阿恵官衙遺跡（国史跡）",
      region: "粕屋・須恵",
      kind: "古代官衙遺跡",
      latitude: 33.6152,
      longitude: 130.4708,
      claimIds: [],
      mapRole: "candidate-place",
      positionStatus: "candidate",
    };

    const markers = projectMapMarkers({
      spots: [dummySpot, candidateSpot],
      suggestions: [],
    });

    const candidateMarker = markers.find((m) => m.id === "spot-candidate-ae-kanga");
    expect(candidateMarker).toBeDefined();
    expect(candidateMarker?.isCandidate).toBe(true);
    expect(candidateMarker?.epistemicNature).toBe("candidate_frontier");
    expect(candidateMarker?.eyebrow).toBe("候補");
    expect(candidateMarker?.icon).toBe("⚑");
    expect(candidateMarker?.color).toBe("#ffb74d");
  });

  it("filters markers by active natureFilter correctly (Issue #36)", () => {
    const ancientSpot: ReviewAtlasSpot = {
      id: "spot-ancient",
      name: "宗像大社 辺津宮",
      kind: "神社・祭祀",
      region: "宗像",
      latitude: 33.83,
      longitude: 130.51,
      claimIds: [],
    };

    const modernReligiousSpot: ReviewAtlasSpot = {
      id: "spot-modern-rel",
      name: "宝満神宮寺・根本山 宝満堂",
      kind: "寺院・宗教施設・現代宗教景観（構想先行型）",
      region: "須恵",
      latitude: 33.59,
      longitude: 130.52,
      claimIds: [],
    };

    const museumSpot: ReviewAtlasSpot = {
      id: "spot-museum",
      name: "須恵町立歴史民俗資料館",
      kind: "博物館・民俗資料館・窯業生活文化",
      region: "須恵",
      latitude: 33.59,
      longitude: 130.50,
      claimIds: [],
    };

    const candidateSpot: ReviewAtlasSpot = {
      id: "spot-candidate-sueki",
      name: "須恵器窯跡群（須恵町窯跡群）",
      kind: "古代窯跡群・遺跡",
      region: "須恵",
      latitude: 33.59,
      longitude: 130.51,
      claimIds: [],
      mapRole: "candidate-place",
      positionStatus: "candidate",
    };

    const allSpots = [ancientSpot, modernReligiousSpot, museumSpot, candidateSpot];

    const weightBySpotId = new Map([
      [
        "spot-ancient",
        {
          spotId: "spot-ancient",
          tier: 3 as const,
          singleEraCount: 5,
          singleDevotionCount: 5,
          effectiveEraCount: 5,
          effectiveDevotionCount: 5,
          isComplexPrimary: false,
        },
      ],
      [
        "spot-modern-rel",
        {
          spotId: "spot-modern-rel",
          tier: 1 as const,
          singleEraCount: 0,
          singleDevotionCount: 1,
          effectiveEraCount: 0,
          effectiveDevotionCount: 1,
          complexId: "complex-test",
          complexName: "テスト聖域群",
          isComplexPrimary: false,
          complexMemberCount: 2,
        },
      ],
    ]);

    // 1. ancient_confirmed filter
    const ancientMarkers = projectMapMarkers({
      spots: allSpots,
      suggestions: [],
      spotWeightBySpotId: weightBySpotId,
      natureFilter: "ancient_confirmed",
    });
    expect(ancientMarkers.find((m) => m.id === "spot-ancient")?.isVisible).toBe(true);
    expect(ancientMarkers.find((m) => m.id === "spot-modern-rel")?.isVisible).toBe(false);
    expect(ancientMarkers.find((m) => m.id === "spot-museum")?.isVisible).toBe(false);
    expect(ancientMarkers.find((m) => m.id === "spot-candidate-sueki")?.isVisible).toBe(false);

    // 2. weighted_core filter
    const coreMarkers = projectMapMarkers({
      spots: allSpots,
      suggestions: [],
      spotWeightBySpotId: weightBySpotId,
      natureFilter: "weighted_core",
    });
    expect(coreMarkers.find((m) => m.id === "spot-ancient")?.isVisible).toBe(true);
    expect(coreMarkers.find((m) => m.id === "spot-modern-rel")?.isVisible).toBe(false);
    expect(coreMarkers.find((m) => m.id === "spot-museum")?.isVisible).toBe(false);

    // 3. complex_only filter
    const complexMarkers = projectMapMarkers({
      spots: allSpots,
      suggestions: [],
      spotWeightBySpotId: weightBySpotId,
      natureFilter: "complex_only",
    });
    expect(complexMarkers.find((m) => m.id === "spot-modern-rel")?.isVisible).toBe(true);
    expect(complexMarkers.find((m) => m.id === "spot-ancient")?.isVisible).toBe(false);
    expect(complexMarkers.find((m) => m.id === "spot-museum")?.isVisible).toBe(false);

    // 4. museums_only filter
    const museumMarkers = projectMapMarkers({
      spots: allSpots,
      suggestions: [],
      natureFilter: "museums_only",
    });
    expect(museumMarkers.find((m) => m.id === "spot-museum")?.isVisible).toBe(true);
    expect(museumMarkers.find((m) => m.id === "spot-ancient")?.isVisible).toBe(false);
    expect(museumMarkers.find((m) => m.id === "spot-modern-rel")?.isVisible).toBe(false);

    // 5. candidates_only filter
    const candidateMarkers = projectMapMarkers({
      spots: allSpots,
      suggestions: [],
      natureFilter: "candidates_only",
    });
    expect(candidateMarkers.find((m) => m.id === "spot-candidate-sueki")?.isVisible).toBe(true);
    expect(candidateMarkers.find((m) => m.id === "spot-ancient")?.isVisible).toBe(false);
    expect(candidateMarkers.find((m) => m.id === "spot-museum")?.isVisible).toBe(false);
  });

  it("assigns '広域' eyebrow and area styling to area representative spots without burning visit numbers (Issue #39)", () => {
    const areaSpot: ReviewAtlasSpot = {
      id: "spot-area-hagi",
      name: "萩",
      kind: "地域・行政区域",
      region: "山口県 · 萩市",
      latitude: 34.4081,
      longitude: 131.3991,
      claimIds: [],
      mapRole: "visited-place",
    };
    const regularSpot1: ReviewAtlasSpot = {
      id: "spot-1",
      name: "松下村塾",
      kind: "史跡",
      region: "山口県 · 萩市",
      latitude: 34.41,
      longitude: 131.41,
      claimIds: [],
      mapRole: "visited-place",
    };
    const regularSpot2: ReviewAtlasSpot = {
      id: "spot-2",
      name: "萩城跡",
      kind: "史跡",
      region: "山口県 · 萩市",
      latitude: 34.415,
      longitude: 131.38,
      claimIds: [],
      mapRole: "visited-place",
    };

    const markers = projectMapMarkers({
      spots: [areaSpot, regularSpot1, regularSpot2],
      suggestions: [],
    });

    const areaMarker = markers.find((m) => m.id === "spot-area-hagi");
    const m1 = markers.find((m) => m.id === "spot-1");
    const m2 = markers.find((m) => m.id === "spot-2");

    expect(areaMarker?.eyebrow).toBe("広域");
    expect(areaMarker?.icon).toBe("域");
    expect(areaMarker?.color).toBe("#9575cd");
    expect(areaMarker?.category).toBe("area");

    // Regular spots should have consecutive numbers (01, 02) without skipping for area spot
    expect(m1?.eyebrow).toBe("01");
    expect(m2?.eyebrow).toBe("02");
  });

  it("projects Munakata three palaces candidate spots (Okinoshima & Oshima) as candidate frontiers (Issue #40)", () => {
    const okinoshima: ReviewAtlasSpot = {
      id: "spot-candidate-munakata-okitsumiya",
      name: "宗像大社 沖津宮（沖ノ島）",
      region: "福岡県 · 宗像市",
      kind: "神社・古代島嶼祭祀遺跡",
      latitude: 34.2447,
      longitude: 130.1039,
      claimIds: ["MZ-002", "MZ-004"],
      mapRole: "candidate-place",
      positionStatus: "confirmed",
    };
    const nakatsumiya: ReviewAtlasSpot = {
      id: "spot-candidate-munakata-nakatsumiya",
      name: "宗像大社 中津宮（大島）",
      region: "福岡県 · 宗像市",
      kind: "神社・祭祀",
      latitude: 33.8967,
      longitude: 130.4285,
      claimIds: ["MZ-002"],
      mapRole: "candidate-place",
      positionStatus: "confirmed",
    };
    const hetsumiya: ReviewAtlasSpot = {
      id: "munakata-taisha",
      name: "宗像大社 辺津宮",
      region: "宗像",
      kind: "神社・祭祀",
      latitude: 33.831,
      longitude: 130.514,
      claimIds: ["MZ-002"],
      mapRole: "visited-place",
      positionStatus: "confirmed",
    };

    const markers = projectMapMarkers({
      spots: [hetsumiya, nakatsumiya, okinoshima],
      suggestions: [],
    });

    const mHetsu = markers.find((m) => m.id === "munakata-taisha");
    const mNakatsu = markers.find((m) => m.id === "spot-candidate-munakata-nakatsumiya");
    const mOkitsu = markers.find((m) => m.id === "spot-candidate-munakata-okitsumiya");

    // Hetsumiya is visited place with visit order
    expect(mHetsu?.isCandidate).toBe(false);
    expect(mHetsu?.eyebrow).toBe("01");
    expect(mHetsu?.icon).toBe("社");

    // Nakatsumiya and Okitsumiya are candidate frontiers
    expect(mNakatsu?.isCandidate).toBe(true);
    expect(mNakatsu?.eyebrow).toBe("候補");
    expect(mNakatsu?.icon).toBe("⚑");
    expect(mNakatsu?.epistemicNature).toBe("candidate_frontier");

    expect(mOkitsu?.isCandidate).toBe(true);
    expect(mOkitsu?.eyebrow).toBe("候補");
    expect(mOkitsu?.icon).toBe("⚑");
    expect(mOkitsu?.epistemicNature).toBe("candidate_frontier");
  });

  it("does not generate duplicate candidate reference marker for visited spot Mizuki", () => {
    const mizukiSpot: ReviewAtlasSpot = {
      id: "spot-mizuki-fortification",
      name: "水城（水城跡・東門官道・水城館）",
      region: "福岡県 · 太宰府市・大野城市",
      kind: "古代防衛施設・関門・古代官道",
      latitude: 33.5186,
      longitude: 130.5056,
      claimIds: [],
      mapRole: "visited-place",
      positionStatus: "confirmed",
    };

    const defenseConnection: MapConnectionProjection = {
      id: "knowledge-pack:ancient-defense-network:dazaifu-core:dazaifu-core-triad",
      sourceId: "dazaifu-core-triad",
      title: "大宰府防衛三拠点連携軸",
      summary: "大宰府防衛三拠点",
      displayMode: "line",
      origin: "knowledge-pack",
      connectionKind: "knowledge",
      selected: false,
      emphasized: false,
      points: [
        {
          id: "place-mizuki",
          label: "水城跡",
          aliases: ["水城跡", "水城（水城跡・東門官道・水城館）", "水城"],
          latitude: 33.5222,
          longitude: 130.4983,
          kind: "reference",
        },
        {
          id: "place-ono-jo",
          label: "大野城跡",
          latitude: 33.535,
          longitude: 130.51,
          kind: "reference",
        },
      ],
      claimIds: [],
      assertionIds: [],
      sourceIds: [],
      confidences: [],
      relationFamilies: [],
      reviewStatus: "reviewed",
      lensRefs: [],
    };

    const markers = projectMapMarkers({
      spots: [mizukiSpot],
      suggestions: [],
      mapConnections: [defenseConnection],
    });

    // Visited spot marker exists
    const visitedMarker = markers.find((m) => m.id === "spot-mizuki-fortification");
    expect(visitedMarker).toBeDefined();
    expect(visitedMarker?.kind).toBe("visited");
    expect(visitedMarker?.isCandidate).toBe(false);

    // No duplicate candidate marker for Mizuki
    const mizukiRefMarker = markers.find((m) => m.label === "水城跡" || m.label.includes("水城"));
    expect(mizukiRefMarker?.id).toBe("spot-mizuki-fortification");

    // Unvisited Onojo still gets its candidate reference marker
    const onojoRefMarker = markers.find((m) => m.label === "大野城跡");
    expect(onojoRefMarker).toBeDefined();
    expect(onojoRefMarker?.kind).toBe("suggestion");
    expect(onojoRefMarker?.isCandidate).toBe(true);
  });

  it("applies synchronized focus aura to spots and candidates in focus-only connections", () => {
    const focusConnection: MapConnectionProjection = {
      id: "comparative-axis",
      sourceId: "marine-deities-preset",
      title: "海洋神比較軸",
      summary: "海人族三系統の比較",
      displayMode: "focus-only",
      origin: "knowledge-pack",
      connectionKind: "knowledge",
      selected: false,
      emphasized: false,
      epistemicRole: "discrete_candidates",
      appearance: {
        color: "#5bb2d6",
        legendLabel: "海人族三系統",
      },
      points: [
        {
          id: "spot-1",
          label: "太宰府天満宮",
          latitude: 33.52,
          longitude: 130.53,
          kind: "visited",
        },
        {
          id: "place-shikaumi",
          label: "志賀海神社",
          latitude: 33.66,
          longitude: 130.31,
          kind: "reference",
        },
      ],
      claimIds: [],
      assertionIds: [],
      sourceIds: [],
      confidences: [],
      relationFamilies: [],
      reviewStatus: "reviewed",
      lensRefs: [],
    };

    // When connection is not active
    const markersInactive = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [focusConnection],
      activeMapConnectionId: undefined,
    });

    const visitedMarkerInactive = markersInactive.find((m) => m.id === "spot-1");
    expect(visitedMarkerInactive).toBeDefined();
    expect(visitedMarkerInactive?.isFocusAura).toBe(true);
    expect(visitedMarkerInactive?.focusAuraColor).toBe("#5bb2d6");
    expect(visitedMarkerInactive?.isFocusAuraActive).toBe(false);

    const refCandidateInactive = markersInactive.find((m) => m.label === "志賀海神社");
    expect(refCandidateInactive).toBeDefined();
    expect(refCandidateInactive?.isFocusAura).toBe(true);
    expect(refCandidateInactive?.focusAuraColor).toBe("#5bb2d6");
    expect(refCandidateInactive?.isFocusAuraActive).toBe(false);

    // When connection is active
    const markersActive = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [focusConnection],
      activeMapConnectionId: "comparative-axis",
    });

    const visitedMarkerActive = markersActive.find((m) => m.id === "spot-1");
    expect(visitedMarkerActive?.isFocusAuraActive).toBe(true);

    const refCandidateActive = markersActive.find((m) => m.label === "志賀海神社");
    expect(refCandidateActive?.isFocusAuraActive).toBe(true);
  });

  it("activates focus aura on spots only when hull connection is selected or active", () => {
    const hullConnection: MapConnectionProjection = {
      id: "archaeology-cluster",
      sourceId: "wajinden-routes",
      title: "伊都国の考古学",
      summary: "伊都国遺跡群",
      displayMode: "hull",
      origin: "knowledge-pack",
      connectionKind: "knowledge",
      selected: false,
      emphasized: false,
      epistemicRole: "evidence_cluster",
      appearance: {
        color: "#c89b5f",
        legendLabel: "伊都国の考古学",
      },
      points: [
        {
          id: "spot-1",
          label: "太宰府天満宮",
          latitude: 33.52,
          longitude: 130.53,
          kind: "visited",
        },
      ],
      claimIds: [],
      assertionIds: [],
      sourceIds: [],
      confidences: [],
      relationFamilies: [],
      reviewStatus: "reviewed",
      lensRefs: [],
    };

    // When hull is inactive, spots don't have focus aura (the hull polygon visually groups them)
    const markersInactive = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [hullConnection],
      activeMapConnectionId: undefined,
    });
    const spotInactive = markersInactive.find((m) => m.id === "spot-1");
    expect(spotInactive?.isFocusAura).toBe(false);

    // When hull is active, spots light up with synchronized focus aura
    const markersActive = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [hullConnection],
      activeMapConnectionId: "archaeology-cluster",
    });
    const spotActive = markersActive.find((m) => m.id === "spot-1");
    expect(spotActive?.isFocusAura).toBe(true);
    expect(spotActive?.isFocusAuraActive).toBe(true);
    expect(spotActive?.focusAuraColor).toBe("#c89b5f");
  });

  it("keeps spatialGranularity='area' connection points as non-candidate reference pills instead of unvisited suggestion pins", () => {
    const areaRouteConnection: MapConnectionProjection = {
      id: "wajinden-asakura-hypothesis",
      sourceId: "wajinden-asakura-hypothesis",
      title: "不弥国→朝倉→大和東遷説",
      summary: "広域比定ルート",
      displayMode: "line",
      origin: "knowledge-pack",
      connectionKind: "knowledge",
      selected: false,
      emphasized: true,
      points: [
        {
          id: "asakura-region",
          label: "朝倉地域",
          latitude: 33.423,
          longitude: 130.657,
          kind: "reference",
          spatialGranularity: "area",
          areaVisitedSpotCount: 5,
        },
        {
          id: "nara-basin",
          label: "奈良盆地周辺",
          latitude: 34.55,
          longitude: 135.84,
          kind: "reference",
          spatialGranularity: "area",
          areaVisitedSpotCount: 0,
        },
      ],
      claimIds: [],
      assertionIds: [],
      sourceIds: [],
      confidences: [],
      relationFamilies: [],
      reviewStatus: "reviewed",
      lensRefs: [],
    };

    const markersAll = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [areaRouteConnection],
      natureFilter: "all",
    });

    const asakura = markersAll.find((m) => m.label === "朝倉地域");
    const nara = markersAll.find((m) => m.label === "奈良盆地周辺");

    expect(asakura).toMatchObject({
      kind: "reference",
      isCandidate: false,
      eyebrow: "5地点",
      icon: "◎",
      color: "#6ee7b7",
      title: "朝倉地域 · 地域踏査済（5地点訪問）",
      targetId: "asakura-region",
      isVisible: true,
    });
    expect(asakura?.epistemicNature).toBeUndefined();

    expect(nara).toMatchObject({
      kind: "reference",
      isCandidate: false,
      eyebrow: undefined,
      icon: "◇",
      color: "#7dd3fc",
      title: "奈良盆地周辺 · 広域比定エリア（未踏査）",
      targetId: "nara-basin",
      isVisible: true,
    });
    expect(nara?.epistemicNature).toBeUndefined();

    // Neither explored nor unexplored area pills appear under "candidates_only"
    const markersCandidatesOnly = projectMapMarkers({
      spots: [dummySpot],
      suggestions: [],
      mapConnections: [areaRouteConnection],
      natureFilter: "candidates_only",
    });
    expect(markersCandidatesOnly.find((m) => m.label === "朝倉地域")?.isVisible).toBe(false);
    expect(markersCandidatesOnly.find((m) => m.label === "奈良盆地周辺")?.isVisible).toBe(false);
  });
});
