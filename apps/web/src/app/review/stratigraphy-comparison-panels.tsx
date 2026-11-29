"use client";

import { useState } from "react";
import type {
  CertaintyTier,
  RegionalComparisonEntry,
  SourceCategory,
  SourceTraditionComparisonEntry,
} from "@/domain/knowledge/source-evaluation";
import type { ReviewAtlasSpot } from "@/domain/review/types";
import localStyles from "./stratigraphy-profile-card.module.css";

export type StratigraphyLegacyStyles = Readonly<Record<string, string>>;

export function RegionalComparisonPanelView({
  entries,
  spots = [],
  selectedSpotId,
  hoveredSpotId,
  onSelectSpot,
  onHoverSpotIds,
  styles,
}: {
  entries: readonly RegionalComparisonEntry[];
  spots?: ReviewAtlasSpot[];
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
  styles: StratigraphyLegacyStyles;
}) {
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? "");
  const activeEntry =
    entries.find((entry) => entry.id === selectedId) ?? entries[0];

  if (!activeEntry) return null;

  const handleSelectEntry = (entry: RegionalComparisonEntry) => {
    setSelectedId(entry.id);
    if (onSelectSpot && entry.spotIds && entry.spotIds.length > 0) {
      onSelectSpot(entry.spotIds[0]);
    }
  };

  const associatedSpots = (activeEntry.spotIds ?? [])
    .map((sId) => spots.find((s) => s.id === sId))
    .filter((s): s is ReviewAtlasSpot => Boolean(s));

  return (
    <section
      className={styles.stratigraphyCard}
      aria-label="地域間比較（6観点分析）"
    >
      <header className={styles.stratigraphyCardHeader}>
        <div className={styles.stratigraphyCardEyebrow}>
          <span>CROSS-REGIONAL COMPARISON · 地域間比較6観点</span>
          <span className={styles.stratigraphyStrictRuleNote}>
            類似から直ちに同一性を断定せず6観点で比較
          </span>
        </div>
        <h3>聖域・祭祀圏の地域間比較マトリクス</h3>
        <div
          className={localStyles.stratigraphyFeatureChips}
          role="tablist"
          aria-label="比較テーマ選択"
          style={{ marginTop: 6 }}
        >
          {entries.map((entry, idx) => {
            const isSelected = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectEntry(entry)}
                className={styles.stratumSpotChip}
                data-active={isSelected ? "true" : undefined}
                style={{ cursor: "pointer" }}
              >
                <span className={styles.spotKindBadge}>比較{idx + 1}</span>
                <strong>{entry.title}</strong>
              </button>
            );
          })}
        </div>
      </header>

      <div className={localStyles.stratigraphyGrid}>
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              比較対象地域・聖域（地図で見る）
            </span>
          </div>
          <div className={localStyles.stratigraphyFeatureChips}>
            {associatedSpots.length > 0 ? (
              associatedSpots.map((spot) => {
                const isSpotSelected = spot.id === selectedSpotId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => onSelectSpot?.(spot.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      onHoverSpotIds?.([spot.id]);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      onHoverSpotIds?.([]);
                    }}
                    className={styles.stratumSpotChip}
                    data-active={isSpotSelected ? "true" : undefined}
                    data-hovered={hoveredSpotId === spot.id ? "true" : undefined}
                    style={{ cursor: "pointer", fontSize: "11px" }}
                    title={`${spot.name}を地図でフォーカス`}
                  >
                    📍 <strong>{spot.name}</strong> <small>({spot.region})</small>
                  </button>
                );
              })
            ) : (
              activeEntry.regions.map((region) => (
                <span key={region} className={localStyles.stratigraphyFeatureChip}>
                  📍 {region}
                </span>
              ))
            )}
          </div>
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="bedrock">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              1. 共通点（地形条件・空間構造の共通性）
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{activeEntry.commonality}</p>
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="attested">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              2. 相違点（物証・神名・祭祀形態の差異）
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{activeEntry.difference}</p>
        </div>

        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              3. 成立時期・文献初見の前後関係
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{activeEntry.chronology}</p>
        </div>

        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              4. 交流経路・媒介氏族の可能性
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.contactPossibility}
          </p>
        </div>

        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              5. 独立発生の可能性（普遍的な景観条件）
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{activeEntry.independence}</p>
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="claimed">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              6. 別説明・後世再編（習合・付会・規格化）の可能性
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.alternativeExplanation}
          </p>
        </div>
      </div>
    </section>
  );
}

export function SourceTraditionComparisonPanelView({
  entries,
  spots = [],
  selectedSpotId,
  hoveredSpotId,
  onSelectSpot,
  onHoverSpotIds,
  styles,
  renderSourceCategoryBadge,
  renderCertaintyTierBadge,
}: {
  entries: readonly SourceTraditionComparisonEntry[];
  spots?: ReviewAtlasSpot[];
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
  styles: StratigraphyLegacyStyles;
  renderSourceCategoryBadge: (category: SourceCategory) => React.ReactNode;
  renderCertaintyTierBadge: (tier: CertaintyTier) => React.ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string>(entries[0]?.id ?? "");
  const activeEntry =
    entries.find((entry) => entry.id === selectedId) ?? entries[0];

  if (!activeEntry) return null;

  const handleSelectEntry = (entry: SourceTraditionComparisonEntry) => {
    setSelectedId(entry.id);
    if (onSelectSpot && entry.spotIds && entry.spotIds.length > 0) {
      onSelectSpot(entry.spotIds[0]);
    }
  };

  const associatedSpots = (activeEntry.spotIds ?? [])
    .map((sId) => spots.find((s) => s.id === sId))
    .filter((s): s is ReviewAtlasSpot => Boolean(s));

  return (
    <section
      className={styles.stratigraphyCard}
      aria-label="史料種別横断の異伝・史料層比較（史料A・B・C）"
    >
      <header className={styles.stratigraphyCardHeader}>
        <div className={styles.stratigraphyCardEyebrow}>
          <span>SOURCE STRATUM COMPARISON · 史料A・B・C 異伝比較</span>
          <span className={styles.stratigraphyStrictRuleNote}>
            古代基礎史料(A)・中近世社伝(B)・古史古伝(C)を混同せず対比
          </span>
        </div>
        <h3>史料階層別の伝承比較（正史・社伝・要検証文献の分離）</h3>
        <div
          className={localStyles.stratigraphyFeatureChips}
          role="tablist"
          aria-label="史料比較テーマ選択"
          style={{ marginTop: 6 }}
        >
          {entries.map((entry, idx) => {
            const isSelected = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectEntry(entry)}
                className={styles.stratumSpotChip}
                data-active={isSelected ? "true" : undefined}
                style={{ cursor: "pointer" }}
              >
                <span className={styles.spotKindBadge}>史料比較{idx + 1}</span>
                <strong>{entry.title}</strong>
              </button>
            );
          })}
        </div>
      </header>

      <div className={localStyles.stratigraphyGrid}>
        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>対象テーマ（関連聖域・スポット）</span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>{activeEntry.targetTheme}</p>
          {associatedSpots.length > 0 ? (
            <div className={localStyles.stratigraphyFeatureChips} style={{ marginTop: 6 }}>
              {associatedSpots.map((spot) => {
                const isSpotSelected = spot.id === selectedSpotId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => onSelectSpot?.(spot.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      onHoverSpotIds?.([spot.id]);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      onHoverSpotIds?.([]);
                    }}
                    className={styles.stratumSpotChip}
                    data-active={isSpotSelected ? "true" : undefined}
                    data-hovered={hoveredSpotId === spot.id ? "true" : undefined}
                    style={{ cursor: "pointer", fontSize: "11px" }}
                    title={`${spot.name}を地図でフォーカス`}
                  >
                    📍 <strong>{spot.name}</strong> <small>({spot.region})</small>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="bedrock">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ① 古代基礎史料・考古物証での確認範囲
            </span>
            <div className={localStyles.stratigraphyBadgeGroup}>
              {renderSourceCategoryBadge("A")}
              {renderCertaintyTierBadge(activeEntry.categoryABedrock.certaintyTier)}
            </div>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.categoryABedrock.statement}
          </p>
          <small className={localStyles.stratigraphySourceSubnote}>
            典拠：{activeEntry.categoryABedrock.sources}
          </small>
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="attested">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ② 中世〜近世の社伝・縁起・習合書での展開
            </span>
            <div className={localStyles.stratigraphyBadgeGroup}>
              {renderSourceCategoryBadge("B")}
              {renderCertaintyTierBadge(activeEntry.categoryBTradition.certaintyTier)}
            </div>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.categoryBTradition.statement}
          </p>
          <small className={localStyles.stratigraphySourceSubnote}>
            典拠：{activeEntry.categoryBTradition.sources}
          </small>
        </div>

        <div className={localStyles.stratigraphyItem} data-layer-kind="claimed">
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ③ 古史古伝・要検証文献・近代言説での主張
            </span>
            <div className={localStyles.stratigraphyBadgeGroup}>
              {renderSourceCategoryBadge("C")}
              {renderCertaintyTierBadge(activeEntry.categoryCContested.certaintyTier)}
            </div>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.categoryCContested.statement}
          </p>
          <small className={localStyles.stratigraphySourceSubnote}>
            対象文献：{activeEntry.categoryCContested.sources}
          </small>
        </div>

        <div className={localStyles.stratigraphyItem}>
          <div className={localStyles.stratigraphyItemHeader}>
            <span className={localStyles.stratigraphyItemNumber}>
              ⚖️ 分析・記録上の分離原則（混同防止ルール）
            </span>
          </div>
          <p className={localStyles.stratigraphyItemBody}>
            {activeEntry.handlingPrinciple}
          </p>
        </div>
      </div>
    </section>
  );
}
