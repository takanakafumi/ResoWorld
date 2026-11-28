import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  findNearestGhostDotAtPoint,
  partitionUnifiedMarkers,
  projectGhostDotsToScreen,
  resolveMapMarkerPartitionMode,
} from "@/domain/map/ghost-dots";
import { projectMapMarkers, type TopicMapScope } from "@/domain/map/markers";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "@/domain/review/stratum-types";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";

describe("Non-DOM Ghost Dots Partition, Projection & Hit-Testing (Issue #54 / #55 / Tri-Mode Invariants)", () => {
  const dataset = publishedDataset as unknown as ReviewDataset;
  const spots = (dataset.atlas?.spots ?? []) as ReviewAtlasSpot[];

  it("resolves exhaustive 3-mode marker partitioning deterministically without sniffing STRATUM as OVERVIEW", () => {
    // STRATUM mode ALWAYS resolves to "stratum" even when topicScope is absent and recognitionLens is overview
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "stratum",
        recognitionLens: "overview",
        hasTopicScope: false,
      }),
    ).toBe("stratum");
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "stratum",
        recognitionLens: "religion",
        hasTopicScope: false,
      }),
    ).toBe("stratum");
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "stratum",
        recognitionLens: "mythology",
        hasTopicScope: true,
      }),
    ).toBe("stratum");

    // LENS mode with topicScope resolves to "lens-topic"
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "lens",
        recognitionLens: "mythology",
        hasTopicScope: true,
      }),
    ).toBe("lens-topic");

    // OVERVIEW (or LENS without topicScope) resolves to "overview"
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "lens",
        recognitionLens: "overview",
        hasTopicScope: false,
      }),
    ).toBe("overview");
    expect(
      resolveMapMarkerPartitionMode({
        explorationMode: "lens",
        recognitionLens: "overview",
        hasTopicScope: true,
      }),
    ).toBe("overview");
  });

  it("offloads non-active ghost markers to Canvas in LENS mode, reducing DOM markers drastically", () => {
    // Pick a realistic 10-spot LENS topic scope out of 200+ spots
    const topicSpotIds = new Set(spots.slice(0, 10).map((s) => s.id));
    const topicScope: TopicMapScope = {
      spotIds: topicSpotIds,
      suggestionIds: new Set<string>(),
    };

    const unified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: "",
      highlightedSpotIds: [],
      mapConnections: [],
      focusedViewport: false,
      topicScope,
      natureFilter: "all",
    });

    const mode = resolveMapMarkerPartitionMode({
      explorationMode: "lens",
      recognitionLens: "mythology",
      hasTopicScope: true,
    });
    const { domMarkers, ghostDots } = partitionUnifiedMarkers(unified, { mode });
    const visibleDomMarkers = domMarkers.filter((m) => m.isVisible);

    // Topic-related spots remain rich DOM markers; ~190 off-topic ghost spots move to Canvas
    expect(visibleDomMarkers.length).toBe(10);
    expect(ghostDots.length).toBeGreaterThanOrEqual(150);
    expect(visibleDomMarkers.every((m) => !m.isGhost)).toBe(true);
  });

  it("promotes a clicked/selected ghost spot to a single active DOM marker while keeping all other ghosts on Canvas", () => {
    const topicSpotIds = new Set(spots.slice(0, 5).map((s) => s.id));
    const clickedGhostSpot = spots[10];
    expect(clickedGhostSpot).toBeDefined();

    const unified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: clickedGhostSpot.id,
      highlightedSpotIds: [],
      mapConnections: [],
      focusedViewport: false,
      topicScope: {
        spotIds: topicSpotIds,
        suggestionIds: new Set<string>(),
      },
      natureFilter: "all",
    });

    const { domMarkers, ghostDots } = partitionUnifiedMarkers(unified, {
      mode: "lens-topic",
    });
    expect(domMarkers.some((m) => m.id === clickedGhostSpot.id && m.isActive)).toBe(true);
    expect(ghostDots.some((d) => d.id === clickedGhostSpot.id)).toBe(false);
  });

  it("projects ghost dots with hover sync and selects the nearest dot within hit radius", () => {
    const projector = {
      project: ([lng, lat]: [number, number]) => ({
        x: (lng - 130) * 1000,
        y: (34 - lat) * 1000,
      }),
    };

    const dots = [
      { id: "spot-a", targetId: "spot-a", label: "地点A", longitude: 130.5, latitude: 33.5, color: "#5a6e72", variant: "ghost" as const },
      { id: "spot-b", targetId: "spot-b", label: "地点B", longitude: 130.51, latitude: 33.5, color: "#f0cf80", variant: "overview" as const },
    ];

    const projected = projectGhostDotsToScreen(dots, projector, new Set(["地点B"]), null);
    expect(projected[0].isHovered).toBe(false);
    expect(projected[1].isHovered).toBe(true);

    // Hit near spot-a (500, 500)
    const hitA = findNearestGhostDotAtPoint(projected, { x: 503, y: 504 }, 14);
    expect(hitA?.id).toBe("spot-a");

    // Tie-breaker: closer to spot-b (510, 500) than spot-a (500, 500)
    const hitB = findNearestGhostDotAtPoint(projected, { x: 508, y: 500 }, 14);
    expect(hitB?.id).toBe("spot-b");

    // Outside hit radius -> null (falls through to map clear focus)
    const miss = findNearestGhostDotAtPoint(projected, { x: 600, y: 600 }, 14);
    expect(miss).toBeNull();
  });

  it("offloads unselected visited spots to category-colored Canvas dots at OVERVIEW wide zoom (Issue #55)", () => {
    const selectedSpot = spots[0];
    const unified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: selectedSpot.id,
      highlightedSpotIds: [],
      mapConnections: [],
      focusedViewport: false,
      topicScope: undefined,
      natureFilter: "all",
    });

    const { domMarkers, ghostDots } = partitionUnifiedMarkers(unified, {
      mode: "overview",
      zoom: 7.5,
      bounds: { west: 128.5, south: 31.0, east: 136.0, north: 36.0 },
    });

    const visibleDom = domMarkers.filter((m) => m.isVisible);
    // Only the selected spot stays as a DOM marker; all other ~200 visited spots render on Canvas
    expect(visibleDom.map((m) => m.id)).toEqual([selectedSpot.id]);
    expect(ghostDots.length).toBeGreaterThanOrEqual(180);
    expect(ghostDots.every((d) => d.variant === "overview")).toBe(true);
  });

  it("promotes only in-viewport spots to rich DOM pills at OVERVIEW close zoom while culling off-screen spots (Issue #55)", () => {
    const unified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: "",
      highlightedSpotIds: [],
      mapConnections: [],
      focusedViewport: false,
      topicScope: undefined,
      natureFilter: "all",
    });

    // Tight viewport centered on Iizuka / Keisen (Chikuho area)
    const chikuhoBounds = {
      west: 130.60,
      south: 33.56,
      east: 130.72,
      north: 33.68,
    };

    const { domMarkers, ghostDots } = partitionUnifiedMarkers(unified, {
      mode: "overview",
      zoom: 12.0,
      bounds: chikuhoBounds,
    });

    const visibleDomIds = domMarkers.filter((m) => m.isVisible).map((m) => m.id);
    // Chikuho spots inside the viewport bloom into rich DOM pills
    expect(visibleDomIds).toContain("spot-ozuka-kofun");
    expect(visibleDomIds).toContain("spot-daibu-hachimangu");
    expect(visibleDomIds).toContain("spot-gekko-jinja");
    expect(visibleDomIds).toContain("spot-iizuka-history-museum");
    // Off-screen spots (~180+ in other prefectures/regions) stay culled out of DOM!
    expect(visibleDomIds.length).toBeLessThan(35);
    expect(ghostDots.length).toBeGreaterThanOrEqual(150);
  });

  it("End-to-End STRATUM State Slice: preserves 100% of multi-stratum aura badges and 0-layer dimming as DOM markers at all zoom levels (Principle 12)", () => {
    const stratumContext = {
      claimsById: buildClaimsByIdMap(dataset.claims),
      connections: dataset.atlas?.connections ?? [],
    };
    const allMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, stratumContext);
    const stratumCountBySpotId = new Map<string, number>();
    for (const [spotId, membership] of allMemberships) {
      if (membership.strataCount >= 1) {
        stratumCountBySpotId.set(spotId, membership.strataCount);
      }
    }

    const partitionMode = resolveMapMarkerPartitionMode({
      explorationMode: "stratum",
      recognitionLens: "overview",
      hasTopicScope: false,
    });
    expect(partitionMode).toBe("stratum");

    // Case A: Default STRATUM view (all 5 strata selected -> highlightedSpotIds is [])
    const allStrataUnified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: "",
      highlightedSpotIds: [],
      mapConnections: [],
      focusedViewport: false,
      topicScope: null,
      stratumCountBySpotId,
      natureFilter: "all",
    });

    const wideBounds = { west: 128.5, south: 31.0, east: 136.0, north: 36.0 };
    const closeBounds = { west: 130.60, south: 33.56, east: 130.72, north: 33.68 };

    for (const viewport of [
      { zoom: 7.5, bounds: wideBounds },
      { zoom: 9.5, bounds: wideBounds },
      { zoom: 12.0, bounds: closeBounds },
    ]) {
      const { domMarkers, ghostDots } = partitionUnifiedMarkers(allStrataUnified, {
        mode: partitionMode,
        zoom: viewport.zoom,
        bounds: viewport.bounds,
      });

      // Zero markers may be hijacked into Canvas dots in STRATUM mode at any zoom level
      expect(ghostDots).toEqual([]);
      const visibleDom = domMarkers.filter((m) => m.isVisible && m.kind === "visited");
      expect(visibleDom.length).toBe(spots.length);

      // Multi-stratum sanctuaries (2..5層) retain rich DOM attributes (badge + aura)
      const multiStratumDom = visibleDom.filter((m) => m.isMultiStratum && (m.stratumCount ?? 0) >= 2);
      expect(multiStratumDom.length).toBeGreaterThanOrEqual(20);
      expect(multiStratumDom.every((m) => (m.stratumCount ?? 0) >= 2)).toBe(true);

      // 0-layer spots retain stratumCount === 0 so CSS dimming applies rather than blazing as Canvas dots
      const zeroLayerDom = visibleDom.filter((m) => m.stratumCount === 0);
      expect(zeroLayerDom.length).toBeGreaterThanOrEqual(10);
    }

    // Case B: Single-stratum filter (e.g., L1 古層のみ) -> non-matching spots STILL remain DOM (dimmed by data-stratum-count="0")
    const l1Only = [CHRONOLOGICAL_STRATA[0]];
    const l1Memberships = getSpotStratumMemberships(spots, l1Only, stratumContext);
    const l1CountMap = new Map<string, number>();
    const l1MatchingSpotIds: string[] = [];
    for (const [spotId, membership] of l1Memberships) {
      if (membership.strataCount >= 1) {
        l1CountMap.set(spotId, membership.strataCount);
        l1MatchingSpotIds.push(spotId);
      }
    }

    const singleStratumUnified = projectMapMarkers({
      spots,
      suggestions: [],
      suggestionsVisible: false,
      suggestionStatuses: {},
      selectedSpotId: "",
      highlightedSpotIds: l1MatchingSpotIds,
      mapConnections: [],
      focusedViewport: false,
      topicScope: null,
      stratumCountBySpotId: l1CountMap,
      natureFilter: "all",
    });

    const singleResult = partitionUnifiedMarkers(singleStratumUnified, {
      mode: partitionMode,
      zoom: 7.5,
      bounds: wideBounds,
    });
    expect(singleResult.ghostDots).toEqual([]);
    expect(singleResult.domMarkers.filter((m) => m.isVisible && m.kind === "visited").length).toBe(
      spots.length,
    );
  });
});
