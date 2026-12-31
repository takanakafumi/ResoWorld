import { describe, expect, it } from "vitest";
import publishedDataset from "@/data/published-review-dataset.json";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
} from "@/domain/review/stratum-types";
import {
  DEVOTION_LAYERS,
  buildSanctuaryComplexResonanceIndex,
  getSpotDevotionMemberships,
} from "@/domain/review/devotion-types";
import type { ReviewDataset } from "@/domain/review/types";
import { partitionUnifiedMarkers } from "./ghost-dots";
import { projectMapMarkers } from "./markers";
import {
  buildSanctuaryComplexMapDescriptors,
  buildSpotMapWeightIndex,
  offsetSanctuaryEnclosure,
  projectSanctuaryComplexEnclosure,
  resolveSanctuaryVisualDepth,
  resolveVisibleSanctuaryComplexes,
} from "./sanctuary-map-overlay";

const dataset = publishedDataset as unknown as ReviewDataset;
const spots = dataset.atlas!.spots;
const claimsById = buildClaimsByIdMap(dataset.claims);
const stratumContext = { claimsById, connections: dataset.atlas!.connections };
const eraMemberships = getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, stratumContext);
const devotionMemberships = getSpotDevotionMemberships(
  spots,
  DEVOTION_LAYERS,
  stratumContext,
  eraMemberships,
);
const resonanceIndex = buildSanctuaryComplexResonanceIndex(
  spots,
  eraMemberships,
  devotionMemberships,
);
const weightIndex = buildSpotMapWeightIndex(
  spots,
  eraMemberships,
  devotionMemberships,
  resonanceIndex,
);
const descriptors = buildSanctuaryComplexMapDescriptors(spots, resonanceIndex);

function makeScaleProjector(scale = 2500) {
  return {
    project: ([lng, lat]: [number, number]) => ({
      x: (lng - 130.0) * scale,
      y: -(lat - 33.5) * scale,
    }),
  };
}

describe("Sanctuary Map Overlay & 4-Tier Weight Visualization", () => {
  it("evaluates single heavy anchors and composite primary hubs symmetrically without mutating single-spot scores", () => {
    const byName = new Map(spots.map((s) => [s.name, s]));

    // Single heavy anchors must reach Tier 3
    for (const name of ["宗像大社 辺津宮", "筑紫神社", "吉野ヶ里遺跡"]) {
      const spot = byName.get(name);
      expect(spot, `Missing spot: ${name}`).toBeDefined();
      const info = weightIndex.get(spot!.id);
      expect(info?.tier).toBe(3);
      expect(info?.isComplexPrimary).toBe(false);
    }

    // Composite sanctuary primary hubs must reach Tier 3 using landscape union counts while preserving raw single E/P
    for (const name of [
      "雷神社 中宮",
      "高祖神社",
      "鏡神社",
      "宝満宮 竈門神社（上宮・宝満山山頂）",
    ]) {
      const spot = byName.get(name);
      expect(spot, `Missing spot: ${name}`).toBeDefined();
      const info = weightIndex.get(spot!.id);
      expect(info?.isComplexPrimary).toBe(true);
      expect(info?.tier).toBe(3);
      expect(info?.singleEraCount).toBe(eraMemberships.get(spot!.id)?.strataCount ?? 0);
      expect(info?.singleDevotionCount).toBe(devotionMemberships.get(spot!.id)?.devotionCount ?? 0);
    }

    // Raw single-spot E counts for composite hubs remain strictly separated (ADR-0030)
    const raizan = byName.get("雷神社 中宮")!;
    expect(eraMemberships.get(raizan.id)?.strataCount).toBe(2);
    expect(weightIndex.get(raizan.id)?.effectiveEraCount).toBeGreaterThanOrEqual(3);
  });

  it("projects ADR-0028-compliant area enclosures (rounded-hull, capsule, circle) and never polylines", () => {
    expect(descriptors.length).toBeGreaterThanOrEqual(17);

    const scaleProjector = makeScaleProjector(2500);
    const homan = descriptors.find((d) => d.complexId === "complex-homan-kamado");
    expect(homan).toBeDefined();
    const homanGeom = projectSanctuaryComplexEnclosure(homan!, scaleProjector);
    expect(homanGeom?.kind).toBe("rounded-hull");
    if (homanGeom?.kind === "rounded-hull") {
      expect(homanGeom.vertices.length).toBeGreaterThanOrEqual(3);
      const expanded = offsetSanctuaryEnclosure(homanGeom, 10);
      expect(expanded.kind).toBe("rounded-hull");
      if (expanded.kind === "rounded-hull") {
        const origDist = Math.hypot(
          homanGeom.vertices[0].x - homanGeom.centroid.x,
          homanGeom.vertices[0].y - homanGeom.centroid.y,
        );
        const nextDist = Math.hypot(
          expanded.vertices[0].x - expanded.centroid.x,
          expanded.vertices[0].y - expanded.centroid.y,
        );
        expect(nextDist).toBeCloseTo(origDist + 10, 4);
      }
    }

    // 2-member complexes render as capsule (stadium area), never a line
    for (const id of ["complex-takasu", "complex-usa-omoto"]) {
      const desc = descriptors.find((d) => d.complexId === id);
      expect(desc, `Missing complex: ${id}`).toBeDefined();
      const geom = projectSanctuaryComplexEnclosure(desc!, scaleProjector);
      expect(geom?.kind).toBe("capsule");
      if (geom?.kind === "capsule") {
        const expanded = offsetSanctuaryEnclosure(geom, 6);
        expect(expanded.kind === "capsule" ? expanded.radiusPx : -1).toBe(geom.radiusPx + 6);
      }
    }

    // Collapsed zoom (< 12px pairwise spread) degrades gracefully to circle
    const tinyProjector = makeScaleProjector(2);
    const usa = descriptors.find((d) => d.complexId === "complex-usa-omoto")!;
    const collapsedGeom = projectSanctuaryComplexEnclosure(usa, tinyProjector);
    expect(collapsedGeom?.kind).toBe("circle");
    if (collapsedGeom?.kind === "circle") {
      const expanded = offsetSanctuaryEnclosure(collapsedGeom, 8);
      expect(expanded.kind === "circle" ? expanded.radiusPx : -1).toBe(collapsedGeom.radiusPx + 8);
    }
  });

  it("scales contour counts (1..3) and mist intensity monotonically per axis", () => {
    const shallow = resolveSanctuaryVisualDepth(
      { landscapeEraCount: 2, unionDevotionCount: 3 },
      "era",
    );
    const midEra = resolveSanctuaryVisualDepth(
      { landscapeEraCount: 3, unionDevotionCount: 5 },
      "era",
    );
    const deep = resolveSanctuaryVisualDepth(
      { landscapeEraCount: 5, unionDevotionCount: 5 },
      "era",
    );
    expect(shallow.contourCount).toBe(1);
    expect(midEra.contourCount).toBe(2);
    expect(deep.contourCount).toBe(3);
    expect(deep.mistIntensity).toBeGreaterThan(midEra.mistIntensity);
    expect(midEra.mistIntensity).toBeGreaterThanOrEqual(shallow.mistIntensity);

    // Devotion axis follows unionDevotionCount
    expect(
      resolveSanctuaryVisualDepth({ landscapeEraCount: 2, unionDevotionCount: 5 }, "devotion")
        .contourCount,
    ).toBe(3);
    expect(
      resolveSanctuaryVisualDepth({ landscapeEraCount: 5, unionDevotionCount: 4 }, "devotion")
        .contourCount,
    ).toBe(2);
    expect(
      resolveSanctuaryVisualDepth({ landscapeEraCount: 5, unionDevotionCount: 3 }, "devotion")
        .contourCount,
    ).toBe(1);
  });

  it("resolves ambient atmosphere in STRATUM vs selective focus in OVERVIEW and all-complexes filter", () => {
    const raizanSpotId = spots.find((s) => s.name === "雷神社 中宮")!.id;
    const munakataSpotId = spots.find((s) => s.name === "宗像大社 辺津宮")!.id;

    // STRATUM ambient mode: all active complexes render without needing hover/filter
    const ambientAll = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      allowAmbientAtmosphere: true,
      allowFocusEnclosures: true,
    });
    expect(ambientAll.mode).toBe("ambient");
    expect(ambientAll.descriptors.length).toBe(descriptors.length);
    expect(ambientAll.focusedComplexIds.size).toBe(0);

    // STRATUM ambient + activeSpotIds: filters out non-matching sanctuaries cleanly
    const ambientSubset = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      allowAmbientAtmosphere: true,
      activeSpotIds: new Set([raizanSpotId]),
      allowFocusEnclosures: true,
    });
    expect(ambientSubset.mode).toBe("ambient");
    expect(ambientSubset.descriptors.map((d) => d.complexId)).toEqual(["complex-raizan"]);

    // STRATUM ambient with zero matching active spots fades cleanly to "none"
    const ambientEmpty = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "museums_only",
      allowAmbientAtmosphere: true,
      activeSpotIds: new Set(),
      allowFocusEnclosures: true,
    });
    expect(ambientEmpty.mode).toBe("none");
    expect(ambientEmpty.descriptors).toEqual([]);

    // STRATUM ambient + hover keeps ambient mode while flagging focusedComplexIds
    const ambientHovered = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      hoveredSpotIds: [raizanSpotId],
      allowAmbientAtmosphere: true,
      allowFocusEnclosures: true,
    });
    expect(ambientHovered.mode).toBe("ambient");
    expect([...ambientHovered.focusedComplexIds]).toEqual(["complex-raizan"]);

    // OVERVIEW rest: no enclosures
    const idleState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      allowAmbientAtmosphere: false,
      allowFocusEnclosures: true,
    });
    expect(idleState.mode).toBe("none");
    expect(idleState.descriptors).toEqual([]);

    // OVERVIEW hover focuses only that 1 sanctuary
    const hoveredState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      hoveredSpotIds: [raizanSpotId],
      allowAmbientAtmosphere: false,
      allowFocusEnclosures: true,
    });
    expect(hoveredState.mode).toBe("focused");
    expect(hoveredState.descriptors.map((d) => d.complexId)).toEqual(["complex-raizan"]);

    // Selecting a single non-complex spot shows no enclosure in OVERVIEW
    const singleSelected = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      selectedSpotId: munakataSpotId,
      allowAmbientAtmosphere: false,
      allowFocusEnclosures: true,
    });
    expect(singleSelected.mode).toBe("none");

    // In LENS topic mode (allowFocusEnclosures: false), hover/selection does not draw enclosures
    const lensTopicState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      selectedSpotId: raizanSpotId,
      allowAmbientAtmosphere: false,
      allowFocusEnclosures: false,
    });
    expect(lensTopicState.mode).toBe("none");

    // Explicit "complex_only" filter turns on all 17 enclosures regardless of mode
    const allComplexState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "complex_only",
      allowAmbientAtmosphere: false,
      allowFocusEnclosures: false,
    });
    expect(allComplexState.mode).toBe("all-complexes");
    expect(allComplexState.descriptors.length).toBe(descriptors.length);
  });

  it("promotes filtered spots to DOM markers at wide zoom and enforces strict ancient_confirmed discrimination", () => {
    const wideBounds = { west: 128.5, south: 31.0, east: 136.0, north: 36.0 };

    const checkFilter = (filter: "weighted_core" | "complex_only" | "ancient_confirmed" | "museums_only") => {
      const unified = projectMapMarkers({
        spots,
        suggestions: [],
        spotWeightBySpotId: weightIndex,
        natureFilter: filter,
      });
      const expectedVisibleIds = unified.filter((m) => m.isVisible).map((m) => m.id).sort();
      const partitioned = partitionUnifiedMarkers(unified, {
        mode: "overview",
        zoom: 7.5,
        bounds: wideBounds,
        promoteFilteredMarkers: true,
      });
      const visibleDomIds = partitioned.domMarkers.filter((m) => m.isVisible).map((m) => m.id).sort();
      expect(visibleDomIds).toEqual(expectedVisibleIds);
      expect(partitioned.ghostDots).toEqual([]);
      return unified.filter((m) => m.isVisible);
    };

    const weightedCore = checkFilter("weighted_core");
    expect(weightedCore.length).toBeGreaterThanOrEqual(15);
    expect(weightedCore.length).toBeLessThan(spots.length * 0.2);
    expect(weightedCore.every((m) => m.weightTier === 3)).toBe(true);

    const complexOnly = checkFilter("complex_only");
    expect(complexOnly.length).toBeGreaterThanOrEqual(50);
    expect(complexOnly.every((m) => Boolean(m.complexId))).toBe(true);

    const ancientConfirmed = checkFilter("ancient_confirmed");
    expect(ancientConfirmed.length).toBeGreaterThanOrEqual(30);
    expect(ancientConfirmed.every((m) => m.epistemicNature === "ancient_continuity")).toBe(true);
    expect(ancientConfirmed.some((m) => m.epistemicNature === "probable_ancient")).toBe(false);

    const museumsOnly = checkFilter("museums_only");
    expect(museumsOnly.length).toBeGreaterThanOrEqual(10);
    expect(museumsOnly.every((m) => m.epistemicNature === "museum_archive")).toBe(true);
  });
});
