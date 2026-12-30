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
  projectSanctuaryComplexEnclosure,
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
    }

    // 2-member complexes render as capsule (stadium area), never a line
    for (const id of ["complex-takasu", "complex-usa-omoto"]) {
      const desc = descriptors.find((d) => d.complexId === id);
      expect(desc, `Missing complex: ${id}`).toBeDefined();
      const geom = projectSanctuaryComplexEnclosure(desc!, scaleProjector);
      expect(geom?.kind).toBe("capsule");
    }

    // Collapsed zoom (< 12px pairwise spread) degrades gracefully to circle
    const tinyProjector = makeScaleProjector(2);
    const usa = descriptors.find((d) => d.complexId === "complex-usa-omoto")!;
    const collapsedGeom = projectSanctuaryComplexEnclosure(usa, tinyProjector);
    expect(collapsedGeom?.kind).toBe("circle");
  });

  it("resolves selective visibility modes cleanly across natureFilter, focus, hover, and LENS topic mode", () => {
    const raizanSpotId = spots.find((s) => s.name === "雷神社 中宮")!.id;
    const munakataSpotId = spots.find((s) => s.name === "宗像大社 辺津宮")!.id;

    // At rest: no enclosures
    const idleState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      allowFocusEnclosures: true,
    });
    expect(idleState.mode).toBe("none");
    expect(idleState.descriptors).toEqual([]);

    // Hovering a complex member focuses only that 1 sanctuary
    const hoveredState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      hoveredSpotIds: [raizanSpotId],
      allowFocusEnclosures: true,
    });
    expect(hoveredState.mode).toBe("focused");
    expect(hoveredState.descriptors.map((d) => d.complexId)).toEqual(["complex-raizan"]);

    // Selecting a single non-complex spot shows no enclosure
    const singleSelected = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      selectedSpotId: munakataSpotId,
      allowFocusEnclosures: true,
    });
    expect(singleSelected.mode).toBe("none");

    // In LENS topic mode (allowFocusEnclosures: false), hover/selection does not draw enclosures
    const lensTopicState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "all",
      selectedSpotId: raizanSpotId,
      allowFocusEnclosures: false,
    });
    expect(lensTopicState.mode).toBe("none");

    // Explicit "complex_only" filter turns on all 17 enclosures regardless of mode
    const allComplexState = resolveVisibleSanctuaryComplexes({
      descriptors,
      bySpotId: resonanceIndex.bySpotId,
      natureFilter: "complex_only",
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
