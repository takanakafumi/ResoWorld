"use client";

import { memo } from "react";
import {
  PRECINCT_ROLE_META,
  SANCTUARY_STANCE_META,
  resolveSanctuaryComplexForSpot,
} from "@/domain/ontology/sanctuary-complex";
import type { SpotSanctuaryResonance } from "@/domain/review/devotion-types";
import styles from "./sanctuary-complex-card.module.css";

export type SanctuaryComplexCardProps = {
  spotId: string;
  resonance?: SpotSanctuaryResonance;
  onSelectSpot?: (spotId: string) => void;
};

const STRATUM_SHORT_CODE: Readonly<Record<string, string>> = {
  animism: "L1",
  "ancient-state": "L2",
  ritsuryo: "L3",
  syncretism: "L4",
  "modern-reconstruction": "L5",
};

function formatEraLabels(codes: readonly string[]): string {
  return codes.map((code) => STRATUM_SHORT_CODE[code] ?? code).join("・");
}

/**
 * Ontology Lv.3 複合聖域（SanctuaryComplex / part_of）ナビゲーションカード。
 * O(1) 静的辞書から同一聖域群の主座・下宮・中宮・境内社・関連遺構を提示し、1クリック往復と双方向共鳴を提供する。
 */
export const SanctuaryComplexCard = memo(function SanctuaryComplexCard({
  spotId,
  resonance,
  onSelectSpot,
}: SanctuaryComplexCardProps) {
  const membership = resolveSanctuaryComplexForSpot(spotId);
  if (!membership) return null;

  const { complex, member: currentMember } = membership;
  const memberResonanceById = resonance
    ? new Map(resonance.complex.members.map((m) => [m.spotId, m]))
    : undefined;
  const stanceMeta = SANCTUARY_STANCE_META[resonance?.stance ?? currentMember.stance];
  const eraLabels = resonance ? formatEraLabels(resonance.complex.landscapeEraCodes) : "";

  return (
    <section
      className={styles.card}
      data-testid="sanctuary-complex-card"
      data-complex-id={complex.id}
      aria-label={`${complex.name}の構成スポット`}
    >
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span aria-hidden="true">⛩️</span>
          <span>{complex.name}</span>
        </div>
        <span className={styles.roleBadge} title={stanceMeta.label}>
          {currentMember.roleLabel}
        </span>
      </div>

      {resonance ? (
        <div className={styles.resonanceBanner} data-stance={resonance.stance}>
          {resonance.isPrimaryHub ? (
            <span>
              ⛩️ 聖域圏 {resonance.complex.totalMemberCount}区画 · 聖域全体 時
              {resonance.complex.landscapeEraCount}
              {eraLabels ? `（${eraLabels}）` : ""}·祈{resonance.complex.unionDevotionCount} / 主座単体 時
              {resonance.complex.primaryEraCount}·祈{resonance.complex.primaryDevotionCount}
            </span>
          ) : resonance.isInnerCore ? (
            <span>
              🏔️ 本宮「{resonance.complex.primarySpotName}」（単体 時
              {resonance.complex.primaryEraCount}·祈{resonance.complex.primaryDevotionCount}
              ）と一対の{stanceMeta.label}（聖域全体 時{resonance.complex.landscapeEraCount}·祈
              {resonance.complex.unionDevotionCount}）
            </span>
          ) : resonance.isFunctionalShrine ? (
            <span>
              ⛩️ 本宮「{resonance.complex.primarySpotName}」（単体 時
              {resonance.complex.primaryEraCount}·祈{resonance.complex.primaryDevotionCount}
              ）の祈りを分掌する{stanceMeta.shortBadge}（聖域全体 時
              {resonance.complex.landscapeEraCount}·祈{resonance.complex.unionDevotionCount}）
            </span>
          ) : (
            <span>
              🏛️ 本宮「{resonance.complex.primarySpotName}」（単体 時
              {resonance.complex.primaryEraCount}·祈{resonance.complex.primaryDevotionCount}
              ）に連なる{stanceMeta.label}（聖域全体 時{resonance.complex.landscapeEraCount}·祈
              {resonance.complex.unionDevotionCount}）
            </span>
          )}
        </div>
      ) : null}

      <p className={styles.summary}>{complex.summary}</p>

      <div className={styles.memberList}>
        {complex.members.map((item) => {
          const isCurrent = item.spotId === spotId;
          const roleMeta = PRECINCT_ROLE_META[item.role];
          const memberRes = memberResonanceById?.get(item.spotId);
          return (
            <button
              key={item.spotId}
              type="button"
              disabled={isCurrent || !onSelectSpot}
              aria-current={isCurrent ? "location" : undefined}
              data-sanctuary-member-id={item.spotId}
              className={`${styles.memberButton} ${
                isCurrent ? styles.memberButtonActive : ""
              }`}
              title={`${item.shortName}（${item.roleLabel}）`}
              onClick={(event) => {
                event.stopPropagation();
                if (!isCurrent && onSelectSpot) {
                  onSelectSpot(item.spotId);
                }
              }}
            >
              <span
                className={`${styles.memberRoleTag} ${
                  item.role === "primary_precinct" ? styles.memberRolePrimary : ""
                }`}
              >
                {roleMeta.shortBadge}
              </span>
              <span>{item.shortName}</span>
              {memberRes ? (
                <span className={styles.memberDepthTag}>
                  時{memberRes.eraCount}·祈{memberRes.devotionCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
});
