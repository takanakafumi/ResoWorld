"use client";

import { memo, useState, type CSSProperties } from "react";
import { resolveSiteCategory } from "@/domain/ontology/site-category";
import { isUnattestedTraditionalSanctuary } from "@/domain/review/stratum-types";
import type {
  DualMatrixFilter,
  DualMatrixQuadrantId,
  DualMatrixSpotEntry,
  DualStratumMatrixProjection,
} from "@/domain/review/devotion-types";
import sharedStyles from "./stratum-shared.module.css";
import localStyles from "./stratum-dual-matrix-panel.module.css";

const DEVOTION_AXIS_LABELS = ["0相", "1相", "2相", "3相", "4相", "5相"] as const;
const COLLAPSED_LIST_LIMIT = 12;

export const StratumDualMatrixPanel = memo(function StratumDualMatrixPanel({
  projection,
  activeFilter: controlledFilter,
  onChangeFilter,
  onViewOnMap,
  selectedSpotId,
  hoveredSpotId,
  onPickSpot,
  onHoverSpotIds,
}: {
  projection: DualStratumMatrixProjection;
  activeFilter?: DualMatrixFilter;
  onChangeFilter?: (filter: DualMatrixFilter) => void;
  onViewOnMap?: () => void;
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onPickSpot: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  const [uncontrolledFilter, setUncontrolledFilter] = useState<DualMatrixFilter>({ kind: "all" });
  const activeFilter = controlledFilter ?? uncontrolledFilter;
  const applyFilter = (next: DualMatrixFilter) => {
    if (onChangeFilter) {
      onChangeFilter(next);
    } else {
      setUncontrolledFilter(next);
    }
  };
  const [expandedQuadrants, setExpandedQuadrants] = useState<
    Partial<Record<DualMatrixQuadrantId, boolean>>
  >({});

  const selectedCell =
    activeFilter.kind === "cell" ? projection.cellsByKey.get(activeFilter.key) : undefined;
  const selectedQuadrant =
    activeFilter.kind === "quadrant" ? projection.quadrantById[activeFilter.id] : undefined;

  const toggleExpandQuadrant = (id: DualMatrixQuadrantId) => {
    setExpandedQuadrants((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSpotChip = (entry: DualMatrixSpotEntry) => {
    const isUnattestedEra = isUnattestedTraditionalSanctuary(
      entry.eraCount,
      resolveSiteCategory(entry.spot),
    );
    const eraCoordText = isUnattestedEra ? "時?" : `時${entry.eraCount}`;
    const eraTitleText = isUnattestedEra
      ? "時代: 年代未比定（伝統社寺）"
      : entry.eraCount === 0
        ? "時代0層（現代/景観）"
        : `時代${entry.eraCount}層`;

    return (
      <button
        key={entry.spot.id}
        type="button"
        className={sharedStyles.stratumSpotChip}
        data-active={entry.spot.id === selectedSpotId ? "true" : undefined}
        data-hovered={hoveredSpotId === entry.spot.id ? "true" : undefined}
        data-multilayer={entry.eraCount >= 2 || entry.devotionCount >= 2 ? "true" : undefined}
        onClick={() => onPickSpot(entry.spot.id)}
        onPointerEnter={(event) => {
          if (event.pointerType && event.pointerType !== "mouse") return;
          onHoverSpotIds?.([entry.spot.id]);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType && event.pointerType !== "mouse") return;
          onHoverSpotIds?.([]);
        }}
        title={`${entry.spot.name} (${eraTitleText} / 祈り${entry.devotionCount}相 · ${entry.spot.region})`}
      >
        <span className={sharedStyles.spotKindBadge}>{entry.spot.kind}</span>
        <strong>{entry.spot.name}</strong>
        <span
          className={localStyles.dualCoordBadge}
          data-quadrant={entry.quadrantId}
          data-era-unattested={isUnattestedEra ? "true" : undefined}
        >
          {eraCoordText}·祈{entry.devotionCount}
          {entry.eraCount <= 2 && (entry.spot.claimIds?.length ?? 0) >= 3
            ? `·記${entry.spot.claimIds!.length}`
            : ""}
        </span>
        {entry.devotionMembership.isModernConceptionSignature ? (
          <span className={localStyles.conceptionBadge}>
            構想先行·引用{entry.devotionMembership.borrowedMotifs.length}
          </span>
        ) : null}
        {entry.devotionMembership.isDevotionalArchaeologicalSite ? (
          <span className={localStyles.archDevotionBadge}>祈りの遺跡</span>
        ) : null}
        {entry.sanctuaryResonance?.isInnerCore ? (
          <span className={localStyles.sanctuaryCoreBadge}>
            🏔️ 奥宮核·{entry.sanctuaryResonance.complex.primarySpotName}
          </span>
        ) : entry.sanctuaryResonance?.isFunctionalShrine ? (
          <span className={localStyles.sanctuarySubBadge}>
            ⛩️ 小宮·{entry.sanctuaryResonance.complex.primarySpotName}
          </span>
        ) : entry.sanctuaryResonance?.isPrimaryHub &&
          entry.sanctuaryResonance.complex.innerCoreCount +
            entry.sanctuaryResonance.complex.functionalShrineCount >=
            1 ? (
          <span className={localStyles.sanctuaryHubBadge}>
            聖域{entry.sanctuaryResonance.complex.totalMemberCount}区画
          </span>
        ) : null}
        <small>{entry.spot.region}</small>
      </button>
    );
  };

  return (
    <div className={localStyles.matrixPanel}>
      <section className={localStyles.introCard}>
        <div className={localStyles.introHeader}>
          <span>ORTHOGONAL 2D MATRIX · 時代層 × 祈り層</span>
          <strong>
            対象 {projection.totalEligibleSpots}地点（博物館・交通・広域点 {projection.excludedCount}件除外）
          </strong>
        </div>
        <p className={localStyles.introDesc}>
          縦軸「⏳ 時代層（L0〜L5）」と横軸「🕯️ 祈り層（P0〜P5）」の直交座標で全聖域・史跡の厚みを同時俯瞰します。L0行では現代新造・景勝地を「時0」、時代根拠が未確認の現役社寺を「時?（年代未比定）」として区別表示します。
        </p>
      </section>

      {/* ① 6×6 座標ヒートマップ */}
      <section className={localStyles.gridCard}>
        <div className={localStyles.gridScroll}>
          <div className={localStyles.matrixGrid} role="grid" aria-label="時代層×祈り層 2軸マトリクス">
            <div className={localStyles.gridCorner} role="columnheader">
              時＼祈
            </div>
            {DEVOTION_AXIS_LABELS.map((label, colIdx) => (
              <div key={label} className={localStyles.colHeader} role="columnheader">
                P{colIdx}
                <small>{label}</small>
              </div>
            ))}

            {projection.rows.map((row) => (
              <div key={row.eraCount} className={localStyles.gridRow} role="row">
                <div className={localStyles.rowHeader} role="rowheader">
                  L{row.eraCount}
                  <small>{row.eraCount === 0 ? "現代/未比定" : `${row.eraCount}層`}</small>
                </div>
                {row.cells.map((cell) => {
                  const count = cell.members.length;
                  const isActive =
                    activeFilter.kind === "cell" && activeFilter.key === cell.key;
                  const heatRatio =
                    count > 0
                      ? Math.min(
                          1,
                          0.28 +
                            (Math.log1p(count) / Math.log1p(Math.max(1, projection.maxCellCount))) *
                              0.72,
                        )
                      : 0;

                  if (count === 0) {
                    return (
                      <div key={cell.key} className={localStyles.emptyCell} role="gridcell" aria-hidden="true">
                        ·
                      </div>
                    );
                  }

                  const cellEraAria =
                    cell.eraCount === 0 ? "時代L0（現代/未比定）" : `時代L${cell.eraCount}層`;
                  const cellEraTitle =
                    cell.eraCount === 0 ? "時代0層（現代/未比定）" : `時代${cell.eraCount}層`;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      role="gridcell"
                      className={localStyles.cellButton}
                      data-quadrant={cell.quadrantId}
                      data-cell-key={cell.key}
                      data-active={isActive ? "true" : undefined}
                      aria-pressed={isActive}
                      aria-label={`${cellEraAria} × 祈りP${cell.devotionCount}相（${count}地点）`}
                      style={{ "--cell-heat": heatRatio.toFixed(2) } as CSSProperties}
                      onClick={() =>
                        applyFilter(
                          activeFilter.kind === "cell" && activeFilter.key === cell.key
                            ? { kind: "all" }
                            : { kind: "cell", key: cell.key },
                        )
                      }
                      onPointerEnter={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.(cell.members.map((m) => m.spot.id));
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.([]);
                      }}
                      title={`${cellEraTitle} × 祈り${cell.devotionCount}相: ${count}地点`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ② 4象限サマリカード */}
      <div className={localStyles.quadrantGrid} role="group" aria-label="4象限フィルタ">
        {projection.quadrants.map((q) => {
          const isActive = activeFilter.kind === "quadrant" && activeFilter.id === q.id;
          return (
            <button
              key={q.id}
              type="button"
              className={localStyles.quadrantCard}
              data-quadrant={q.id}
              data-active={isActive ? "true" : undefined}
              aria-pressed={isActive}
              onClick={() =>
                applyFilter(
                  activeFilter.kind === "quadrant" && activeFilter.id === q.id
                    ? { kind: "all" }
                    : { kind: "quadrant", id: q.id },
                )
              }
              onPointerEnter={(event) => {
                if (event.pointerType && event.pointerType !== "mouse") return;
                onHoverSpotIds?.(q.members.map((m) => m.spot.id));
              }}
              onPointerLeave={(event) => {
                if (event.pointerType && event.pointerType !== "mouse") return;
                onHoverSpotIds?.([]);
              }}
            >
              <div className={localStyles.quadrantTop}>
                <span className={localStyles.quadrantTitle}>
                  {q.icon} {q.title}
                </span>
                <strong className={localStyles.quadrantCount}>{q.members.length}地点</strong>
              </div>
              <span className={localStyles.quadrantRule}>{q.ruleLabel}</span>
              <p className={localStyles.quadrantInsight}>{q.insight}</p>
            </button>
          );
        })}
      </div>

      {/* ③ 抽出地点一覧 */}
      {selectedCell ? (
        <section className={localStyles.resultSection} aria-label="選択座標の地点一覧">
          <div className={localStyles.resultHeader}>
            <div>
              <strong>
                座標フィルター:{" "}
                {selectedCell.eraCount === 0
                  ? "時代L0（現代/未比定）"
                  : `時代L${selectedCell.eraCount}層`}{" "}
                × 祈りP{selectedCell.devotionCount}相（
                {selectedCell.members.length}地点）
              </strong>
              <small>{projection.quadrantById[selectedCell.quadrantId].title}</small>
            </div>
            <div className={localStyles.resultActions}>
              {onViewOnMap ? (
                <button
                  type="button"
                  className={localStyles.mapJumpBtn}
                  onClick={onViewOnMap}
                >
                  🗺️ 地図で分布を見る
                </button>
              ) : null}
              <button
                type="button"
                className={localStyles.resetBtn}
                onClick={() => applyFilter({ kind: "all" })}
              >
                全象限へ戻す
              </button>
            </div>
          </div>
          <div className={sharedStyles.stratumSpotChips}>
            {selectedCell.members.map(renderSpotChip)}
          </div>
        </section>
      ) : selectedQuadrant ? (
        <section className={localStyles.resultSection} aria-label="選択象限の地点一覧">
          <div className={localStyles.resultHeader}>
            <div>
              <strong>
                {selectedQuadrant.icon} {selectedQuadrant.title}（{selectedQuadrant.members.length}地点）
              </strong>
              <small>{selectedQuadrant.insight}</small>
            </div>
            <div className={localStyles.resultActions}>
              {onViewOnMap ? (
                <button
                  type="button"
                  className={localStyles.mapJumpBtn}
                  onClick={onViewOnMap}
                >
                  🗺️ 地図で分布を見る
                </button>
              ) : null}
              <button
                type="button"
                className={localStyles.resetBtn}
                onClick={() => applyFilter({ kind: "all" })}
              >
                全4象限を表示
              </button>
            </div>
          </div>
          <div className={sharedStyles.stratumSpotChips}>
            {selectedQuadrant.members.map(renderSpotChip)}
          </div>
        </section>
      ) : (
        <div className={localStyles.quadrantBuckets}>
          {projection.quadrants.map((q) => {
            const isExpanded = Boolean(expandedQuadrants[q.id]);
            const visibleMembers =
              isExpanded || q.members.length <= COLLAPSED_LIST_LIMIT
                ? q.members
                : q.members.slice(0, COLLAPSED_LIST_LIMIT);
            const remainingCount = q.members.length - visibleMembers.length;

            return (
              <details
                key={q.id}
                className={localStyles.quadrantBucket}
                data-quadrant={q.id}
                open={q.order <= 2}
              >
                <summary className={localStyles.quadrantBucketSummary}>
                  <span>
                    {q.icon} Q{q.order}: {q.title}
                  </span>
                  <span className={localStyles.quadrantRuleInline}>{q.ruleLabel}</span>
                  <span className={sharedStyles.stratumPatternGroupCount}>{q.members.length}地点</span>
                </summary>
                <div className={localStyles.quadrantBucketBody}>
                  <p className={localStyles.quadrantBucketInsight}>{q.insight}</p>
                  <div className={sharedStyles.stratumSpotChips}>
                    {visibleMembers.map(renderSpotChip)}
                  </div>
                  {q.members.length > COLLAPSED_LIST_LIMIT ? (
                    <button
                      type="button"
                      className={localStyles.expandMoreBtn}
                      onClick={() => toggleExpandQuadrant(q.id)}
                    >
                      {isExpanded
                        ? "▲ 先頭12地点へ折りたたむ"
                        : `▼ すべて表示 (+${remainingCount}地点)`}
                    </button>
                  ) : null}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
});
