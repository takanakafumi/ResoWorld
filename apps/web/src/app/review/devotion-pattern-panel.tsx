"use client";

import { memo, useState } from "react";
import {
  DEVOTION_LAYERS,
  type DevotionPatternProjection,
  type DevotionPatternSpot,
  type SpotDevotionMembership,
} from "@/domain/review/devotion-types";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import { DevotionIndicatorDots } from "./devotion-column-section";
import sharedStyles from "./stratum-shared.module.css";
import eraStackStyles from "./stratum-landscape-lens.module.css";
import localStyles from "./devotion-pattern-panel.module.css";

/**
 * 祈り層（P1〜P5）モード時の右パネル本体。
 * 事前実体化済みの projection を O(1) で描画する（ADR-0021 / ADR-0032）。
 */
export const DevotionPatternPanel = memo(function DevotionPatternPanel({
  projection,
  selectedDevotionIds,
  fullDevotionMemberships,
  devotionMemberships,
  selectedSpotId,
  hoveredSpotId,
  onToggleDevotion,
  onSelectOnlyDevotion,
  onSelectAllDevotions,
  onPickSpot,
  onHoverSpotIds,
}: {
  projection: DevotionPatternProjection;
  spots: readonly ReviewAtlasSpot[];
  selectedDevotionIds: readonly string[];
  fullDevotionMemberships?: ReadonlyMap<string, SpotDevotionMembership>;
  devotionMemberships?: ReadonlyMap<string, SpotDevotionMembership>;
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onToggleDevotion: (devotionId: string) => void;
  onSelectOnlyDevotion: (devotionId: string) => void;
  onSelectAllDevotions: () => void;
  onPickSpot: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  const [isStackOpen, setIsStackOpen] = useState(false);

  const selectedLayers = DEVOTION_LAYERS.filter((l) => selectedDevotionIds.includes(l.id));
  const activeLayers = selectedLayers.length > 0 ? selectedLayers : DEVOTION_LAYERS;
  const isAllSelected = activeLayers.length === DEVOTION_LAYERS.length;
  const singleLayer = activeLayers.length === 1 ? activeLayers[0] : null;
  const phaseStack = [...DEVOTION_LAYERS].reverse();

  const phaseCountsByCode = new Map<string, number>();
  if (fullDevotionMemberships) {
    for (const m of fullDevotionMemberships.values()) {
      for (const layer of m.layers) {
        phaseCountsByCode.set(layer.code, (phaseCountsByCode.get(layer.code) ?? 0) + 1);
      }
    }
  }

  const renderSpotChip = (
    entry: DevotionPatternSpot,
    extraTag?: React.ReactNode,
  ) => {
    const activeMembership = devotionMemberships?.get(entry.spot.id) ?? entry.membership;
    return (
      <button
        key={entry.spot.id}
        type="button"
        className={sharedStyles.stratumSpotChip}
        data-active={entry.spot.id === selectedSpotId ? "true" : undefined}
        data-hovered={hoveredSpotId === entry.spot.id ? "true" : undefined}
        data-multilayer={activeMembership.devotionCount >= 2 ? "true" : undefined}
        onClick={() => onPickSpot(entry.spot.id)}
        onPointerEnter={(event) => {
          if (event.pointerType && event.pointerType !== "mouse") return;
          onHoverSpotIds?.([entry.spot.id]);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType && event.pointerType !== "mouse") return;
          onHoverSpotIds?.([]);
        }}
        title={`${entry.spot.name} (${entry.spot.region} / ${entry.spot.kind})`}
      >
        <span className={sharedStyles.spotKindBadge}>{entry.spot.kind}</span>
        <strong>{entry.spot.name}</strong>
        <DevotionIndicatorDots details={entry.membership.details} />
        {extraTag}
        <small>{entry.spot.region}</small>
      </button>
    );
  };

  return (
    <div className={localStyles.devotionPanel}>
      {/* 祈り層スタック（P1〜P5 フィルタアコーディオン） */}
      <div className={localStyles.devotionStackAccordion}>
        <button
          type="button"
          className={localStyles.devotionStackTrigger}
          onClick={() => setIsStackOpen((prev) => !prev)}
          aria-expanded={isStackOpen}
        >
          <div className={localStyles.devotionStackTriggerLeft}>
            <span className={localStyles.devotionStackBadge}>
              {isAllSelected
                ? "全5相 結晶表示中"
                : singleLayer
                  ? `P${singleLayer.order} ${singleLayer.shortLabel}`
                  : `${activeLayers.length}相 選択中`}
            </span>
            <strong>祈り層スタック (P1 自然・依代 〜 P5 物語・記憶)</strong>
          </div>
          <span className={localStyles.devotionStackToggleText}>
            {isStackOpen ? "▲ 閉じる" : "▼ 祈りの相を展開"}
          </span>
        </button>

        {isStackOpen ? (
          <div className={localStyles.devotionPhaseStack} role="group" aria-label="祈り層フィルタ">
            <div className={eraStackStyles.stratumFilterToolbar}>
              <span className={eraStackStyles.stratumFilterHint}>相をクリックでON/OFF切替</span>
              <button
                type="button"
                className={eraStackStyles.stratumResetAllBtn}
                data-active={isAllSelected ? "true" : undefined}
                onClick={onSelectAllDevotions}
              >
                {isAllSelected ? "✓ 全5相 重畳表示中" : "🕯️ 全5相を重ねて表示"}
              </button>
            </div>
            {phaseStack.map((layer) => {
              const isActive = selectedDevotionIds.includes(layer.id);
              const isSolo = singleLayer?.id === layer.id;
              const count = phaseCountsByCode.get(layer.code) ?? 0;
              return (
                <div
                  key={layer.id}
                  className={localStyles.devotionPhaseCard}
                  data-active={isActive ? "true" : undefined}
                >
                  <div className={localStyles.devotionPhaseHeader}>
                    <button
                      type="button"
                      className={localStyles.devotionPhaseToggleBtn}
                      aria-pressed={isActive}
                      onClick={() => onToggleDevotion(layer.id)}
                    >
                      <span
                        className={eraStackStyles.stratumSliceCheck}
                        data-checked={isActive ? "true" : undefined}
                      >
                        {isActive ? "✓" : ""}
                      </span>
                      <span className={localStyles.devotionPhaseOrder}>
                        {layer.icon} P{layer.order}
                      </span>
                      <span className={localStyles.devotionPhaseTitle}>{layer.title}</span>
                    </button>
                    <div className={eraStackStyles.stratumSliceHeaderRight}>
                      <button
                        type="button"
                        className={eraStackStyles.stratumSliceSoloBtn}
                        data-solo={isSolo ? "true" : undefined}
                        onClick={() => onSelectOnlyDevotion(layer.id)}
                      >
                        {isSolo ? "全相へ戻す" : "この相のみ"}
                      </button>
                      <span className={localStyles.devotionPhaseCount}>{count}地点</span>
                    </div>
                  </div>
                  <p className={localStyles.devotionPhaseSubtitle}>{layer.subtitle}</p>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* ① 祈りの結晶度（5相〜1相） */}
      <div className={localStyles.devotionSectionHeader}>
        <strong>① 祈りの結晶度（5相〜1相）</strong>
        <span>{projection.totalEvidencedSpots}地点</span>
      </div>
      {projection.depthBuckets.map((bucket) => (
        <details
          key={bucket.depth}
          className={localStyles.devotionBucket}
          open={bucket.depth >= 4}
        >
          <summary
            className={localStyles.devotionBucketSummary}
            onPointerEnter={(event) => {
              if (event.pointerType && event.pointerType !== "mouse") return;
              onHoverSpotIds?.(bucket.members.map((m) => m.spot.id));
            }}
            onPointerLeave={(event) => {
              if (event.pointerType && event.pointerType !== "mouse") return;
              onHoverSpotIds?.([]);
            }}
          >
            <span className={localStyles.devotionBucketTitle}>{bucket.label}</span>
            <span className={sharedStyles.stratumPatternGroupCount}>{bucket.members.length}地点</span>
            <p className={localStyles.devotionBucketInsight}>{bucket.insight}</p>
          </summary>
          <div className={localStyles.devotionBucketBody}>
            <div className={sharedStyles.stratumSpotChips}>
              {bucket.members.map((entry) =>
                renderSpotChip(
                  entry,
                  entry.eraCount > 0 ? (
                    <span className={localStyles.devotionEraTag}>時代{entry.eraCount}層</span>
                  ) : null,
                ),
              )}
            </div>
          </div>
        </details>
      ))}

      {/* ② 歴史創建・高祈り聖域（時代層 ≦3 × 祈り層 ≧4） */}
      {projection.historicalOriginHighDevotionSpots.length > 0 ? (
        <>
          <div className={localStyles.devotionSectionHeader}>
            <strong>② 歴史創建・高祈り聖域（時代≦3層 × 祈り≧4相）</strong>
            <span>{projection.historicalOriginHighDevotionSpots.length}聖域</span>
          </div>
          <div className={localStyles.devotionHighlightCard}>
            <p className={localStyles.devotionHighlightInsight}>
              先史起源（時代5層）には該当しないものの、多様な祈り・祭礼・物語・庇護が高密度に凝集している聖域群です。
            </p>
            <div className={sharedStyles.stratumSpotChips}>
              {projection.historicalOriginHighDevotionSpots.map((entry) =>
                renderSpotChip(
                  entry,
                  <span className={localStyles.devotionEraTag}>
                    時代{entry.eraCount}層 / 祈り{entry.membership.devotionCount}相
                  </span>,
                ),
              )}
            </div>
          </div>
        </>
      ) : null}

      {/* ③ 祈られた古墳・遺跡 */}
      {projection.devotionalArchaeologicalSpots.length > 0 ? (
        <>
          <div className={localStyles.devotionSectionHeader}>
            <strong>③ 祈られた古墳・遺跡（墓制・遺構への信仰継承）</strong>
            <span>{projection.devotionalArchaeologicalSpots.length}地点</span>
          </div>
          <div className={localStyles.devotionHighlightCard}>
            <p className={localStyles.devotionHighlightInsight}>
              古墳・遺跡を門前払いせず根拠実態で評価した結果、石人信仰・石室不動尊・ふすべ等が生きた信仰として宿る地点が自然に抽出されます。
            </p>
            <div className={sharedStyles.stratumSpotChips}>
              {projection.devotionalArchaeologicalSpots.map((entry) => renderSpotChip(entry))}
            </div>
          </div>
        </>
      ) : null}

      {/* ④ 現代構想先行シグネチャ（時代0 × 祈り0 × 引用モチーフ） */}
      {projection.modernConceptionSignatureSpots.length > 0 ? (
        <>
          <div className={localStyles.devotionSectionHeader}>
            <strong>④ 現代構想先行シグネチャ（引用モチーフ検出）</strong>
            <span>{projection.modernConceptionSignatureSpots.length}地点</span>
          </div>
          <div className={localStyles.devotionHighlightCard}>
            <p className={localStyles.devotionHighlightInsight}>
              時代層=0 かつ 土地固有の祈り層=0 でありながら他社・他宗派の引用モチーフが検出された地点を、地点名ハードコードなしに構造シグネチャで識別しています。
            </p>
            <div className={sharedStyles.stratumSpotChips}>
              {projection.modernConceptionSignatureSpots.map((entry) =>
                renderSpotChip(
                  entry,
                  <span className={localStyles.devotionMotifBadge}>
                    引用 {entry.membership.borrowedMotifs.length}種
                  </span>,
                ),
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
});
