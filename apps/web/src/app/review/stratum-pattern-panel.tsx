"use client";

import { memo } from "react";
import { CHRONOLOGICAL_STRATA } from "@/domain/review/stratum-types";
import type {
  StratumPatternGroup,
  StratumPatternProjection,
  StratumPatternSpot,
} from "@/domain/review/stratum-patterns";
import { StratumIndicatorDots } from "./stratigraphic-column-card";
import styles from "./stratum-shared.module.css";
import localStyles from "./stratum-pattern-panel.module.css";

const STRIP_MAX_LEVEL = 3;

/** 充足地点の割合を 0〜STRIP_MAX_LEVEL の濃淡段階に量子化する */
function toStripLevel(hitCount: number, memberCount: number): number {
  if (hitCount === 0 || memberCount === 0) return 0;
  return Math.max(1, Math.round((hitCount / memberCount) * STRIP_MAX_LEVEL));
}

/**
 * STRATUM 初期インスペクターの「重層パターン」ビュー。
 * ① 聖域の時代重層（神社・寺院・自然聖域）／ ② 地域の考古・歴史基盤（古墳・遺跡・城跡・史跡）
 * ③ 聖域の分業（同じ聖域内で層を分け合う地点）／ ④ 民俗・後世伝承の参考要素（重みC・層数外）。
 * 事前実体化済みの projection を描画するだけで、ここでは走査・照合を行わない（ADR-0021 / ADR-0032）。
 */
export const StratumPatternPanel = memo(function StratumPatternPanel({
  projection,
  selectedSpotId,
  hoveredSpotId,
  onPickSpot,
  onHoverSpotIds,
}: {
  projection: StratumPatternProjection;
  selectedSpotId?: string;
  hoveredSpotId?: string | null;
  onPickSpot: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  const renderDepthLabel = (member: StratumPatternSpot) =>
    member.membership.strataCount > 0 ? `${member.membership.strataCount}層` : "根拠未登録";

  const renderPatternGroups = (groups: readonly StratumPatternGroup[]) =>
    groups.map((group) => (
      <details key={group.rule.id} className={localStyles.stratumPatternGroup}>
        <summary
          className={localStyles.stratumPatternGroupSummary}
          onPointerEnter={(event) => {
            if (event.pointerType && event.pointerType !== "mouse") return;
            onHoverSpotIds?.(group.members.map((member) => member.spot.id));
          }}
          onPointerLeave={(event) => {
            if (event.pointerType && event.pointerType !== "mouse") return;
            onHoverSpotIds?.([]);
          }}
        >
          <span className={localStyles.stratumPatternGroupLabel}>{group.rule.label}</span>
          <span
            className={localStyles.stratumPatternStrip}
            role="img"
            aria-label={`${CHRONOLOGICAL_STRATA.map(
              (layer, index) => `L${layer.order}:${group.layerHitCounts[index]}地点`,
            ).join(" ")}`}
          >
            {CHRONOLOGICAL_STRATA.map((layer, index) => (
              <span
                key={layer.id}
                className={localStyles.stratumPatternStripCell}
                data-level={toStripLevel(group.layerHitCounts[index], group.members.length)}
                title={`L${layer.order} ${layer.eraName}: ${group.layerHitCounts[index]}地点`}
              />
            ))}
          </span>
          <span className={styles.stratumPatternGroupCount}>{group.members.length}地点</span>
          <p className={localStyles.stratumPatternInsight}>{group.rule.insight}</p>
        </summary>
        <div className={localStyles.stratumPatternGroupBody}>
          <div className={styles.stratumSpotChips}>
            {group.members.map(({ spot, membership }) => (
              <button
                key={spot.id}
                type="button"
                className={styles.stratumSpotChip}
                data-active={spot.id === selectedSpotId ? "true" : undefined}
                data-hovered={hoveredSpotId === spot.id ? "true" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.([spot.id]);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.([]);
                }}
                data-multilayer={membership.strataCount >= 2 ? "true" : undefined}
                onClick={() => onPickSpot(spot.id)}
                title={`${spot.name} (${spot.region} / ${spot.kind})`}
              >
                <span className={styles.spotKindBadge}>{spot.kind}</span>
                <strong>{spot.name}</strong>
                <StratumIndicatorDots details={membership.details ?? []} />
                {(spot.claimIds?.length ?? 0) > 0 ? (
                  <span
                    className={styles.stratumClaimCountBadge}
                    title={`観察記録（Claim）: ${spot.claimIds.length}件`}
                  >
                    {spot.claimIds.length}件
                  </span>
                ) : null}
                <small>{spot.region}</small>
              </button>
            ))}
          </div>
        </div>
      </details>
    ));

  return (
    <div className={localStyles.stratumPatternPanel}>
      <div className={styles.stratumPatternSectionHeader}>
        <strong>① 聖域の時代重層（神社・寺院・自然聖域）</strong>
        <span>{projection.sanctuaryTotalSpots}拠点</span>
      </div>
      {renderPatternGroups(projection.sanctuaryGroups)}

      {projection.baselineGroups.length > 0 ? (
        <>
          <div className={styles.stratumPatternSectionHeader}>
            <strong>② 地域の考古・歴史基盤（古墳・遺跡・城跡・史跡）</strong>
            <span>{projection.baselineTotalSpots}拠点</span>
          </div>
          {renderPatternGroups(projection.baselineGroups)}
        </>
      ) : null}

      {projection.complexes.length > 0 ? (
        <>
          <div className={styles.stratumPatternSectionHeader}>
            <strong>③ 聖域の分業（同じ聖域内で層を分け合う地点）</strong>
            <span>{projection.complexes.length}聖域</span>
          </div>
          {projection.complexes.map((complex) => (
            <section
              key={complex.profileId}
              className={localStyles.stratumComplexCard}
              aria-label={complex.title}
            >
              <strong
                onPointerEnter={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.(complex.members.map((member) => member.spot.id));
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.([]);
                }}
              >
                {complex.title}
              </strong>
              <ul className={localStyles.stratumComplexMembers}>
                {complex.members.map((member) => (
                  <li key={member.spot.id}>
                    <button
                      type="button"
                      className={localStyles.stratumComplexMember}
                      data-active={member.spot.id === selectedSpotId ? "true" : undefined}
                      data-hovered={hoveredSpotId === member.spot.id ? "true" : undefined}
                      onClick={() => onPickSpot(member.spot.id)}
                      onPointerEnter={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.([member.spot.id]);
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.([]);
                      }}
                    >
                      <span>{member.spot.name}</span>
                      <StratumIndicatorDots details={member.membership.details ?? []} />
                      <span className={localStyles.stratumComplexMemberDepth}>
                        {renderDepthLabel(member)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : null}

      {projection.tierCReferenceGroups.length > 0 ? (
        <>
          <div className={styles.stratumPatternSectionHeader}>
            <strong>④ 民俗・後世伝承の参考要素（重みC・層数外）</strong>
            <span>
              {projection.tierCReferenceGroups.reduce(
                (sum, group) => sum + group.members.length,
                0,
              )}
              件
            </span>
          </div>
          {projection.tierCReferenceGroups.map((group) => (
            <details
              key={group.stratumCode}
              className={localStyles.stratumTierCGroup}
              data-stratum-code={group.stratumCode}
            >
              <summary
                className={localStyles.stratumPatternGroupSummary}
                onPointerEnter={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.(group.members.map((member) => member.spot.id));
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType && event.pointerType !== "mouse") return;
                  onHoverSpotIds?.([]);
                }}
              >
                <span className={localStyles.stratumPatternGroupLabel}>
                  {group.stratumCode === "animism" ? "🌿 " : "📜 "}
                  {group.label}
                </span>
                <span className={localStyles.stratumTierCCoOccurMeta}>
                  {group.coOccurringCount > 0 ? `ほかA/B併存 ${group.coOccurringCount}地点` : ""}
                </span>
                <span className={styles.stratumPatternGroupCount}>{group.members.length}地点</span>
                <p className={localStyles.stratumPatternInsight}>{group.insight}</p>
              </summary>
              <div className={localStyles.stratumPatternGroupBody}>
                <div className={styles.stratumSpotChips}>
                  {group.members.map(({ spot, membership, matchedToken, evidenceQuote }) => (
                    <button
                      key={spot.id}
                      type="button"
                      className={styles.stratumSpotChip}
                      data-active={spot.id === selectedSpotId ? "true" : undefined}
                      data-hovered={hoveredSpotId === spot.id ? "true" : undefined}
                      onPointerEnter={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.([spot.id]);
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType && event.pointerType !== "mouse") return;
                        onHoverSpotIds?.([]);
                      }}
                      onClick={() => onPickSpot(spot.id)}
                      title={`${spot.name} — 参考検出語: ${matchedToken}（「${evidenceQuote}」）`}
                    >
                      <span className={styles.spotKindBadge}>{spot.kind}</span>
                      <strong>{spot.name}</strong>
                      <StratumIndicatorDots details={membership.details ?? []} />
                      <span className={localStyles.stratumTierCTokenTag}>{matchedToken}</span>
                      <small>{spot.region}</small>
                    </button>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </>
      ) : null}

      <p className={localStyles.stratumPatternNote}>
        ⓘ 重層度は登録済みの根拠から判定した時代層の数（L1/L2は重みA・Bのみ算入）、◌は層数外の重みC参考要素、「件」は地点に紐づく観察記録（Claim）数です。
      </p>
    </div>
  );
});
