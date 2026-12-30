"use client";

import { useCallback, useMemo, useState } from "react";

import {
  buildSurfaceHorizonIndex,
  type SurfaceHorizonIndex,
} from "@/domain/knowledge/surface-horizon";
import type { Claim } from "@/domain/knowledge/schema";
import {
  buildStratumPatternProjection,
  type StratumPatternProjection,
} from "@/domain/review/stratum-patterns";
import {
  CHRONOLOGICAL_STRATA,
  buildClaimsByIdMap,
  getSpotStratumMemberships,
  type SpotStratumMembership,
  type StratumResolutionContext,
} from "@/domain/review/stratum-types";
import {
  DEVOTION_LAYERS,
  buildDevotionPatternProjection,
  buildDualStratumMatrixProjection,
  buildSanctuaryComplexResonanceIndex,
  getSpotDevotionMemberships,
  resolveDualMatrixFilterMeta,
  type DevotionPatternProjection,
  type DualMatrixFilter,
  type DualMatrixFilterMeta,
  type DualStratumMatrixProjection,
  type SanctuaryComplexResonanceIndex,
  type SpotDevotionMembership,
  type StratumAxis,
} from "@/domain/review/devotion-types";
import {
  buildSanctuaryComplexMapDescriptors,
  buildSpotMapWeightIndex,
  type SanctuaryComplexMapDescriptor,
  type SpotMapWeightInfo,
} from "@/domain/map/sanctuary-map-overlay";
import type { ReviewAtlasConnection, ReviewAtlasSpot } from "@/domain/review/types";

const MATRIX_LABEL_HIGHLIGHT_LIMIT = 16;

export function useAtlasStratumState({
  explorationMode,
  claims,
  spots,
  connections,
}: {
  explorationMode: "lens" | "stratum";
  claims: readonly Claim[] | undefined;
  spots: readonly ReviewAtlasSpot[];
  connections: readonly ReviewAtlasConnection[];
}) {
  const [stratumAxis, setStratumAxis] = useState<StratumAxis>("era");
  const [selectedStratumIds, setSelectedStratumIds] = useState<string[]>(() =>
    CHRONOLOGICAL_STRATA.map((s) => s.id),
  );
  const [selectedDevotionIds, setSelectedDevotionIds] = useState<string[]>(() =>
    DEVOTION_LAYERS.map((l) => l.id),
  );
  const [dualMatrixFilter, setDualMatrixFilter] = useState<DualMatrixFilter>({ kind: "all" });

  const clearDualMatrixFilter = useCallback(() => {
    setDualMatrixFilter({ kind: "all" });
  }, []);

  const stratumContext = useMemo<StratumResolutionContext>(() => {
    return {
      claimsById: buildClaimsByIdMap(claims),
      connections,
    };
  }, [claims, connections]);

  const selectedStrata = useMemo(() => {
    const matched = CHRONOLOGICAL_STRATA.filter((s) => selectedStratumIds.includes(s.id));
    return matched.length > 0 ? matched : CHRONOLOGICAL_STRATA;
  }, [selectedStratumIds]);

  const fullEraMemberships = useMemo<Map<string, SpotStratumMembership>>(() => {
    return getSpotStratumMemberships(spots, CHRONOLOGICAL_STRATA, stratumContext);
  }, [spots, stratumContext]);

  const spotStratumMemberships = useMemo<Map<string, SpotStratumMembership>>(() => {
    if (selectedStrata.length === CHRONOLOGICAL_STRATA.length) {
      return fullEraMemberships;
    }
    return getSpotStratumMemberships(spots, selectedStrata, stratumContext);
  }, [spots, selectedStrata, stratumContext, fullEraMemberships]);

  // 重層パターンは構造全体の性質のため、地層フィルタに依存しない全層分の所属から事前実体化する
  const stratumPatternProjection = useMemo<StratumPatternProjection | undefined>(() => {
    if (explorationMode !== "stratum") return undefined;
    return buildStratumPatternProjection(spots, fullEraMemberships);
  }, [explorationMode, spots, fullEraMemberships]);

  const selectedDevotions = useMemo(() => {
    const matched = DEVOTION_LAYERS.filter((l) => selectedDevotionIds.includes(l.id));
    return matched.length > 0 ? matched : DEVOTION_LAYERS;
  }, [selectedDevotionIds]);

  const fullDevotionMemberships = useMemo<Map<string, SpotDevotionMembership>>(() => {
    return getSpotDevotionMemberships(spots, DEVOTION_LAYERS, stratumContext, fullEraMemberships);
  }, [spots, stratumContext, fullEraMemberships]);

  const spotDevotionMemberships = useMemo<Map<string, SpotDevotionMembership>>(() => {
    if (selectedDevotions.length === DEVOTION_LAYERS.length) {
      return fullDevotionMemberships;
    }
    return getSpotDevotionMemberships(spots, selectedDevotions, stratumContext, fullEraMemberships);
  }, [spots, selectedDevotions, stratumContext, fullEraMemberships, fullDevotionMemberships]);

  const devotionPatternProjection = useMemo<DevotionPatternProjection | undefined>(() => {
    if (explorationMode !== "stratum") return undefined;
    return buildDevotionPatternProjection(spots, fullDevotionMemberships, fullEraMemberships);
  }, [explorationMode, spots, fullDevotionMemberships, fullEraMemberships]);

  const dualMatrixProjection = useMemo<DualStratumMatrixProjection | undefined>(() => {
    if (explorationMode !== "stratum") return undefined;
    return buildDualStratumMatrixProjection(spots, fullEraMemberships, fullDevotionMemberships);
  }, [explorationMode, spots, fullEraMemberships, fullDevotionMemberships]);

  const sanctuaryResonanceIndex = useMemo<SanctuaryComplexResonanceIndex>(() => {
    return buildSanctuaryComplexResonanceIndex(spots, fullEraMemberships, fullDevotionMemberships);
  }, [spots, fullEraMemberships, fullDevotionMemberships]);

  const spotMapWeightBySpotId = useMemo<ReadonlyMap<string, SpotMapWeightInfo>>(() => {
    return buildSpotMapWeightIndex(
      spots,
      fullEraMemberships,
      fullDevotionMemberships,
      sanctuaryResonanceIndex,
    );
  }, [spots, fullEraMemberships, fullDevotionMemberships, sanctuaryResonanceIndex]);

  const sanctuaryComplexMapDescriptors = useMemo<readonly SanctuaryComplexMapDescriptor[]>(() => {
    return buildSanctuaryComplexMapDescriptors(spots, sanctuaryResonanceIndex);
  }, [spots, sanctuaryResonanceIndex]);

  const activeDualMatrixFilterMeta = useMemo<DualMatrixFilterMeta | undefined>(() => {
    if (explorationMode !== "stratum") return undefined;
    return resolveDualMatrixFilterMeta(dualMatrixProjection, dualMatrixFilter);
  }, [explorationMode, dualMatrixProjection, dualMatrixFilter]);

  // 4象限「表層動態 (Surface Horizon)」を事前実体化し、インスペクター・対比パネル双方で O(1) 参照する（ADR-0021）
  const surfaceHorizonIndex = useMemo<SurfaceHorizonIndex>(() => {
    return buildSurfaceHorizonIndex(spots, stratumContext);
  }, [spots, stratumContext]);

  const stratumCountBySpotId = useMemo<ReadonlyMap<string, number> | undefined>(() => {
    if (explorationMode !== "stratum") return undefined;
    const map = new Map<string, number>();
    if (activeDualMatrixFilterMeta) {
      for (const spotId of activeDualMatrixFilterMeta.spotIds) {
        const realCount =
          stratumAxis === "devotion"
            ? (fullDevotionMemberships.get(spotId)?.devotionCount ?? 0)
            : (fullEraMemberships.get(spotId)?.strataCount ?? 0);
        // 0層/0相セル抽出時でも対象ピンを鮮明に残しつつ、偽の多層バッジ（>=2）は生成しない
        map.set(spotId, Math.max(1, realCount));
      }
      return map;
    }
    if (stratumAxis === "devotion") {
      for (const [spotId, membership] of spotDevotionMemberships) {
        if (membership.devotionCount >= 1) {
          map.set(spotId, membership.devotionCount);
        }
      }
      return map;
    }
    for (const [spotId, membership] of spotStratumMemberships) {
      if (membership.strataCount >= 1) {
        map.set(spotId, membership.strataCount);
      }
    }
    return map;
  }, [
    explorationMode,
    activeDualMatrixFilterMeta,
    stratumAxis,
    fullDevotionMemberships,
    fullEraMemberships,
    spotDevotionMemberships,
    spotStratumMemberships,
  ]);

  const stratumMatchingSpotIds = useMemo(() => {
    if (activeDualMatrixFilterMeta) {
      return activeDualMatrixFilterMeta.spotIds.length <= MATRIX_LABEL_HIGHLIGHT_LIMIT
        ? [...activeDualMatrixFilterMeta.spotIds]
        : [];
    }
    if (stratumAxis === "devotion") {
      if (selectedDevotions.length !== 1) return [];
      return spots
        .filter((spot) => (spotDevotionMemberships.get(spot.id)?.devotionCount ?? 0) >= 1)
        .map((s) => s.id);
    }
    if (selectedStrata.length !== 1) return [];
    return spots
      .filter((spot) => (spotStratumMemberships.get(spot.id)?.strataCount ?? 0) >= 1)
      .map((s) => s.id);
  }, [
    activeDualMatrixFilterMeta,
    spots,
    stratumAxis,
    spotDevotionMemberships,
    selectedDevotions.length,
    spotStratumMemberships,
    selectedStrata.length,
  ]);

  const handleToggleStratum = useCallback((stratumId: string) => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedStratumIds((prev) => {
      const exists = prev.includes(stratumId);
      if (exists) {
        const next = prev.filter((id) => id !== stratumId);
        return next.length > 0 ? next : CHRONOLOGICAL_STRATA.map((s) => s.id);
      }
      return [...prev, stratumId];
    });
  }, []);

  const handleSelectOnlyStratum = useCallback((stratumId: string) => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedStratumIds((prev) => {
      if (prev.length === 1 && prev[0] === stratumId) {
        return CHRONOLOGICAL_STRATA.map((s) => s.id);
      }
      return [stratumId];
    });
  }, []);

  const handleSelectAllStrata = useCallback(() => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedStratumIds(CHRONOLOGICAL_STRATA.map((s) => s.id));
  }, []);

  const handleToggleDevotion = useCallback((devotionId: string) => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedDevotionIds((prev) => {
      const exists = prev.includes(devotionId);
      if (exists) {
        const next = prev.filter((id) => id !== devotionId);
        return next.length > 0 ? next : DEVOTION_LAYERS.map((l) => l.id);
      }
      return [...prev, devotionId];
    });
  }, []);

  const handleSelectOnlyDevotion = useCallback((devotionId: string) => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedDevotionIds((prev) => {
      if (prev.length === 1 && prev[0] === devotionId) {
        return DEVOTION_LAYERS.map((l) => l.id);
      }
      return [devotionId];
    });
  }, []);

  const handleSelectAllDevotions = useCallback(() => {
    setDualMatrixFilter({ kind: "all" });
    setSelectedDevotionIds(DEVOTION_LAYERS.map((l) => l.id));
  }, []);

  return {
    stratumAxis,
    setStratumAxis,
    selectedStratumIds,
    stratumContext,
    selectedStrata,
    spotStratumMemberships,
    stratumPatternProjection,
    selectedDevotionIds,
    selectedDevotions,
    fullDevotionMemberships,
    spotDevotionMemberships,
    devotionPatternProjection,
    dualMatrixProjection,
    dualMatrixFilter,
    setDualMatrixFilter,
    clearDualMatrixFilter,
    activeDualMatrixFilterMeta,
    sanctuaryResonanceIndex,
    spotMapWeightBySpotId,
    sanctuaryComplexMapDescriptors,
    surfaceHorizonIndex,
    stratumCountBySpotId,
    stratumMatchingSpotIds,
    handleToggleStratum,
    handleSelectOnlyStratum,
    handleSelectAllStrata,
    handleToggleDevotion,
    handleSelectOnlyDevotion,
    handleSelectAllDevotions,
  };
}
