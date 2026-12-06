"use client";

import { useId, type CSSProperties } from "react";
import type { PaleoViewshedConceptImage } from "@/domain/paleo-viewshed";
import {
  clampCurtainPercent,
  type PaleoConceptCompareMode,
} from "./paleo-viewshed-concept-stage";
import styles from "./paleo-viewshed-concept-bar.module.css";

function stopPointerDown(event: { stopPropagation: () => void }): void {
  event.stopPropagation();
}

export type PaleoViewshedConceptBarProps = {
  concept: PaleoViewshedConceptImage;
  variant: "inline" | "lightbox";
  compareMode: PaleoConceptCompareMode;
  curtainPercent: number;
  showPins: boolean;
  onChangeCompareMode: (mode: PaleoConceptCompareMode) => void;
  onChangeCurtainPercent: (percent: number) => void;
  onTogglePins: (show: boolean) => void;
  onSwitchToDem: () => void;
};

const CURTAIN_PRESETS: readonly { value: number; label: string }[] = [
  { value: 0, label: "古代景観 100%" },
  { value: 50, label: "半々 50%" },
  { value: 100, label: "実測DEM 100%" },
];

export function PaleoViewshedConceptBar({
  concept,
  variant,
  compareMode,
  curtainPercent,
  showPins,
  onChangeCompareMode,
  onChangeCurtainPercent,
  onTogglePins,
  onSwitchToDem,
}: PaleoViewshedConceptBarProps) {
  const curtainRangeId = useId();
  const clampedPercent = clampCurtainPercent(curtainPercent);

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
          <div
            className={styles.compareSegmented}
            role="group"
            aria-label="DEMと古代景観の比較表示"
          >
            <button
              type="button"
              data-viewshed-compare-mode="single"
              aria-pressed={compareMode === "single"}
              className={`${styles.compareSegBtn} ${
                compareMode === "single" ? styles.compareSegBtnActive : ""
              }`}
              onPointerDown={stopPointerDown}
              onClick={(event) => {
                event.stopPropagation();
                onChangeCompareMode("single");
              }}
            >
              1枚表示
            </button>
            <button
              type="button"
              data-viewshed-compare-mode="curtain"
              aria-pressed={compareMode === "curtain"}
              className={`${styles.compareSegBtn} ${
                compareMode === "curtain" ? styles.compareSegBtnActive : ""
              }`}
              onPointerDown={stopPointerDown}
              onClick={(event) => {
                event.stopPropagation();
                onChangeCompareMode("curtain");
              }}
            >
              ◫ カーテン比較
            </button>
            {variant === "lightbox" ? (
              <button
                type="button"
                data-viewshed-compare-mode="side-by-side"
                aria-pressed={compareMode === "side-by-side"}
                className={`${styles.compareSegBtn} ${
                  compareMode === "side-by-side" ? styles.compareSegBtnActive : ""
                }`}
                onPointerDown={stopPointerDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onChangeCompareMode("side-by-side");
                }}
              >
                ⊞ 並べて比較
              </button>
            ) : null}
          </div>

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

      {compareMode === "curtain" ? (
        <div
          className={styles.curtainControls}
          data-testid="paleo-viewshed-curtain-controls"
        >
          <div className={styles.curtainHeader}>
            <label htmlFor={curtainRangeId} className={styles.curtainLabel}>
              比較カーテン（左: 実測DEM +5m {clampedPercent}% / 右: 古代景観{" "}
              {100 - clampedPercent}%）
            </label>
          </div>
          <input
            id={curtainRangeId}
            type="range"
            min={0}
            max={100}
            step={1}
            value={clampedPercent}
            data-viewshed-curtain-range="true"
            aria-valuetext={`実測DEM ${clampedPercent}% / 古代景観 ${100 - clampedPercent}%`}
            className={styles.curtainRange}
            style={{ "--slider-progress": `${clampedPercent}%` } as CSSProperties}
            onPointerDown={stopPointerDown}
            onChange={(event) => {
              onChangeCurtainPercent(Number(event.target.value));
            }}
          />
          <div className={styles.curtainPresets}>
            {CURTAIN_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                data-viewshed-curtain-preset={String(preset.value)}
                className={`${styles.curtainPresetBtn} ${
                  Math.abs(clampedPercent - preset.value) <= 2
                    ? styles.curtainPresetBtnActive
                    : ""
                }`}
                onPointerDown={stopPointerDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onChangeCurtainPercent(preset.value);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <p className={styles.conceptEcology}>
        <span aria-hidden="true">🌿</span>
        <span>{concept.ecologyNote}</span>
      </p>

      <p className={styles.conceptDisclaimer}>{concept.disclaimer}</p>
    </div>
  );
}
