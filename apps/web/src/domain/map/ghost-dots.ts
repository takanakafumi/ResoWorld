import type { MapMarkerItem } from "./markers";
import type { SpotMapWeightTier } from "./sanctuary-map-overlay";

export const OVERVIEW_PILL_ZOOM_THRESHOLD = 10.2;

export type CanvasDotVariant = "ghost" | "overview";

export type MapMarkerPartitionMode = "overview" | "lens-topic" | "stratum";

export type MapViewportBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};

export type MarkerPartitionOptions = {
  /**
   * 探索モードの明示的な直和（原則 7 / 10 / 13: Make Illegal States Unrepresentable）。
   * - "stratum": 垂直地層モード。0層減衰・1層金縁・2〜5層同心円オーラと「N層」バッジを
   *   全ズーム域で忠実に表示するため、全可視マーカーをリッチな DOM ピンとして保持する。
   * - "lens-topic": LENS トピックモード。トピック外の非選択ゴースト地点（isGhost && !isActive）
   *   を muted Canvas ドットへオフロードする。
   * - "overview": 全体俯瞰モード。
   *   - zoom < OVERVIEW_PILL_ZOOM_THRESHOLD の広域俯瞰時は未選択・非強調の既訪地点を
   *     カテゴリ色の Canvas ドットとして一括描画し、HTML DOM マーカー数を激減させる。
   *   - zoom >= OVERVIEW_PILL_ZOOM_THRESHOLD の近接ズーム時は画面外（他県など）の
   *     オフスクリーン地点のみ Canvas 側へ逃がし、画面内の 10〜35 地点だけをリッチな HTML ピンにする。
   */
  mode: MapMarkerPartitionMode;
  zoom?: number;
  bounds?: MapViewportBounds | null;
  pillZoomThreshold?: number;
  viewportPaddingRatio?: number;
  promoteFilteredMarkers?: boolean;
};

/**
 * ワークスペースの探索状態からマーカー分離モードを決定論的に解決する単一正本（SSOT）。
 * `topicScope` の有無だけからモードを推測する暗黙分岐を禁止し、STRATUM と OVERVIEW を構造的に分離する。
 */
export function resolveMapMarkerPartitionMode({
  explorationMode,
  recognitionLens,
  hasTopicScope,
}: {
  explorationMode: "lens" | "stratum";
  recognitionLens: string;
  hasTopicScope: boolean;
}): MapMarkerPartitionMode {
  if (explorationMode === "stratum") return "stratum";
  if (hasTopicScope && recognitionLens !== "overview") return "lens-topic";
  return "overview";
}

export type GhostDotDescriptor = {
  id: string;
  targetId: string;
  label: string;
  latitude: number;
  longitude: number;
  color: string;
  variant: CanvasDotVariant;
  stratumCount?: number;
  hasViewshed?: boolean;
  weightTier?: SpotMapWeightTier;
  isComplexPrimary?: boolean;
  complexName?: string;
  complexMemberCount?: number;
  effectiveEraCount?: number;
  effectiveDevotionCount?: number;
};

export type ProjectedGhostDot = GhostDotDescriptor & {
  x: number;
  y: number;
  isHovered: boolean;
  isPointerHovered: boolean;
};

export type GhostDotProjector = {
  project: (lngLat: [number, number]) => { x: number; y: number };
};

export function isCoordinateInPaddedBounds(
  latitude: number,
  longitude: number,
  bounds: MapViewportBounds,
  paddingRatio = 0.2,
): boolean {
  const latSpan = Math.max(bounds.north - bounds.south, 0.01);
  const lngSpan = Math.max(bounds.east - bounds.west, 0.01);
  const latPad = latSpan * paddingRatio;
  const lngPad = lngSpan * paddingRatio;
  return (
    latitude >= bounds.south - latPad &&
    latitude <= bounds.north + latPad &&
    longitude >= bounds.west - lngPad &&
    longitude <= bounds.east + lngPad
  );
}

/**
 * Canvas ドットに 3D 視界リング＆バッジ（およびホバー時の "· 3D" 表記）を描画すべきかを判定する SSOT。
 * - LENS トピック外の背景ゴーストドット（variant === "ghost"）には描画しない。
 * - OVERVIEW 全体俯瞰の有効地点（variant === "overview"）かつツールバー「3D表示」ON のときのみ描画する。
 */
export function shouldShowGhostDotViewshedBadge(
  dot: Pick<GhostDotDescriptor, "variant" | "hasViewshed">,
  showViewshedBadges: boolean,
): boolean {
  return showViewshedBadges && dot.variant === "overview" && Boolean(dot.hasViewshed);
}

/**
 * 統合マーカー一覧を「HTML DOM マーカーとして描画するもの」と
 * 「軽量 2D Canvas オーバーレイへオフロードするドット」へ分離する（Issue #54・#55・STRATUM 回帰修正）。
 *
 * 1. STRATUM モード ("stratum"):
 *    - すべての可視マーカーを DOM として保持（0層減衰・2〜5層オーラ・N層バッジを一切欠落させない）。
 * 2. LENS トピックモード ("lens-topic"):
 *    - トピック外の非選択ゴースト地点（isGhost && !isActive）を muted Canvas ドットへ。
 * 3. OVERVIEW モード ("overview"):
 *    - 広域ズーム（zoom < 10.2）時は未選択・非強調・非産地強調の既訪地点をカテゴリ色 Canvas ドットへ。
 *    - 近接ズーム（zoom >= 10.2）時はビューポート外（＋20% 余白外）のオフスクリーン既訪地点を Canvas 側へ。
 *    - 選択中（isActive）・強調中（isHighlighted）・探索候補（suggestion）およびフィルタ適用時（promoteFilteredMarkers）は常にリッチな DOM ピンを維持。
 */
export function partitionUnifiedMarkers(
  markers: readonly MapMarkerItem[],
  options: MarkerPartitionOptions,
): {
  domMarkers: MapMarkerItem[];
  ghostDots: GhostDotDescriptor[];
} {
  const domMarkers: MapMarkerItem[] = [];
  const ghostDots: GhostDotDescriptor[] = [];

  switch (options.mode) {
    case "stratum": {
      for (const marker of markers) {
        domMarkers.push(marker);
      }
      return { domMarkers, ghostDots };
    }

    case "lens-topic": {
      for (const marker of markers) {
        if (marker.isVisible && marker.isGhost && !marker.isActive) {
          ghostDots.push({
            id: marker.id,
            targetId: marker.targetId,
            label: marker.label,
            latitude: marker.latitude,
            longitude: marker.longitude,
            color: marker.color,
            variant: "ghost",
            stratumCount: marker.stratumCount,
            hasViewshed: false,
          });
          continue;
        }
        domMarkers.push(marker);
      }
      return { domMarkers, ghostDots };
    }

    case "overview": {
      const zoomThreshold = options.pillZoomThreshold ?? OVERVIEW_PILL_ZOOM_THRESHOLD;
      const paddingRatio = options.viewportPaddingRatio ?? 0.2;
      const hasZoom = typeof options.zoom === "number" && Number.isFinite(options.zoom);
      const isWideZoom = hasZoom && (options.zoom as number) < zoomThreshold;
      const bounds = options.bounds ?? null;

      for (const marker of markers) {
        if (marker.isVisible && marker.isGhost && !marker.isActive) {
          ghostDots.push({
            id: marker.id,
            targetId: marker.targetId,
            label: marker.label,
            latitude: marker.latitude,
            longitude: marker.longitude,
            color: marker.color,
            variant: "ghost",
            stratumCount: marker.stratumCount,
            hasViewshed: false,
          });
          continue;
        }

        if (
          marker.isVisible &&
          marker.kind === "visited" &&
          !marker.isActive &&
          !marker.isHighlighted &&
          !marker.isProvenanceOrigin &&
          !options.promoteFilteredMarkers
        ) {
          const isOffscreenAtCloseZoom =
            !isWideZoom &&
            bounds !== null &&
            !isCoordinateInPaddedBounds(marker.latitude, marker.longitude, bounds, paddingRatio);

          if (isWideZoom || isOffscreenAtCloseZoom) {
            ghostDots.push({
              id: marker.id,
              targetId: marker.targetId,
              label: marker.label,
              latitude: marker.latitude,
              longitude: marker.longitude,
              color: marker.color,
              variant: "overview",
              stratumCount: marker.stratumCount,
              hasViewshed: marker.hasViewshed,
              weightTier: marker.weightTier,
              isComplexPrimary: marker.isComplexPrimary,
              complexName: marker.complexName,
              complexMemberCount: marker.complexMemberCount,
              effectiveEraCount: marker.effectiveEraCount,
              effectiveDevotionCount: marker.effectiveDevotionCount,
            });
            continue;
          }
        }

        domMarkers.push(marker);
      }
      return { domMarkers, ghostDots };
    }

    default: {
      const _exhaustive: never = options.mode;
      throw new Error(`Unsupported map marker partition mode: ${String(_exhaustive)}`);
    }
  }
}

export function projectGhostDotsToScreen(
  ghostDots: readonly GhostDotDescriptor[],
  projector: GhostDotProjector,
  hoveredIds?: ReadonlySet<string>,
  pointerHoveredId?: string | null,
): ProjectedGhostDot[] {
  const result: ProjectedGhostDot[] = [];
  for (const dot of ghostDots) {
    const pt = projector.project([dot.longitude, dot.latitude]);
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    const isPointerHovered = pointerHoveredId === dot.id;
    const isHovered =
      isPointerHovered ||
      Boolean(
        hoveredIds &&
          (hoveredIds.has(dot.id) ||
            hoveredIds.has(dot.targetId) ||
            hoveredIds.has(dot.label)),
      );
    result.push({
      ...dot,
      x: pt.x,
      y: pt.y,
      isHovered,
      isPointerHovered,
    });
  }
  return result;
}

/**
 * クリック／ホバー座標からヒット半径内の最寄り Canvas ドットを返す（スクリーン空間距離判定）。
 */
export function findNearestGhostDotAtPoint(
  projectedDots: readonly ProjectedGhostDot[],
  point: { x: number; y: number },
  hitRadiusPx = 14,
): ProjectedGhostDot | null {
  const maxDistSq = hitRadiusPx * hitRadiusPx;
  let best: ProjectedGhostDot | null = null;
  let bestDistSq = maxDistSq;

  for (const dot of projectedDots) {
    const dx = dot.x - point.x;
    const dy = dot.y - point.y;
    const distSq = dx * dx + dy * dy;
    if (distSq <= bestDistSq) {
      bestDistSq = distSq;
      best = dot;
    }
  }

  return best;
}
