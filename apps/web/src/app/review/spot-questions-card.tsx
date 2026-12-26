"use client";

import Link from "next/link";
import { memo, useMemo } from "react";
import type { Claim } from "@/domain/knowledge/schema";
import styles from "./spot-questions-card.module.css";

const REVIEW_STATUS_LABELS: Record<Claim["reviewStatus"], string> = {
  confirmed: "掲載確認済",
  suggested: "提案中",
  needs_review: "要確認",
  rejected: "却下",
};

export type SpotQuestionsCardProps = {
  claims?: readonly Claim[];
  compact?: boolean;
};

/**
 * 既訪問地点に結び付く既存の `claimKind === "question"` Claim を抽出し、
 * 「残っている問い（再考察の起点）」として表示する軽量カード（案A・スキーマ変更ゼロ）。
 * 物理的訪問事実（visited-place）や未訪問 NEXT 候補とは独立に表示する。
 */
export const SpotQuestionsCard = memo(function SpotQuestionsCard({
  claims = [],
  compact = false,
}: SpotQuestionsCardProps) {
  const questions = useMemo(() => {
    const seen = new Set<string>();
    const list: Claim[] = [];
    for (const claim of claims) {
      if (claim.claimKind !== "question") continue;
      if (claim.reviewStatus === "rejected") continue;
      if (seen.has(claim.id)) continue;
      seen.add(claim.id);
      list.push(claim);
    }
    return list;
  }, [claims]);

  if (questions.length === 0) return null;

  return (
    <section
      className={`${styles.card} ${compact ? styles.cardCompact : ""}`}
      data-testid="spot-questions-card"
      aria-label="この地点に残っている問い"
    >
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span aria-hidden="true">❓</span>
          <span>残っている問い（再考察の起点）</span>
        </div>
        <span className={styles.countBadge}>{questions.length}件</span>
      </div>

      <ul className={styles.list}>
        {questions.map((claim) => (
          <li key={claim.id} className={styles.item}>
            <Link
              href={`/review?view=graph&claim=${encodeURIComponent(claim.id)}`}
              className={styles.link}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <span className={styles.statement}>{claim.statement}</span>
              <span className={styles.meta}>
                <span className={styles.reviewTag} data-review={claim.reviewStatus}>
                  {REVIEW_STATUS_LABELS[claim.reviewStatus]}
                </span>
                <span className={styles.evidenceHint}>根拠・文脈を見る →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
});
