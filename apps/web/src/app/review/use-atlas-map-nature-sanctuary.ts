"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";

import {
  resolveVisibleSanctuaryComplexes,
  type SanctuaryComplexMapDescriptor,
  type SpotMapWeightInfo,
} from "@/domain/map/sanctuary-map-overlay";
import {
  resolveSpotEpistemicNature,
  spotMatchesNatureFilter,
  type MapNatureFilter,
} from "@/domain/map/spot-presentation";
import { hasViewshedForSpot } from "@/domain/paleo-viewshed";
import type {
  SanctuaryComplexResonanceIndex,
  SpotSanctuaryResonance,
  StratumAxis,
} from "@/domain/review/devotion-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";

import { useSanctuaryComplexOverlay } from "./use-sanctuary-complex-overlay";

const EMPTY_SANCTUARY_RESONANCE_MAP: ReadonlyMap<string, SpotSanctuaryResonance> = new Map();

export function useAtlasMapNatureAndSanctuary({
  map,
  mapRevision,
  spots,
  natureFilterProp,
  onNatureFilterChangeProp,
  spotWeightBySpotId,
  sanctuaryResonanceIndex,
  sanctuaryComplexMapDescriptors,
  selectedSpotId,
  hoveredSpotIds,
  explorationMode,
  stratumAxis = "era",
  stratumCountBySpotId,
  recognitionLens,
  onHoverSpotRef,
}: {
  map: MapLibreMap | null;
  mapRevision: number;
  spots: ReviewAtlasSpot[];
  natureFilterProp?: MapNatureFilter;
  onNatureFilterChangeProp?: (filter: MapNatureFilter) => void;
  spotWeightBySpotId?: ReadonlyMap<string, SpotMapWeightInfo>;
  sanctuaryResonanceIndex?: SanctuaryComplexResonanceIndex;
  sanctuaryComplexMapDescriptors?: readonly SanctuaryComplexMapDescriptor[];
  selectedSpotId: string;
  hoveredSpotIds?: readonly string[];
  explorationMode: "lens" | "stratum";
  stratumAxis?: StratumAxis;
  stratumCountBySpotId?: ReadonlyMap<string, number>;
  recognitionLens: string;
  onHoverSpotRef: React.MutableRefObject<((spotId: string | null) => void) | undefined>;
}) {
  const [internalNatureFilter, setInternalNatureFilter] = useState<MapNatureFilter>("all");
  const natureFilter = natureFilterProp ?? internalNatureFilter;
  const handleNatureFilterChange = useCallback(
    (filter: MapNatureFilter) => {
      setInternalNatureFilter(filter);
      onNatureFilterChangeProp?.(filter);
    },
    [onNatureFilterChangeProp],
  );

  const [pointerHoveredComplexId, setPointerHoveredComplexId] = useState<string | null>(null);
  const sanctuaryResonanceIndexRef = useRef(sanctuaryResonanceIndex);
  sanctuaryResonanceIndexRef.current = sanctuaryResonanceIndex;

  const natureCounts = useMemo(() => {
    const all = spots.length;
    let weighted_core = 0;
    let complex_only = 0;
    let ancient_confirmed = 0;
    let museums_only = 0;
    let candidates_only = 0;
    let viewshed_only = 0;

    for (const spot of spots) {
      const nature = resolveSpotEpistemicNature(spot);
      const weightInfo = spotWeightBySpotId?.get(spot.id);
      const hasViewshed = hasViewshedForSpot(spot.id);
      const ctx = {
        hasViewshed,
        weightTier: weightInfo?.tier,
        isInSanctuaryComplex: Boolean(weightInfo?.complexId),
      };
      if (spotMatchesNatureFilter(nature, "weighted_core", ctx)) weighted_core++;
      if (spotMatchesNatureFilter(nature, "complex_only", ctx)) complex_only++;
      if (spotMatchesNatureFilter(nature, "ancient_confirmed", ctx)) ancient_confirmed++;
      if (spotMatchesNatureFilter(nature, "museums_only", ctx)) museums_only++;
      if (spotMatchesNatureFilter(nature, "candidates_only", ctx)) candidates_only++;
      if (hasViewshed) viewshed_only++;
    }

    return {
      all,
      weighted_core,
      complex_only,
      complex_count: sanctuaryComplexMapDescriptors?.length ?? 0,
      ancient_confirmed,
      museums_only,
      candidates_only,
      viewshed_only,
    };
  }, [spots, spotWeightBySpotId, sanctuaryComplexMapDescriptors]);

  const updatePointerHoveredComplex = useCallback((spotId: string | null) => {
    const nextComplexId = spotId
      ? (sanctuaryResonanceIndexRef.current?.bySpotId.get(spotId)?.complex.complexId ?? null)
      : null;
    setPointerHoveredComplexId((prev) => (prev === nextComplexId ? prev : nextComplexId));
  }, []);

  const clearPointerHoveredComplex = useCallback(() => {
    setPointerHoveredComplexId(null);
  }, []);

  const handleMapPointerHoverSpot = useCallback(
    (spotId: string | null) => {
      updatePointerHoveredComplex(spotId);
      onHoverSpotRef.current?.(spotId);
    },
    [onHoverSpotRef, updatePointerHoveredComplex],
  );
  const handleMapPointerHoverSpotRef = useRef<((spotId: string | null) => void) | undefined>(
    handleMapPointerHoverSpot,
  );
  handleMapPointerHoverSpotRef.current = handleMapPointerHoverSpot;

  const allowAmbientAtmosphere =
    explorationMode === "stratum" &&
    (natureFilter === "all" ||
      natureFilter === "weighted_core" ||
      natureFilter === "ancient_confirmed");

  const ambientActiveSpotIds = useMemo<ReadonlySet<string> | undefined>(() => {
    if (!allowAmbientAtmosphere) return undefined;
    const active = new Set<string>();
    for (const spot of spots) {
      if (stratumCountBySpotId && (stratumCountBySpotId.get(spot.id) ?? 0) < 1) {
        continue;
      }
      if (natureFilter !== "all") {
        const nature = resolveSpotEpistemicNature(spot);
        const weightInfo = spotWeightBySpotId?.get(spot.id);
        const matches = spotMatchesNatureFilter(nature, natureFilter, {
          hasViewshed: hasViewshedForSpot(spot.id),
          weightTier: weightInfo?.tier,
          isInSanctuaryComplex: Boolean(weightInfo?.complexId),
        });
        if (!matches) continue;
      }
      active.add(spot.id);
    }
    return active;
  }, [allowAmbientAtmosphere, spots, stratumCountBySpotId, natureFilter, spotWeightBySpotId]);

  const sanctuaryComplexCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sanctuaryOverlayState = useMemo(
    () =>
      resolveVisibleSanctuaryComplexes({
        descriptors: sanctuaryComplexMapDescriptors ?? [],
        bySpotId: sanctuaryResonanceIndex?.bySpotId ?? EMPTY_SANCTUARY_RESONANCE_MAP,
        natureFilter,
        selectedSpotId,
        hoveredSpotIds,
        pointerHoveredComplexId,
        allowAmbientAtmosphere,
        activeSpotIds: ambientActiveSpotIds,
        allowFocusEnclosures:
          explorationMode === "stratum" ||
          recognitionLens === "overview" ||
          natureFilter === "complex_only",
      }),
    [
      sanctuaryComplexMapDescriptors,
      sanctuaryResonanceIndex,
      natureFilter,
      selectedSpotId,
      hoveredSpotIds,
      pointerHoveredComplexId,
      allowAmbientAtmosphere,
      ambientActiveSpotIds,
      explorationMode,
      recognitionLens,
    ],
  );

  useSanctuaryComplexOverlay({
    map,
    mapRevision,
    canvasRef: sanctuaryComplexCanvasRef,
    overlayState: sanctuaryOverlayState,
    paletteAxis: explorationMode === "stratum" ? stratumAxis : "era",
  });

  return {
    natureFilter,
    handleNatureFilterChange,
    natureCounts,
    updatePointerHoveredComplex,
    clearPointerHoveredComplex,
    handleMapPointerHoverSpotRef,
    sanctuaryComplexCanvasRef,
    sanctuaryOverlayState,
  };
}
