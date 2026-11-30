"use client";

import { memo } from "react";
import {
  PRECINCT_ROLE_META,
  resolveSanctuaryComplexForSpot,
} from "@/domain/ontology/sanctuary-complex";
import styles from "./sanctuary-complex-card.module.css";

export type SanctuaryComplexCardProps = {
  spotId: string;
  onSelectSpot?: (spotId: string) => void;
};

/**
 * Ontology Lv.3 複合聖域（SanctuaryComplex / part_of）ナビゲーションカード。
 * O(1) 静的辞書から同一聖域群の主座・下宮・中宮・境内社・関連遺構を提示し、1クリック往復を提供する。
 */
export const SanctuaryComplexCard = memo(function SanctuaryComplexCard({
  spotId,
  onSelectSpot,
}: SanctuaryComplexCardProps) {
  const membership = resolveSanctuaryComplexForSpot(spotId);
  if (!membership) return null;

  const { complex, member: currentMember } = membership;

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
        <span className={styles.roleBadge}>{currentMember.roleLabel}</span>
      </div>

      <p className={styles.summary}>{complex.summary}</p>

      <div className={styles.memberList}>
        {complex.members.map((item) => {
          const isCurrent = item.spotId === spotId;
          const roleMeta = PRECINCT_ROLE_META[item.role];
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
            </button>
          );
        })}
      </div>
    </section>
  );
});
