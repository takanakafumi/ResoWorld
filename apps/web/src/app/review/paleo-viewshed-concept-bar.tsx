"use client";

import type { PaleoViewshedConceptImage } from "@/domain/paleo-viewshed";
import styles from "./paleo-viewshed-concept-bar.module.css";

function stopPointerDown(event: { stopPropagation: () => void }): void {
  event.stopPropagation();
}

export type PaleoViewshedConceptBarProps = {
  concept: PaleoViewshedConceptImage;
  showPins: boolean;
  onTogglePins: (show: boolean) => void;
  onSwitchToDem: () => void;
};

export function PaleoViewshedConceptBar({
  concept,
  showPins,
  onTogglePins,
  onSwitchToDem,
}: PaleoViewshedConceptBarProps) {
  return (
    <div
      className={styles.conceptBar}
      data-testid="paleo-viewshed-concept-bar"
    >
      <div className={styles.conceptTopRow}>
        <div className={styles.conceptMeta}>
          <span className={styles.conceptBadge}>🎨 AI古植生イメージ (+5m固定)</span>
          <span className={styles.conceptEra}>{concept.eraContext}</span>
        </div>
        <div className={styles.conceptActions}>
          <button
            type="button"
            data-viewshed-concept-pins="true"
            aria-pressed={showPins}
            className={`${styles.conceptBtn} ${showPins ? styles.conceptBtnActive : ""}`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onTogglePins(!showPins);
            }}
          >
            📍 地形ピンを重ねる
          </button>
          <button
            type="button"
            data-viewshed-back-to-dem="true"
            className={styles.conceptBtn}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onSwitchToDem();
            }}
          >
            DEM 0m↔+5m比較へ
          </button>
        </div>
      </div>

      <p className={styles.conceptEcology}>
        <span aria-hidden="true">🌿</span>
        <span>{concept.ecologyNote}</span>
      </p>

      <p className={styles.conceptDisclaimer}>{concept.disclaimer}</p>
    </div>
  );
}
