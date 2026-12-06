"use client";

import { memo, useMemo, useState } from "react";
import type { ReviewAtlasSpot, ReviewDataset } from "@/domain/review/types";
import {
  REGIONAL_COMPARISON_ENTRIES,
  SACRED_SITE_STRATIGRAPHY_PROFILES,
  SOURCE_TRADITION_COMPARISON_ENTRIES,
  resolveSpotStratigraphyProfile,
} from "@/domain/knowledge/stratigraphy-profiles";
import {
  CHRONOLOGICAL_STRATA,
  type StratumLayer,
  type SpotStratumMembership,
  type StratumResolutionContext,
} from "@/domain/review/stratum-types";
import {
  RegionalComparisonPanel,
  SourceTraditionComparisonPanel,
  StratigraphyProfileCard,
} from "./stratigraphy-profile-card";
import type { StratumPatternProjection } from "@/domain/review/stratum-patterns";
import {
  buildSurfaceHorizonIndex,
  type SurfaceHorizonIndex,
} from "@/domain/knowledge/surface-horizon";
import { StratumIndicatorDots } from "./stratigraphic-column-card";
import { StratumPatternPanel } from "./stratum-pattern-panel";
import { StratumEraStack } from "./stratum-era-stack";
import { DevotionPatternPanel } from "./devotion-pattern-panel";
import { StratumDualMatrixPanel } from "./stratum-dual-matrix-panel";
import { SurfaceHorizonPanel } from "./surface-horizon-panel";
import {
  DEVOTION_LAYERS,
  type DevotionPatternProjection,
  type DualMatrixFilter,
  type DualStratumMatrixProjection,
  type SpotDevotionMembership,
  type StratumAxis,
} from "@/domain/review/devotion-types";
import styles from "./atlas.module.css";
import stratumStyles from "./stratum-shared.module.css";
import localStyles from "./stratum-landscape-lens.module.css";

export const StratumLandscapeLens = memo(function StratumLandscapeLens({
  stratumAxis = "era",
  selectedStratumIds,
  selectedDevotionIds = [],
  spots,
  selectedSpotId,
  selectedSpotClaims = [],
  stratumMemberships,
  devotionMemberships,
  fullDevotionMemberships,
  patternProjection,
  devotionPatternProjection,
  dualMatrixProjection,
  dualMatrixFilter,
  onChangeDualMatrixFilter,
  onViewMatrixOnMap,
  surfaceHorizonIndex,
  stratumContext,
  onToggleStratum,
  onSelectOnlyStratum,
  onSelectAllStrata,
  onToggleDevotion,
  onSelectOnlyDevotion,
  onSelectAllDevotions,
  onSelectSpot,
  onClearSpot,
  hoveredSpotId,
  onHoverSpotIds,
}: {
  stratumAxis?: StratumAxis;
  selectedStratumIds: readonly string[];
  selectedDevotionIds?: readonly string[];
  spots: ReviewAtlasSpot[];
  selectedSpotId?: string;
  selectedSpotClaims?: ReviewDataset["claims"];
  stratumMemberships?: ReadonlyMap<string, SpotStratumMembership>;
  devotionMemberships?: ReadonlyMap<string, SpotDevotionMembership>;
  fullDevotionMemberships?: ReadonlyMap<string, SpotDevotionMembership>;
  patternProjection?: StratumPatternProjection;
  devotionPatternProjection?: DevotionPatternProjection;
  dualMatrixProjection?: DualStratumMatrixProjection;
  dualMatrixFilter?: DualMatrixFilter;
  onChangeDualMatrixFilter?: (filter: DualMatrixFilter) => void;
  onViewMatrixOnMap?: () => void;
  surfaceHorizonIndex?: SurfaceHorizonIndex;
  stratumContext?: StratumResolutionContext;
  onToggleStratum: (stratumId: string) => void;
  onSelectOnlyStratum: (stratumId: string) => void;
  onSelectAllStrata: () => void;
  onToggleDevotion?: (devotionId: string) => void;
  onSelectOnlyDevotion?: (devotionId: string) => void;
  onSelectAllDevotions?: () => void;
  onSelectSpot: (spotId: string) => void;
  onClearSpot?: () => void;
  hoveredSpotId?: string | null;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  // 手動選択された聖地7項目プロファイルID
  const [manualProfileId, setManualProfileId] = useState<string | undefined>(
    undefined,
  );
  // 最上部固定の分析タブ：重層・パターン("patterns") / 2軸マトリクス("matrix") / 表層対比("surface") / 地域6観点("regional") / 史料A・B・C("tradition")
  const [globalTab, setGlobalTab] = useState<
    "patterns" | "matrix" | "surface" | "regional" | "tradition"
  >("patterns");
  // 歴史の厚み・重層度フィルター（全層 / 5層 / 4層 / 3層 / 2層 / 1層）
  const [depthFilter, setDepthFilter] = useState<number | "all">("all");
  // 時代地層スタックの折りたたみ状態（デフォルトは閉じる）
  const [isStrataStackOpen, setIsStrataStackOpen] = useState(false);

  const resolvedSurfaceIndex = useMemo<SurfaceHorizonIndex>(() => {
    return surfaceHorizonIndex ?? buildSurfaceHorizonIndex(spots, stratumContext);
  }, [surfaceHorizonIndex, spots, stratumContext]);

  const selectedStrata = useMemo<readonly StratumLayer[]>(() => {
    const matched = CHRONOLOGICAL_STRATA.filter((s) =>
      selectedStratumIds.includes(s.id),
    );
    return matched.length > 0 ? matched : CHRONOLOGICAL_STRATA;
  }, [selectedStratumIds]);

  const isAllSelected = selectedStrata.length === CHRONOLOGICAL_STRATA.length;
  const singleStratum = selectedStrata.length === 1 ? selectedStrata[0] : null;
  const activeDevotionCount =
    selectedDevotionIds.length > 0 ? selectedDevotionIds.length : DEVOTION_LAYERS.length;

  const matchingSpots = useMemo(() => {
    const filtered = spots.filter((spot) => {
      if (stratumMemberships) {
        return (stratumMemberships.get(spot.id)?.strataCount ?? 0) >= 1;
      }
      return selectedStrata.some((s) => s.spotMatchers(spot, stratumContext));
    });
    // 重層度の高い順（5層→1層）、同層数内では観察記録（Claim）件数の多い順にソート
    return [...filtered].sort((a, b) => {
      const aCount = stratumMemberships?.get(a.id)?.strataCount ?? 1;
      const bCount = stratumMemberships?.get(b.id)?.strataCount ?? 1;
      if (bCount !== aCount) return bCount - aCount;
      const aClaims = a.claimIds?.length ?? 0;
      const bClaims = b.claimIds?.length ?? 0;
      if (bClaims !== aClaims) return bClaims - aClaims;
      return a.name.localeCompare(b.name, "ja");
    });
  }, [spots, selectedStrata, stratumMemberships, stratumContext]);

  // 重層度ごとのスポット分類（フィルターボタンの件数バッジ用）
  const spotsByStrataCount = useMemo(() => {
    const map = new Map<number, ReviewAtlasSpot[]>();
    for (let i = 1; i <= 5; i++) map.set(i, []);
    for (const spot of matchingSpots) {
      const count = stratumMemberships?.get(spot.id)?.strataCount ?? 1;
      const clamped = Math.max(1, Math.min(5, count));
      map.get(clamped)?.push(spot);
    }
    return map;
  }, [matchingSpots, stratumMemberships]);

  // 選択された重層度フィルター（5層〜1層）に応じた表示スポット一覧
  const displayedSpots = useMemo(() => {
    if (depthFilter === "all") return matchingSpots;
    return matchingSpots.filter((s) => {
      const count = stratumMemberships?.get(s.id)?.strataCount ?? 1;
      return count === depthFilter;
    });
  }, [matchingSpots, depthFilter, stratumMemberships]);

  const selectedSpot = useMemo(() => {
    return spots.find((spot) => spot.id === selectedSpotId);
  }, [spots, selectedSpotId]);

  const spotMatchedProfile = useMemo(() => {
    if (selectedSpot) {
      const profile = resolveSpotStratigraphyProfile(selectedSpot);
      if (profile) return profile;
    }
    return undefined;
  }, [selectedSpot]);

  const activeStratigraphyProfile = useMemo(() => {
    if (manualProfileId) {
      const manual = SACRED_SITE_STRATIGRAPHY_PROFILES.find(
        (profile) => profile.id === manualProfileId,
      );
      if (manual) return manual;
    }
    if (spotMatchedProfile) {
      return spotMatchedProfile;
    }
    for (const spot of matchingSpots) {
      const profile = resolveSpotStratigraphyProfile(spot);
      if (profile) return profile;
    }
    return SACRED_SITE_STRATIGRAPHY_PROFILES[0];
  }, [manualProfileId, spotMatchedProfile, matchingSpots]);

  return (
    <aside className={styles.stratumPanel} aria-label="祭祀景観の垂直地層断面">
      {/* ① TOP固定ヘッダー (Sticky Header: 軸表示 + 分析タブ) */}
      <div className={localStyles.stratumStickyHeader}>
        <div className={localStyles.stratumPanelHeaderTitle} style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
            <span>
              {stratumAxis === "devotion"
                ? "DEVOTION STRATA · 祈りの結晶断面"
                : "STRATIGRAPHY · 垂直地層断面"}
            </span>
            <span className={localStyles.stratumAxisBadge} data-axis={stratumAxis}>
              {stratumAxis === "devotion" ? "🕯️ 祈り層 P1–P5" : "⏳ 時代層 L1–L5"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 4 }}>
            <h2 style={{ margin: 0, fontSize: "15px" }}>
              {stratumAxis === "devotion" ? "祭祀景観の祈り層" : "祭祀景観の時代地層"}
            </h2>
            <div className={localStyles.stratumOrderIndicator}>
              {stratumAxis === "devotion"
                ? activeDevotionCount >= 5
                  ? "全5相 結晶表示"
                  : `${activeDevotionCount}相 抽出中`
                : isAllSelected
                  ? "全5層 重畳中"
                  : singleStratum
                    ? `第${singleStratum.order}層 露頭中`
                    : `${selectedStrata.length}層 重畳中`}
            </div>
          </div>
        </div>

        {/* TOP固定分析タブ */}
        <div
          className={localStyles.stratumAnalysisTabs}
          role="tablist"
          aria-label="地層分析ビュー切替"
          style={{ margin: 0 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={globalTab === "patterns"}
            data-active={globalTab === "patterns" ? "true" : undefined}
            onClick={() => setGlobalTab("patterns")}
          >
            {stratumAxis === "devotion" ? "🕯️ 祈りの結晶" : "🧬 重層・パターン"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={globalTab === "surface"}
            data-active={globalTab === "surface" ? "true" : undefined}
            onClick={() => setGlobalTab("surface")}
          >
            🔍 表層対比 ({resolvedSurfaceIndex.contrastPairs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={globalTab === "regional"}
            data-active={globalTab === "regional" ? "true" : undefined}
            onClick={() => setGlobalTab("regional")}
          >
            🌏 地域6観点 ({REGIONAL_COMPARISON_ENTRIES.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={globalTab === "tradition"}
            data-active={globalTab === "tradition" ? "true" : undefined}
            onClick={() => setGlobalTab("tradition")}
          >
            📜 史料A・B・C ({SOURCE_TRADITION_COMPARISON_ENTRIES.length})
          </button>
          <button
            type="button"
            role="tab"
            data-tab="matrix"
            aria-selected={globalTab === "matrix"}
            data-active={globalTab === "matrix" ? "true" : undefined}
            onClick={() => setGlobalTab("matrix")}
          >
            🧭 2軸マトリクス（時代×祈り 4象限）
          </button>
        </div>
      </div>

      {/* ② スクロール領域（画面遷移せず、ポチポチ見比べを維持） */}
      <div
        style={{ flex: 1, minHeight: 0, minWidth: 0, overflowY: "auto", paddingBottom: 24 }}
      >
        {globalTab === "matrix" && dualMatrixProjection ? (
          <StratumDualMatrixPanel
            projection={dualMatrixProjection}
            activeFilter={dualMatrixFilter}
            onChangeFilter={onChangeDualMatrixFilter}
            onViewOnMap={onViewMatrixOnMap}
            selectedSpotId={selectedSpotId}
            hoveredSpotId={hoveredSpotId}
            onPickSpot={onSelectSpot}
            onHoverSpotIds={onHoverSpotIds}
          />
        ) : null}

        {stratumAxis === "devotion" && globalTab === "patterns" && devotionPatternProjection ? (
          <DevotionPatternPanel
            projection={devotionPatternProjection}
            spots={spots}
            selectedDevotionIds={selectedDevotionIds}
            fullDevotionMemberships={fullDevotionMemberships}
            devotionMemberships={devotionMemberships}
            selectedSpotId={selectedSpotId}
            hoveredSpotId={hoveredSpotId}
            onToggleDevotion={onToggleDevotion ?? (() => {})}
            onSelectOnlyDevotion={onSelectOnlyDevotion ?? (() => {})}
            onSelectAllDevotions={onSelectAllDevotions ?? (() => {})}
            onPickSpot={onSelectSpot}
            onHoverSpotIds={onHoverSpotIds}
          />
        ) : null}

        {/* 時代地層スタック（時代層モード時に展開表示、マトリクス表示時は省略） */}
        {stratumAxis === "era" && globalTab !== "matrix" ? (
          <div
            className={localStyles.stratumAccordionBox}
            aria-label="時代地層スタック折りたたみ"
            style={{ margin: "10px 14px 0" }}
          >
            <button
              type="button"
              className={localStyles.stratumAccordionHeader}
              onClick={() => setIsStrataStackOpen((prev) => !prev)}
              aria-expanded={isStrataStackOpen}
            >
              <div className={localStyles.stratumAccordionHeaderLeft}>
                <span className={localStyles.stratumSummaryBadge}>
                  {isAllSelected
                    ? "全5層 重畳中"
                    : singleStratum
                      ? `第${singleStratum.order}層 抽出中`
                      : `${selectedStrata.length}層 選択中`}
                </span>
                <strong>時代地層スタック (L1 先史〜L5 近代)</strong>
                <span className={localStyles.stratumAccordionSubtext}>
                  {isAllSelected
                    ? "先史・古代・中世・近世・近代の全痕跡をオーバーレイ表示"
                    : selectedStrata.map((s) => s.eraName).join(" + ")}
                </span>
              </div>
              <span className={localStyles.stratumAccordionToggleText}>
                {isStrataStackOpen ? "▲ 閉じる" : "▼ 時代フィルタを展開"}
              </span>
            </button>
            {isStrataStackOpen ? (
              <StratumEraStack
                spots={spots}
                selectedStratumIds={selectedStratumIds}
                selectedStrata={selectedStrata}
                stratumContext={stratumContext}
                onToggleStratum={onToggleStratum}
                onSelectOnlyStratum={onSelectOnlyStratum}
                onSelectAllStrata={onSelectAllStrata}
              />
            ) : null}
          </div>
        ) : null}

        {/* タブ1（時代層）: 重層度・パターン */}
        {stratumAxis === "era" && globalTab === "patterns" ? (
          <div className={localStyles.stratumOutcrop}>
            {/* ① 重層パターン（聖域 / 考古基盤の2トラック・聖域の分業・重みC） */}
            {patternProjection ? (
              <StratumPatternPanel
                projection={patternProjection}
                selectedSpotId={selectedSpotId}
                hoveredSpotId={hoveredSpotId}
                onPickSpot={(spotId) => {
                  onSelectSpot(spotId);
                }}
                onHoverSpotIds={onHoverSpotIds}
              />
            ) : null}

            {/* ② 痕跡を宿す訪問スポット（重層度順） */}
            <section
              className={localStyles.stratumOutcropCard}
              style={{ margin: "10px 14px 0" }}
              aria-label="重層度順スポット一覧"
            >
              <div className={localStyles.stratumOutcropCardHeader}>
                <span>SPOT LIST · 痕跡を宿す訪問スポット</span>
                <strong>
                  {depthFilter === "all"
                    ? isAllSelected
                      ? `全5層のいずれかに合致する地点（${matchingSpots.length}箇所）`
                      : singleStratum
                        ? `第${singleStratum.order}層に合致する地点（${matchingSpots.length}箇所）`
                        : `選択中の${selectedStrata.length}層に合致する地点（${matchingSpots.length}箇所）`
                    : `${depthFilter}層の時代地層を宿す地点（${displayedSpots.length}箇所）`}
                </strong>
              </div>

              {/* 歴史の厚み・重層度クイックフィルターバー（SPOT LISTの直上に直結） */}
              <div
                className={localStyles.stratumDepthFilterBar}
                role="group"
                aria-label="歴史の厚み・重層度フィルター"
                style={{
                  padding: "4px 0 10px 0",
                  borderBottom: "1px solid rgba(213, 180, 109, 0.15)",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    color: "var(--muted)",
                    marginRight: 4,
                  }}
                >
                  厚み:
                </span>
                <button
                  type="button"
                  className={stratumStyles.stratumDepthFilterBtn}
                  data-active={depthFilter === "all" ? "true" : undefined}
                  onClick={() => setDepthFilter("all")}
                >
                  <span>すべて</span>
                  <strong>({matchingSpots.length})</strong>
                </button>
                {[5, 4, 3, 2, 1].map((depth) => {
                  const count = spotsByStrataCount.get(depth)?.length ?? 0;
                  return (
                    <button
                      key={depth}
                      type="button"
                      className={stratumStyles.stratumDepthFilterBtn}
                      data-active={depthFilter === depth ? "true" : undefined}
                      onClick={() => setDepthFilter(depth)}
                    >
                      <span>{depth === 5 ? "5層フル" : `${depth}層`}</span>
                      <strong>({count})</strong>
                    </button>
                  );
                })}
              </div>

              {displayedSpots.length > 0 ? (
                <div className={stratumStyles.stratumSpotChips}>
                  {displayedSpots.map((spot) => {
                    const isSelected = spot.id === selectedSpotId;
                    const membership = stratumMemberships?.get(spot.id);
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        className={stratumStyles.stratumSpotChip}
                        data-active={isSelected ? "true" : undefined}
                        data-hovered={hoveredSpotId === spot.id ? "true" : undefined}
                        data-multilayer={
                          (membership?.strataCount ?? 1) >= 2
                            ? "true"
                            : undefined
                        }
                        onClick={() => onSelectSpot(spot.id)}
                        onPointerEnter={(event) => {
                          if (event.pointerType && event.pointerType !== "mouse") return;
                          onHoverSpotIds?.([spot.id]);
                        }}
                        onPointerLeave={(event) => {
                          if (event.pointerType && event.pointerType !== "mouse") return;
                          onHoverSpotIds?.([]);
                        }}
                        title={`${spot.name} (${spot.region} / ${spot.kind})`}
                      >
                        <span className={stratumStyles.spotKindBadge}>
                          {spot.kind}
                        </span>
                        <strong>{spot.name}</strong>
                        {membership?.details ? (
                          <StratumIndicatorDots details={membership.details} />
                        ) : null}
                        {(spot.claimIds?.length ?? 0) > 0 ? (
                          <span
                            className={stratumStyles.stratumClaimCountBadge}
                            title={`観察記録（Claim）: ${spot.claimIds.length}件`}
                          >
                            {spot.claimIds.length}件
                          </span>
                        ) : null}
                        <small>{spot.region}</small>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className={stratumStyles.emptyNote}>
                  条件に合致する地点はありません。
                </p>
              )}
            </section>

            {/* ③ コンパクト化された主要聖地7項目プロファイル（アコーディオン＋セレクト） */}
            <details className={localStyles.stratumProfileSelectorBox}>
              <summary className={localStyles.stratumProfileSelectorHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      fontSize: "12px",
                      color: "var(--gold)",
                      fontWeight: 600,
                    }}
                  >
                    🏛️ 主要聖域7項目 祭祀史プロファイル (
                    {SACRED_SITE_STRATIGRAPHY_PROFILES.length}拠点)
                  </span>
                </div>
                <select
                  className={localStyles.stratumProfileSelect}
                  value={activeStratigraphyProfile?.id ?? ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    const targetId = e.target.value;
                    setManualProfileId(targetId);
                    const prof = SACRED_SITE_STRATIGRAPHY_PROFILES.find(
                      (p) => p.id === targetId,
                    );
                    if (prof) {
                      const matchingSpot = spots.find((spot) =>
                        prof.spotNames.some(
                          (name) =>
                            spot.name.includes(name) || name.includes(spot.name),
                        ),
                      );
                      if (matchingSpot) {
                        onSelectSpot(matchingSpot.id);
                      }
                    }
                  }}
                >
                  {SACRED_SITE_STRATIGRAPHY_PROFILES.map((prof) => (
                    <option key={prof.id} value={prof.id}>
                      {prof.spotNames[0]}
                    </option>
                  ))}
                </select>
              </summary>
              <div className={localStyles.stratumProfileSelectorContent}>
                {activeStratigraphyProfile ? (
                  <StratigraphyProfileCard
                    profile={activeStratigraphyProfile}
                  />
                ) : null}
              </div>
            </details>
          </div>
        ) : null}

        {/* タブ2: 表層対比（4象限・現在の地表面） */}
        {globalTab === "surface" ? (
          <div className={localStyles.stratumOutcrop}>
            <SurfaceHorizonPanel
              index={resolvedSurfaceIndex}
              stratumMemberships={stratumMemberships}
              selectedSpotId={selectedSpotId}
              hoveredSpotId={hoveredSpotId}
              onSelectSpot={onSelectSpot}
              onHoverSpotIds={onHoverSpotIds}
            />
          </div>
        ) : null}

        {/* タブ3: 地域6観点比較 */}
        {globalTab === "regional" ? (
          <div className={localStyles.stratumOutcrop}>
            <RegionalComparisonPanel
              entries={REGIONAL_COMPARISON_ENTRIES}
              spots={spots}
              selectedSpotId={selectedSpotId}
              hoveredSpotId={hoveredSpotId}
              onSelectSpot={onSelectSpot}
              onHoverSpotIds={onHoverSpotIds}
            />
          </div>
        ) : null}

        {/* タブ3: 史料A・B・C異伝比較 */}
        {globalTab === "tradition" ? (
          <div className={localStyles.stratumOutcrop}>
            <SourceTraditionComparisonPanel
              entries={SOURCE_TRADITION_COMPARISON_ENTRIES}
              spots={spots}
              selectedSpotId={selectedSpotId}
              hoveredSpotId={hoveredSpotId}
              onSelectSpot={onSelectSpot}
              onHoverSpotIds={onHoverSpotIds}
            />
          </div>
        ) : null}
      </div>
    </aside>
  );
});
