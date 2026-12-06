"use client";

import { memo, type CSSProperties } from "react";
import type { DualMatrixFilterMeta } from "@/domain/review/devotion-types";
import styles from "./stratum-matrix-map-banner.module.css";

export const StratumMatrixMapBanner = memo(function StratumMatrixMapBanner({
  meta,
  onClear,
}: {
  meta: DualMatrixFilterMeta;
  onClear: () => void;
}) {
  return (
    <div
      className={styles.banner}
      role="status"
      aria-live="polite"
      data-matrix-banner={meta.quadrantId}
      style={{ "--banner-accent": meta.accentColor } as CSSProperties}
    >
      <span className={styles.badge} aria-hidden="true">
        {meta.icon}
      </span>
      <div className={styles.textGroup}>
        <strong className={styles.label}>
          {meta.label}
          <span className={styles.count}>（{meta.spotIds.length}地点）</span>
        </strong>
        <span className={styles.sublabel}>{meta.sublabel} · 地図連動フィルター中</span>
      </div>
      <button
        type="button"
        className={styles.closeBtn}
        onClick={onClear}
        aria-label="2軸マトリクス絞り込みを解除"
        title="2軸マトリクス絞り込みを解除（Esc）"
      >
        解除 ×
      </button>
    </div>
  );
});
