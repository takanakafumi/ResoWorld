import type {
  SanctuaryComplexResonanceIndex,
  SpotDevotionMembership,
  SpotSanctuaryResonance,
} from "../review/devotion-types";
import type { SpotStratumMembership } from "../review/stratum-types";
import type { ReviewAtlasSpot } from "../review/types";
import { computeConvexHull, type ScreenPoint } from "./convex-hull";
import type { MapNatureFilter } from "./spot-presentation";

export type SpotMapWeightTier = 0 | 1 | 2 | 3;

export type SpotMapWeightInfo = {
  spotId: string;
  tier: SpotMapWeightTier;
  singleEraCount: number;
  singleDevotionCount: number;
  effectiveEraCount: number;
  effectiveDevotionCount: number;
  complexId?: string;
  complexName?: string;
  isComplexPrimary: boolean;
  complexMemberCount?: number;
};

export type SanctuaryComplexMapDescriptor = {
  complexId: string;
  complexName: string;
  primarySpotId: string;
  primarySpotName: string;
  memberSpotIds: readonly string[];
  memberCoords: readonly {
    spotId: string;
    latitude: number;
    longitude: number;
    isPrimary: boolean;
  }[];
  landscapeEraCount: number;
  unionDevotionCount: number;
  totalMemberCount: number;
};

type ProjectedMemberPoint = {
  spotId: string;
  x: number;
  y: number;
  isPrimary: boolean;
};

export type SanctuaryEnclosureGeometry =
  | {
      kind: "circle";
      cx: number;
      cy: number;
      radiusPx: number;
      labelAnchor: ScreenPoint;
      memberPoints: readonly ProjectedMemberPoint[];
    }
  | {
      kind: "capsule";
      ax: number;
      ay: number;
      bx: number;
      by: number;
      radiusPx: number;
      labelAnchor: ScreenPoint;
      memberPoints: readonly ProjectedMemberPoint[];
    }
  | {
      kind: "rounded-hull";
      vertices: readonly ScreenPoint[];
      centroid: ScreenPoint;
      labelAnchor: ScreenPoint;
      memberPoints: readonly ProjectedMemberPoint[];
    };

export type VisibleSanctuaryComplexState = {
  mode: "none" | "ambient" | "focused" | "all-complexes";
  descriptors: readonly SanctuaryComplexMapDescriptor[];
  focusedComplexIds: ReadonlySet<string>;
};

function classifyWeightTier(
  effectiveEraCount: number,
  effectiveDevotionCount: number,
): SpotMapWeightTier {
  if (
    effectiveEraCount >= 4 ||
    (effectiveEraCount >= 3 && effectiveDevotionCount >= 4)
  ) {
    return 3;
  }
  if (effectiveEraCount >= 2 || effectiveDevotionCount >= 3) {
    return 2;
  }
  if (effectiveEraCount >= 1 || effectiveDevotionCount >= 1) {
    return 1;
  }
  return 0;
}

/**
 * 全地点の時代層 E × 祈り層 P から、地図上の4段階の重み表現用 O(1) 索引を事前実体化する。
 * - 各スポット単体の E/P スコアは改変せず、複合聖域の主座に限り聖域圏合算値（landscapeEraCount / unionDevotionCount）を
 *   表示用の effective 値として評価し、単体核・複合主座を対称な基準（Tier 0〜3）で並べる。
 */
export function buildSpotMapWeightIndex(
  spots: readonly ReviewAtlasSpot[],
  eraMemberships: ReadonlyMap<string, SpotStratumMembership>,
  devotionMemberships: ReadonlyMap<string, SpotDevotionMembership>,
  sanctuaryResonanceIndex: SanctuaryComplexResonanceIndex,
): ReadonlyMap<string, SpotMapWeightInfo> {
  const index = new Map<string, SpotMapWeightInfo>();
  for (const spot of spots) {
    const singleEraCount = eraMemberships.get(spot.id)?.strataCount ?? 0;
    const singleDevotionCount = devotionMemberships.get(spot.id)?.devotionCount ?? 0;
    const resonance = sanctuaryResonanceIndex.bySpotId.get(spot.id);
    const isComplexPrimary = Boolean(resonance?.isPrimaryHub);
    const effectiveEraCount =
      isComplexPrimary && resonance
        ? Math.max(singleEraCount, resonance.complex.landscapeEraCount)
        : singleEraCount;
    const effectiveDevotionCount =
      isComplexPrimary && resonance
        ? Math.max(singleDevotionCount, resonance.complex.unionDevotionCount)
        : singleDevotionCount;

    index.set(spot.id, {
      spotId: spot.id,
      tier: classifyWeightTier(effectiveEraCount, effectiveDevotionCount),
      singleEraCount,
      singleDevotionCount,
      effectiveEraCount,
      effectiveDevotionCount,
      complexId: resonance?.complex.complexId,
      complexName: resonance?.complex.complexName,
      isComplexPrimary,
      complexMemberCount: resonance?.complex.totalMemberCount,
    });
  }
  return index;
}

/**
 * 複合聖域（SanctuaryComplex）の構成拠点座標と圏域メタデータを地図オーバーレイ向けに O(N) で事前実体化する。
 */
export function buildSanctuaryComplexMapDescriptors(
  spots: readonly ReviewAtlasSpot[],
  sanctuaryResonanceIndex: SanctuaryComplexResonanceIndex,
): readonly SanctuaryComplexMapDescriptor[] {
  const spotById = new Map<string, ReviewAtlasSpot>();
  for (const spot of spots) {
    spotById.set(spot.id, spot);
  }

  const descriptors: SanctuaryComplexMapDescriptor[] = [];
  for (const summary of sanctuaryResonanceIndex.byComplexId.values()) {
    const memberCoords: Array<{
      spotId: string;
      latitude: number;
      longitude: number;
      isPrimary: boolean;
    }> = [];
    for (const member of summary.members) {
      const spot = spotById.get(member.spotId);
      if (
        !spot ||
        !Number.isFinite(spot.latitude) ||
        !Number.isFinite(spot.longitude)
      ) {
        continue;
      }
      memberCoords.push({
        spotId: member.spotId,
        latitude: spot.latitude,
        longitude: spot.longitude,
        isPrimary: member.spotId === summary.primarySpotId,
      });
    }
    if (memberCoords.length === 0) continue;

    descriptors.push({
      complexId: summary.complexId,
      complexName: summary.complexName,
      primarySpotId: summary.primarySpotId,
      primarySpotName: summary.primarySpotName,
      memberSpotIds: summary.members.map((m) => m.spotId),
      memberCoords,
      landscapeEraCount: summary.landscapeEraCount,
      unionDevotionCount: summary.unionDevotionCount,
      totalMemberCount: summary.totalMemberCount,
    });
  }
  return descriptors;
}

/**
 * 現在のモード・軸・フィルタ・選択・ホバー状態から、地図上に気配／結界を描画すべき複合聖域群を決定論的に解決する。
 */
export function resolveVisibleSanctuaryComplexes({
  descriptors,
  bySpotId,
  natureFilter,
  selectedSpotId,
  hoveredSpotIds,
  pointerHoveredComplexId,
  allowAmbientAtmosphere,
  activeSpotIds,
  allowFocusEnclosures,
}: {
  descriptors: readonly SanctuaryComplexMapDescriptor[];
  bySpotId: ReadonlyMap<string, SpotSanctuaryResonance>;
  natureFilter: MapNatureFilter;
  selectedSpotId?: string;
  hoveredSpotIds?: readonly string[];
  pointerHoveredComplexId?: string | null;
  allowAmbientAtmosphere: boolean;
  activeSpotIds?: ReadonlySet<string>;
  allowFocusEnclosures: boolean;
}): VisibleSanctuaryComplexState {
  const focusedComplexIds = new Set<string>();
  if (pointerHoveredComplexId) {
    focusedComplexIds.add(pointerHoveredComplexId);
  }
  if (selectedSpotId) {
    const selectedComplexId = bySpotId.get(selectedSpotId)?.complex.complexId;
    if (selectedComplexId) focusedComplexIds.add(selectedComplexId);
  }
  if (hoveredSpotIds) {
    for (const id of hoveredSpotIds) {
      const hoveredComplexId = bySpotId.get(id)?.complex.complexId;
      if (hoveredComplexId) focusedComplexIds.add(hoveredComplexId);
    }
  }

  if (natureFilter === "complex_only") {
    return {
      mode: "all-complexes",
      descriptors,
      focusedComplexIds,
    };
  }

  if (allowAmbientAtmosphere) {
    const ambientDescriptors = activeSpotIds
      ? descriptors.filter(
          (d) =>
            d.memberSpotIds.some((id) => activeSpotIds.has(id)) ||
            focusedComplexIds.has(d.complexId),
        )
      : descriptors;
    if (ambientDescriptors.length === 0) {
      return {
        mode: "none",
        descriptors: [],
        focusedComplexIds: new Set(),
      };
    }
    return {
      mode: "ambient",
      descriptors: ambientDescriptors,
      focusedComplexIds,
    };
  }

  if (!allowFocusEnclosures || focusedComplexIds.size === 0) {
    return {
      mode: "none",
      descriptors: [],
      focusedComplexIds: new Set(),
    };
  }

  return {
    mode: "focused",
    descriptors: descriptors.filter((d) => focusedComplexIds.has(d.complexId)),
    focusedComplexIds,
  };
}

/**
 * 複合聖域の時代層・祈り層合算値から、等高線リング本数（1〜3重）と霞の濃度係数を決定論的に算出する。
 */
export function resolveSanctuaryVisualDepth(
  descriptor: Pick<SanctuaryComplexMapDescriptor, "landscapeEraCount" | "unionDevotionCount">,
  axis: "era" | "devotion",
): { contourCount: 1 | 2 | 3; mistIntensity: number } {
  const contourCount: 1 | 2 | 3 =
    axis === "devotion"
      ? descriptor.unionDevotionCount >= 5
        ? 3
        : descriptor.unionDevotionCount === 4
          ? 2
          : 1
      : descriptor.landscapeEraCount >= 4
        ? 3
        : descriptor.landscapeEraCount === 3
          ? 2
          : 1;
  const combined = descriptor.landscapeEraCount + descriptor.unionDevotionCount;
  const mistIntensity = Math.min(1, Math.max(0.55, (combined - 3) / 7));
  return { contourCount, mistIntensity };
}

/**
 * 結界ジオメトリ（circle / capsule / rounded-hull）を画面空間で外側へ均一に拡張する純粋関数。
 */
export function offsetSanctuaryEnclosure(
  geometry: SanctuaryEnclosureGeometry,
  expandPx: number,
): SanctuaryEnclosureGeometry {
  if (expandPx === 0) return geometry;
  switch (geometry.kind) {
    case "circle":
      return {
        ...geometry,
        radiusPx: geometry.radiusPx + expandPx,
      };
    case "capsule":
      return {
        ...geometry,
        radiusPx: geometry.radiusPx + expandPx,
      };
    case "rounded-hull": {
      const vertices = geometry.vertices.map((v) => {
        const dx = v.x - geometry.centroid.x;
        const dy = v.y - geometry.centroid.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1e-3) {
          return { x: v.x, y: v.y };
        }
        return {
          x: v.x + (dx / dist) * expandPx,
          y: v.y + (dy / dist) * expandPx,
        };
      });
      return {
        ...geometry,
        vertices,
      };
    }
  }
}

/**
 * 複合聖域の構成拠点座標を画面上の結界ジオメトリ（circle / capsule / rounded-hull）へ投影する。
 * ADR-0028 準拠: 非移動関係の `"line"`（折れ線）へ退行させず、2頂点以下・共線頂点群は常に面（capsule / circle）として返す。
 */
export function projectSanctuaryComplexEnclosure(
  descriptor: SanctuaryComplexMapDescriptor,
  projector: { project: (lngLat: [number, number]) => { x: number; y: number } },
  options: { minRadiusPx?: number; paddingPx?: number } = {},
): SanctuaryEnclosureGeometry | null {
  const minRadiusPx = options.minRadiusPx ?? 22;
  const paddingPx = options.paddingPx ?? 18;

  const memberPoints: ProjectedMemberPoint[] = [];
  for (const coord of descriptor.memberCoords) {
    const pt = projector.project([coord.longitude, coord.latitude]);
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    memberPoints.push({
      spotId: coord.spotId,
      x: pt.x,
      y: pt.y,
      isPrimary: coord.isPrimary,
    });
  }
  if (memberPoints.length === 0) return null;

  let maxDist = 0;
  let farA = memberPoints[0];
  let farB = memberPoints[0];
  for (let i = 0; i < memberPoints.length; i++) {
    for (let j = i + 1; j < memberPoints.length; j++) {
      const dist = Math.hypot(
        memberPoints[j].x - memberPoints[i].x,
        memberPoints[j].y - memberPoints[i].y,
      );
      if (dist > maxDist) {
        maxDist = dist;
        farA = memberPoints[i];
        farB = memberPoints[j];
      }
    }
  }

  if (memberPoints.length === 1 || maxDist < 12) {
    let sumX = 0;
    let sumY = 0;
    for (const pt of memberPoints) {
      sumX += pt.x;
      sumY += pt.y;
    }
    const cx = sumX / memberPoints.length;
    const cy = sumY / memberPoints.length;
    const radiusPx = Math.max(minRadiusPx, maxDist / 2 + paddingPx);
    return {
      kind: "circle",
      cx,
      cy,
      radiusPx,
      labelAnchor: { x: cx, y: cy - radiusPx - 10 },
      memberPoints,
    };
  }

  const hull = computeConvexHull(memberPoints.map((pt) => ({ x: pt.x, y: pt.y })));
  if (hull.length <= 2) {
    const midX = (farA.x + farB.x) / 2;
    const minY = Math.min(farA.y, farB.y);
    return {
      kind: "capsule",
      ax: farA.x,
      ay: farA.y,
      bx: farB.x,
      by: farB.y,
      radiusPx: paddingPx,
      labelAnchor: { x: midX, y: minY - paddingPx - 10 },
      memberPoints,
    };
  }

  let centroidX = 0;
  let centroidY = 0;
  for (const v of hull) {
    centroidX += v.x;
    centroidY += v.y;
  }
  const centroid: ScreenPoint = {
    x: centroidX / hull.length,
    y: centroidY / hull.length,
  };

  const expanded: ScreenPoint[] = hull.map((v) => {
    const dx = v.x - centroid.x;
    const dy = v.y - centroid.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-3) {
      return { x: v.x, y: v.y };
    }
    return {
      x: v.x + (dx / dist) * paddingPx,
      y: v.y + (dy / dist) * paddingPx,
    };
  });

  const minY = Math.min(...expanded.map((v) => v.y));
  return {
    kind: "rounded-hull",
    vertices: expanded,
    centroid,
    labelAnchor: { x: centroid.x, y: minY - 10 },
    memberPoints,
  };
}
