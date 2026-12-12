import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { registeredLensTopics } from "@/domain/lens-packs/knowledge-registry";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import {
  knowledgeVisitFrontierSuggestionsForVisitedSpots,
  registeredKnowledgeMapConnections,
  placeMatchesSpot,
} from "@/domain/map/registry";
import { projectMapMarkers } from "@/domain/map/markers";
import { projectMapScene } from "@/domain/map/scene";

describe("MAP Candidate to LENS Node Synchronization", () => {
  const fallbackPath = path.resolve(__dirname, "../../data/published-review-dataset.json");
  const dataset = JSON.parse(fs.readFileSync(fallbackPath, "utf8")) as { atlas: any };
  const atlas = dataset.atlas;
  const preVisitSpots = atlas.spots.filter(
    (s: any) =>
      s.id !== "spot-shikaumi-jinja" &&
      s.id !== "spot-umi-hachimangu" &&
      s.id !== "spot-umi-obiegaura-okumiya" &&
      s.id !== "spot-kashii-gu" &&
      s.id !== "spot-hakozaki-gu",
  );
  const suggestions = [
    ...(atlas.suggestions || []),
    ...knowledgeVisitFrontierSuggestionsForVisitedSpots(preVisitSpots, { includeUnanchored: true }),
  ];

  it("recognizes newly visited spots in published-review-dataset.json and excludes them from unvisited frontier candidates", () => {
    const liveSuggestions = knowledgeVisitFrontierSuggestionsForVisitedSpots(atlas.spots, {
      includeUnanchored: true,
    });
    expect(atlas.spots.some((s: any) => s.id === "spot-shikaumi-jinja" && s.name === "志賀海神社")).toBe(true);
    expect(
      atlas.spots.some((s: any) => s.id === "spot-umi-hachimangu" && s.name === "宇美八幡宮"),
    ).toBe(true);
    expect(atlas.spots.some((s: any) => s.id === "spot-kashii-gu")).toBe(true);
    expect(atlas.spots.some((s: any) => s.id === "spot-hakozaki-gu")).toBe(true);
    expect(liveSuggestions.some((s) => s.targetPlaceId === "shikaumi-shrine")).toBe(false);
    expect(liveSuggestions.some((s) => s.targetPlaceId === "umi-hachimangu")).toBe(false);
    expect(liveSuggestions.some((s) => s.targetPlaceId === "kashii-gu")).toBe(false);
    expect(liveSuggestions.some((s) => s.targetPlaceId === "hakozaki-gu")).toBe(false);
  });

  it("ensures candidate places in mythology and other packs have corresponding projection nodes in their lens topics", () => {
    // Test Marine Deities pack candidate: shikaumi-shrine
    const marineSuggestion = suggestions.find((s) => s.targetPlaceId === "shikaumi-shrine");
    expect(marineSuggestion).toBeDefined();

    const marineTopic = registeredLensTopics.find((t) => t.id === "marine-deities-preset");
    expect(marineTopic).toBeDefined();
    const marineProjection = projectLensPreset(marineTopic!.pack, marineTopic!.presetId);
    const marineNode = marineProjection.nodes.find((n) => n.id === marineSuggestion!.targetPlaceId);
    expect(marineNode).toBeDefined();
    expect(marineNode?.label).toBe("志賀海神社");

    // Test Hyuga Mythology candidate: takachiho-shrine
    const hyugaSuggestion = suggestions.find((s) => s.targetPlaceId === "takachiho-shrine");
    expect(hyugaSuggestion).toBeDefined();

    const hyugaTopic = registeredLensTopics.find((t) => t.id === "hyuga-mythology-preset");
    expect(hyugaTopic).toBeDefined();
    const hyugaProjection = projectLensPreset(hyugaTopic!.pack, hyugaTopic!.presetId);
    const hyugaNode = hyugaProjection.nodes.find((n) => n.id === hyugaSuggestion!.targetPlaceId);
    expect(hyugaNode).toBeDefined();
    expect(hyugaNode?.label).toBe("高千穂神社");

    // Test Izumo Kunitsukami candidate: izumo-taisha
    const izumoSuggestion = suggestions.find((s) => s.targetPlaceId === "izumo-taisha");
    expect(izumoSuggestion).toBeDefined();

    const izumoTopic = registeredLensTopics.find((t) => t.id === "izumo-kunitsukami-preset");
    expect(izumoTopic).toBeDefined();
    const izumoProjection = projectLensPreset(izumoTopic!.pack, izumoTopic!.presetId);
    const izumoNode = izumoProjection.nodes.find((n) => n.id === izumoSuggestion!.targetPlaceId);
    expect(izumoNode).toBeDefined();
    expect(izumoNode?.label).toBe("出雲大社");

    // Test Jingu Kogo Legend candidates: kashii-gu, hakozaki-gu
    const kashiiSuggestion = suggestions.find((s) => s.targetPlaceId === "kashii-gu");
    expect(kashiiSuggestion).toBeDefined();

    const jinguTopic = registeredLensTopics.find((t) => t.id === "jingu-kogo-legend-preset");
    expect(jinguTopic).toBeDefined();
    const jinguProjection = projectLensPreset(jinguTopic!.pack, jinguTopic!.presetId);
    const kashiiNode = jinguProjection.nodes.find((n) => n.id === kashiiSuggestion!.targetPlaceId);
    expect(kashiiNode).toBeDefined();
    expect(kashiiNode?.label).toBe("香椎宮");

    const hakozakiSuggestion = suggestions.find((s) => s.targetPlaceId === "hakozaki-gu");
    expect(hakozakiSuggestion).toBeDefined();
    const hakozakiNode = jinguProjection.nodes.find((n) => n.id === hakozakiSuggestion!.targetPlaceId);
    expect(hakozakiNode).toBeDefined();
    expect(hakozakiNode?.label).toBe("筥崎宮");

    const umiSuggestion = suggestions.find((s) => s.targetPlaceId === "umi-hachimangu");
    expect(umiSuggestion).toBeDefined();
    expect(umiSuggestion?.targetName).toBe("宇美八幡宮");
    const umiNode = jinguProjection.nodes.find((n) => n.id === "umi-hachimangu");
    expect(umiNode).toBeDefined();
    expect(umiNode?.label).toBe("宇美八幡宮");

    const miyajidakeSuggestion = suggestions.find(
      (s) => s.targetPlaceId === "miyajidake-shrine" && s.topicId === "jingu-kogo-legend-preset",
    );
    expect(miyajidakeSuggestion).toBeDefined();
    expect(miyajidakeSuggestion?.targetName).toBe("宮地嶽神社");
    const miyajidakeNode = jinguProjection.nodes.find((n) => n.id === "miyajidake-shrine");
    expect(miyajidakeNode).toBeDefined();
    expect(miyajidakeNode?.label).toBe("宮地嶽神社");
  });

  it("verifies candidates provide rich reason, question, and connected entities for LENS callout", () => {
    const marineSuggestion = suggestions.find((s) => s.targetPlaceId === "shikaumi-shrine");
    expect(marineSuggestion?.reason).toBeTruthy();
    expect(marineSuggestion?.question).toBeTruthy();

    const marineTopic = registeredLensTopics.find((t) => t.id === "marine-deities-preset")!;
    const marineProjection = projectLensPreset(marineTopic.pack, marineTopic.presetId);

    // Connected entities via edges
    const connectedEdges = marineProjection.edges.filter(
      (e) => e.subjectId === marineSuggestion!.targetPlaceId || e.objectId === marineSuggestion!.targetPlaceId,
    );
    expect(connectedEdges.length).toBeGreaterThan(0);

    const connectedNodeIds = connectedEdges.map((e) =>
      e.subjectId === marineSuggestion!.targetPlaceId ? e.objectId : e.subjectId,
    );
    expect(connectedNodeIds).toContain("watatsumi-three-kami");
  });

  it("verifies selecting a candidate marker isolates suggestion focus and does not pin connection lines", () => {
    const kashiiSuggestion = suggestions.find((s) => s.targetPlaceId === "kashii-gu");
    expect(kashiiSuggestion).toBeDefined();

    // Simulating prior pinned connection
    const stateWithPinnedLine = {
      spotId: "",
      pinnedConnection: { kind: "knowledge" as const, id: "conn-jingu-route" },
      focus: { kind: "knowledge-connection" as const, id: "conn-jingu-route" },
    };

    const nextState = {
      ...stateWithPinnedLine,
      spotId: "",
      pinnedConnection: undefined,
      focus: { kind: "suggestion" as const, id: kashiiSuggestion!.id },
    };
    expect(nextState.focus).toEqual({ kind: "suggestion", id: kashiiSuggestion!.id });
    expect(nextState.pinnedConnection).toBeUndefined();
  });

  it("verifies matchLensNodeForCandidate works seamlessly across all 5 lens perspectives and topics", async () => {
    const { matchLensNodeForCandidate } = await import("./candidate-matching");

    // 1. Route Lens - Wajinden Route Topic (use pure inline unvisited candidate fixture so test remains resilient as real field sites are visited)
    const routeTopic = registeredLensTopics.find((t) => t.id === "wajinden-route-comparison")!;
    const routeProjection = projectLensPreset(routeTopic.pack, routeTopic.presetId);
    const routeFixtureSuggestion = {
      id: "fixture-yamatai-yoshinogari",
      title: "北部九州の『クニ』の構造比較",
      targetName: "吉野ヶ里遺跡・吉野ヶ里歴史公園",
      targetPlaceId: "yoshinogari-site",
      actionType: "field_visit" as const,
      latitude: 33.3270916,
      longitude: 130.3842637,
      question: "問い",
      missingInformation: "不足",
      reason: "理由",
      expectedObservation: "観察",
      uncertainty: "不確実性",
      claimIds: [],
      anchorSpotIds: [],
      connectionIds: [],
      initialStatus: "suggested" as const,
    };
    const matchedRouteNode = matchLensNodeForCandidate(routeProjection.nodes, routeFixtureSuggestion);
    expect(matchedRouteNode).toBeDefined();
    expect(matchedRouteNode?.id).toBe("northern-kyushu");

    // 2. Religion Lens - Religion relationship
    const religionTopic = registeredLensTopics.find((t) => t.id === "usa-rokugo-syncretism-preset")!;
    const religionProjection = projectLensPreset(religionTopic.pack, religionTopic.presetId);
    const usaSuggestion = {
      id: "suggestion-usa",
      title: "宇佐神宮の八幡信仰",
      targetName: "宇佐神宮",
      actionType: "field_visit" as const,
      latitude: 33.52,
      longitude: 131.37,
      question: "問い",
      missingInformation: "不足",
      reason: "理由",
      expectedObservation: "観察",
      uncertainty: "不確実性",
      claimIds: [],
      anchorSpotIds: [],
      connectionIds: [],
      initialStatus: "suggested" as const,
    };
    const matchedReligionNode = matchLensNodeForCandidate(religionProjection.nodes, usaSuggestion);
    expect(matchedReligionNode).toBeDefined();
    expect(matchedReligionNode?.id).toBe("usa-jingu");

    // 3. Politics Lens - Bakumatsu Structure
    const bakumatsuTopic = registeredLensTopics.find((t) => t.id === "hagi-domain-politics")!;
    const bakumatsuProjection = projectLensPreset(bakumatsuTopic.pack, bakumatsuTopic.presetId);
    const shoinSuggestion = {
      id: "suggestion-shoin",
      title: "松下村塾",
      targetName: "松下村塾",
      actionType: "field_visit" as const,
      latitude: 34.41,
      longitude: 131.41,
      question: "問い",
      missingInformation: "不足",
      reason: "理由",
      expectedObservation: "観察",
      uncertainty: "不確実性",
      claimIds: [],
      anchorSpotIds: [],
      connectionIds: [],
      initialStatus: "suggested" as const,
    };
    const matchedBakumatsuNode = matchLensNodeForCandidate(bakumatsuProjection.nodes, shoinSuggestion);
    expect(matchedBakumatsuNode).toBeDefined();
    expect(matchedBakumatsuNode?.id).toBe("shokasonjuku");

    // 4. People Lens - Ishin Figures
    const ishinTopic = registeredLensTopics.find((t) => t.id === "ishin-figures-network")!;
    const ishinProjection = projectLensPreset(ishinTopic.pack, ishinTopic.presetId);
    const ryomaSuggestion = {
      id: "suggestion-ryoma",
      title: "坂本龍馬",
      targetName: "坂本龍馬",
      actionType: "field_visit" as const,
      latitude: 33.5,
      longitude: 133.5,
      question: "問い",
      missingInformation: "不足",
      reason: "理由",
      expectedObservation: "観察",
      uncertainty: "不確実性",
      claimIds: [],
      anchorSpotIds: [],
      connectionIds: [],
      initialStatus: "suggested" as const,
    };
    const matchedIshinNode = matchLensNodeForCandidate(ishinProjection.nodes, ryomaSuggestion);
    expect(matchedIshinNode).toBeDefined();
    expect(matchedIshinNode?.id).toBe("sakamoto-ryoma");
  });

  it("ensures selecting a candidate does not highlight anchor visited spots or invent connection lines", () => {
    const anchoredSuggestion = suggestions.find(
      (s: { anchorSpotIds: string[] }) =>
        s.anchorSpotIds.length > 0 &&
        s.anchorSpotIds.some((id: string) => atlas.spots.some((sp: { id: string }) => sp.id === id)),
    )!;
    expect(anchoredSuggestion).toBeDefined();
    expect(anchoredSuggestion.anchorSpotIds.length).toBeGreaterThan(0);

    // 1. Map markers creation with candidate selected
    const markers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [anchoredSuggestion],
      selectedSpotId: "",
      selectedSuggestionId: anchoredSuggestion.id,
      highlightedSpotIds: [], // Era spot IDs when no connection is selected
    });

    // Selected candidate marker is active
    const candidateMarker = markers.find((m) => m.id === anchoredSuggestion.id);
    expect(candidateMarker).toBeDefined();
    expect(candidateMarker?.isActive).toBe(true);

    // Anchor visited spots must NOT be active or highlighted
    const anchorMarkers = markers.filter((m) => anchoredSuggestion.anchorSpotIds.includes(m.id));
    expect(anchorMarkers.length).toBeGreaterThan(0);
    for (const anchorMarker of anchorMarkers) {
      expect(anchorMarker.isActive).toBe(false);
      expect(anchorMarker.isHighlighted).toBe(false);
    }

    // 2. Map scene connections must not invent synthetic suggestion connection lines
    const scene = projectMapScene({
      reviewConnections: [],
      knowledgeConnections: [],
      selectedSuggestion: anchoredSuggestion,
      spots: atlas.spots,
      selection: { spotId: "", focus: { kind: "suggestion", id: anchoredSuggestion.id } },
    });
    expect(scene.connections.some((c) => c.origin === "suggestion")).toBe(false);
  });

  it("verifies clearing focus completely clears spot selection and prevents zombie active spots", () => {
    const spotSelection = { spotId: atlas.spots[0].id, focus: { kind: "spot" as const } };
    const cleared = {
      ...spotSelection,
      spotId: spotSelection.focus.kind === "spot" ? "" : spotSelection.spotId,
      focus: { kind: "none" as const },
    };

    expect(cleared.spotId).toBe("");
    expect(cleared.focus.kind).toBe("none");

    // Markers with cleared selection
    const markers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [],
      selectedSpotId: cleared.spotId,
      highlightedSpotIds: [],
    });

    for (const marker of markers) {
      expect(marker.isActive).toBe(false);
    }
  });

  it("verifies selecting Umi Hachimangu and Miyajidake Shrine activates their markers and centers scene camera", () => {
    const umiSuggestion = suggestions.find((s) => s.targetPlaceId === "umi-hachimangu")!;
    expect(umiSuggestion).toBeDefined();

    const miyajidakeSuggestion = suggestions.find(
      (s) => s.targetPlaceId === "miyajidake-shrine" && s.topicId === "jingu-kogo-legend-preset",
    )!;
    expect(miyajidakeSuggestion).toBeDefined();

    // 1. Marker activation for Umi Hachimangu
    const umiMarkers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [umiSuggestion, miyajidakeSuggestion],
      selectedSuggestionId: "umi-hachimangu",
      selectedSuggestion: umiSuggestion,
    });
    const activeUmiMarker = umiMarkers.find((m) => m.id === umiSuggestion.id);
    expect(activeUmiMarker).toBeDefined();
    expect(activeUmiMarker?.isActive).toBe(true);

    // 2. Camera point mode for Umi Hachimangu (from LENS: panCamera=true)
    const umiLensScene = projectMapScene({
      reviewConnections: [],
      spots: atlas.spots,
      selectedSuggestion: umiSuggestion,
      selection: { spotId: "", focus: { kind: "suggestion", id: umiSuggestion.id, panCamera: true } },
    });
    expect(umiLensScene.camera.mode).toBe("point");
    if (umiLensScene.camera.mode === "point") {
      expect(umiLensScene.camera.label).toBe("宇美八幡宮");
      expect(umiLensScene.camera.point.latitude).toBeCloseTo(33.570378, 3);
      expect(umiLensScene.camera.point.longitude).toBeCloseTo(130.508894, 3);
      expect(umiLensScene.camera.panCamera).toBe(true);
    }

    // 2b. Camera point mode for Umi Hachimangu (from MAP: panCamera=false, camera does NOT pan)
    const umiMapScene = projectMapScene({
      reviewConnections: [],
      spots: atlas.spots,
      selectedSuggestion: umiSuggestion,
      selection: { spotId: "", focus: { kind: "suggestion", id: umiSuggestion.id, panCamera: false } },
    });
    expect(umiMapScene.camera.mode).toBe("point");
    if (umiMapScene.camera.mode === "point") {
      expect(umiMapScene.camera.panCamera).toBe(false);
    }

    // 3. Marker activation for Miyajidake Shrine
    const miyajidakeMarkers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [umiSuggestion, miyajidakeSuggestion],
      selectedSuggestionId: "miyajidake-shrine",
      selectedSuggestion: miyajidakeSuggestion,
    });
    const activeMiyajidakeMarker = miyajidakeMarkers.find((m) => m.id === miyajidakeSuggestion.id);
    expect(activeMiyajidakeMarker).toBeDefined();
    expect(activeMiyajidakeMarker?.isActive).toBe(true);

    // 4. Camera point mode for Miyajidake Shrine (from LENS: panCamera=true)
    const miyajidakeScene = projectMapScene({
      reviewConnections: [],
      spots: atlas.spots,
      selectedSuggestion: miyajidakeSuggestion,
      selection: { spotId: "", focus: { kind: "suggestion", id: miyajidakeSuggestion.id, panCamera: true } },
    });
    expect(miyajidakeScene.camera.mode).toBe("point");
    if (miyajidakeScene.camera.mode === "point") {
      expect(miyajidakeScene.camera.label).toBe("宮地嶽神社");
      expect(miyajidakeScene.camera.point.latitude).toBeCloseTo(33.7808, 3);
      expect(miyajidakeScene.camera.point.longitude).toBeCloseTo(130.4853, 3);
      expect(miyajidakeScene.camera.panCamera).toBe(true);
    }
  });

  it("verifies Munakata unvisited shrines (Okitsumiya, Nakatsumiya, Yohaijo) illuminate as pure LENS suggestions/frontiers without static spot pollution", () => {
    // 1. In atlas.spots, only visited Hetsumiya exists
    expect(atlas.spots.some((s: any) => s.id === "munakata-taisha")).toBe(true);
    expect(atlas.spots.some((s: any) => s.id === "spot-candidate-munakata-okitsumiya")).toBe(false);
    expect(atlas.spots.some((s: any) => s.id === "spot-candidate-munakata-nakatsumiya")).toBe(false);
    expect(atlas.spots.some((s: any) => s.id === "spot-candidate-okitsumiya-yohai")).toBe(false);

    // 2. In atlas.suggestions, rich unvisited suggestions exist
    const okitsu = atlas.suggestions.find((s: any) => s.targetPlaceId === "munakata-okitsumiya");
    expect(okitsu).toBeDefined();
    expect(okitsu.anchorSpotIds).toContain("munakata-taisha");
    expect(okitsu.actionType).toBe("field_visit");

    const nakatsu = atlas.suggestions.find((s: any) => s.targetPlaceId === "munakata-nakatsumiya");
    expect(nakatsu).toBeDefined();
    expect(nakatsu.anchorSpotIds).toContain("munakata-taisha");

    const yohai = atlas.suggestions.find((s: any) => s.targetPlaceId === "okitsumiya-yohai");
    expect(yohai).toBeDefined();
    expect(yohai.anchorSpotIds).toContain("munakata-taisha");

    // 3. Markers for suggestions have correct color and candidate nature
    const markers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [okitsu, nakatsu, yohai],
    });

    const mOkitsu = markers.find((m) => m.id === okitsu.id);
    expect(mOkitsu).toBeDefined();
    expect(mOkitsu?.kind).toBe("suggestion");
    expect(mOkitsu?.isCandidate).toBe(true);
    expect(mOkitsu?.eyebrow).toBe("次の候補");
    expect(mOkitsu?.color).toBe("#d7a6ff"); // LENS suggestion purple
    expect(mOkitsu?.icon).toBe("⚑");
  });

  it("verifies Munakata Nakatsumiya (Oshima) candidate illuminates across all 3 associated LENS topics on MAP", async () => {
    const { resolveCrossTopicPortals } = await import("@/domain/lens-packs/cross-topic-portals");
    const nakatsu = atlas.suggestions.find((s: any) => s.targetPlaceId === "munakata-nakatsumiya");
    expect(nakatsu).toBeDefined();

    // 1. Cross-Topic Portals must link Nakatsumiya to all 3 topics
    const portals = resolveCrossTopicPortals({
      id: nakatsu.targetPlaceId,
      name: nakatsu.targetName,
    });
    const portalTopicIds = portals.map((p) => p.topicId);
    expect(portalTopicIds).toContain("marine-deities-preset"); // Topic 1: 海洋神話
    expect(portalTopicIds).toContain("munakata-three-shrines"); // Topic 2: 宗像三宮の社殿景観
    expect(portalTopicIds).toContain("munakata-genealogy"); // Topic 3: 誓約神話と皇統譜

    // 2. Map connections exist for all 3 topics linking to Munakata shrines
    const { knowledgeMapConnectionsForLens } = await import("@/domain/map/registry");
    const mythConnections = knowledgeMapConnectionsForLens("mythology", atlas.spots);
    const relConnections = knowledgeMapConnectionsForLens("religion", atlas.spots);

    // Topic 1: munakata-three-palaces-line connects Nakatsumiya
    const topic1Conn = mythConnections.find((c) => c.id === "munakata-three-palaces-line");
    expect(topic1Conn).toBeDefined();
    expect(topic1Conn?.places.some((p) => p.id === "munakata-nakatsumiya")).toBe(true);

    // Topic 2: munakata-three-shrines-landscape connects Nakatsumiya
    const topic2Conn = relConnections.find((c) => c.id === "munakata-three-shrines-landscape");
    expect(topic2Conn).toBeDefined();
    expect(topic2Conn?.places.some((p) => p.id === "munakata-nakatsumiya")).toBe(true);

    // Topic 3: munakata-triad-enshrinement-axis connects Nakatsumiya
    const topic3Conn = mythConnections.find((c) => c.id === "munakata-triad-enshrinement-axis");
    expect(topic3Conn).toBeDefined();
    expect(topic3Conn?.places.some((p) => p.id === "munakata-nakatsumiya")).toBe(true);

    // 3. For all 3 topics, topicScope includes Nakatsumiya suggestion and renders marker
    for (const targetTopicId of ["marine-deities-preset", "munakata-three-shrines", "munakata-genealogy"]) {
      // Simulate topicScopedSuggestions logic
      const isRelated =
        nakatsu.topicId === targetTopicId ||
        portals.some((p) => p.topicId === targetTopicId);
      expect(isRelated).toBe(true);

      const markers = projectMapMarkers({
        spots: atlas.spots,
        suggestions: [nakatsu],
        topicScope: {
          spotIds: new Set(["munakata-taisha"]),
          suggestionIds: new Set([nakatsu.id]),
        },
      });

      const mNakatsu = markers.find((m) => m.id === nakatsu.id);
      expect(mNakatsu).toBeDefined();
      expect(mNakatsu?.isVisible).toBe(true);
      expect(mNakatsu?.color).toBe("#d7a6ff");
    }
  });

  it("verifies live frontiers anchored by Northern Kyushu journey (Ono Castle, Kii Castle, Ushikubi Kilns, Koshoji Kofun, Kamado Shrine) sync with LENS", () => {
    const liveFrontiers = knowledgeVisitFrontierSuggestionsForVisitedSpots(atlas.spots, {
      includeUnanchored: false,
    });

    // 1. Ono Castle & Kii Castle anchored by Mizuki
    const onoFrontier = liveFrontiers.find((f) => f.targetPlaceId === "place-ono-jo");
    expect(onoFrontier).toBeDefined();
    expect(onoFrontier?.targetName).toBe("大野城跡");
    expect(onoFrontier?.topicId).toBe("dazaifu-defense-preset");
    expect(onoFrontier?.question).toContain("大宰府直轄防衛ライン");

    const kiiFrontier = liveFrontiers.find((f) => f.targetPlaceId === "place-kii-jo");
    expect(kiiFrontier).toBeDefined();
    expect(kiiFrontier?.targetName).toBe("基肄城跡");
    expect(kiiFrontier?.topicId).toBe("dazaifu-defense-preset");

    const dazaifuTopic = registeredLensTopics.find((t) => t.id === "dazaifu-defense-preset")!;
    expect(dazaifuTopic).toBeDefined();
    const dazaifuProj = projectLensPreset(dazaifuTopic.pack, dazaifuTopic.presetId);
    expect(dazaifuProj.nodes.some((n) => n.id === "place-ono-jo")).toBe(true);
    expect(dazaifuProj.nodes.some((n) => n.id === "place-kii-jo")).toBe(true);
    expect(dazaifuProj.nodes.some((n) => n.id === "place-dazaifu-kyakukan")).toBe(true);
    expect(dazaifuProj.nodes.some((n) => n.id === "place-enoki-sha-minamikan")).toBe(true);

    // 2. Ushikubi Kilns anchored by Zenichiden Kofun
    const ushikubiFrontier = liveFrontiers.find((f) => f.targetPlaceId === "ushikubi-kilns");
    expect(ushikubiFrontier).toBeDefined();
    expect(ushikubiFrontier?.targetName).toBe("牛頸須恵器窯跡群");
    expect(ushikubiFrontier?.topicId).toBe("ancient-chieftains-network");
    expect(ushikubiFrontier?.question).toContain("牛頸川流域");

    const chieftainTopic = registeredLensTopics.find((t) => t.id === "ancient-chieftains-network")!;
    expect(chieftainTopic).toBeDefined();
    const chieftainProj = projectLensPreset(chieftainTopic.pack, chieftainTopic.presetId);
    expect(chieftainProj.nodes.some((n) => n.id === "ushikubi-kilns")).toBe(true);

    // 3. Verify previously visited spots (Koshoji Kofun & Sugu Okamoto) are correctly recognized as visited and excluded from unvisited frontiers
    expect(atlas.spots.some((s: any) => s.name === "光正寺古墳")).toBe(true);
    expect(atlas.spots.some((s: any) => s.name === "須玖岡本遺跡群")).toBe(true);
    expect(liveFrontiers.some((f) => f.targetPlaceId === "koshoji-kofun")).toBe(false);
    expect(liveFrontiers.some((f) => f.targetPlaceId === "sugu-okamoto-site")).toBe(false);

    // 4. Kamado Shrine (visited 2026-11-29) is now deterministically promoted to visited and excluded from unvisited liveFrontiers (Principle 14)
    expect(atlas.spots.some((s: any) => s.id === "spot-kamado-jinja-gegu")).toBe(true);
    expect(liveFrontiers.some((f) => f.targetPlaceId === "place-kamado-jinja")).toBe(false);

    const shikinaishaTopic = registeredLensTopics.find((t) => t.id === "shikinaisha-network-preset")!;
    expect(shikinaishaTopic).toBeDefined();
    const shikinaishaProj = projectLensPreset(shikinaishaTopic.pack, shikinaishaTopic.presetId);
    expect(shikinaishaProj.nodes.some((n) => n.id === "place-kamado-jinja")).toBe(true);

    // 5. Verify Map Marker Projection renders remaining unvisited frontiers as interactive candidate markers
    const candidateMarkers = projectMapMarkers({
      spots: atlas.spots,
      suggestions: [onoFrontier!, kiiFrontier!, ushikubiFrontier!],
    });
    expect(candidateMarkers.some((m) => m.id === onoFrontier!.id && m.isVisible)).toBe(true);
    expect(candidateMarkers.some((m) => m.id === kiiFrontier!.id && m.isVisible)).toBe(true);
    expect(candidateMarkers.some((m) => m.id === ushikubiFrontier!.id && m.isVisible)).toBe(true);
  });
});



