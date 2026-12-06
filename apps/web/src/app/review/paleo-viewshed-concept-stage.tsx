"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type {
  PaleoViewshedConceptImage,
  PaleoViewshedLandmark,
  PaleoViewshedSpot,
} from "@/domain/paleo-viewshed";
import { getAssetPath } from "./map-style";
import styles from "./paleo-viewshed-concept-stage.module.css";

export type PaleoConceptCompareMode = "single" | "curtain" | "side-by-side";

export const DEFAULT_CONCEPT_CURTAIN_PERCENT = 50;

export function clampCurtainPercent(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_CONCEPT_CURTAIN_PERCENT;
  return Math.round(Math.max(0, Math.min(100, value)));
}

export function resolveEffectiveConceptCompareMode(
  mode: PaleoConceptCompareMode,
  variant: "inline" | "lightbox",
): PaleoConceptCompareMode {
  if (mode === "side-by-side" && variant !== "lightbox") {
    return "curtain";
  }
  return mode;
}

export type PaleoViewshedConceptStageProps = {
  spot: PaleoViewshedSpot;
  concept: PaleoViewshedConceptImage;
  demElevatedUrl: string;
  demElevatedLabel: string;
  aspectRatio: string;
  compareMode: PaleoConceptCompareMode;
  curtainPercent: number;
  showPins: boolean;
  inFrameLandmarks: readonly { landmark: PaleoViewshedLandmark; displayIndex: number }[];
  activeLandmarkName: string | null;
  onChangeCurtainPercent: (nextPercent: number) => void;
  children?: ReactNode;
};

function renderLightweightOverlay(
  spot: PaleoViewshedSpot,
  inFrameLandmarks: readonly { landmark: PaleoViewshedLandmark; displayIndex: number }[],
  activeLandmarkName: string | null,
) {
  return (
    <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={styles.paneSvg}
        aria-hidden="true"
      >
        {inFrameLandmarks.map(({ landmark }) => {
          const isSelected = activeLandmarkName === landmark.name;
          const stroke = isSelected
            ? "#f4d998"
            : landmark.visible
              ? "rgba(104, 199, 189, 0.85)"
              : "rgba(148, 163, 184, 0.55)";
          return (
            <line
              key={`pane-ray-${landmark.name}`}
              x1={spot.observer.dioramaProj.u * 100}
              y1={spot.observer.dioramaProj.v * 100}
              x2={landmark.u * 100}
              y2={landmark.v * 100}
              stroke={stroke}
              strokeWidth={isSelected ? 0.85 : 0.5}
              strokeDasharray={landmark.visible ? undefined : "1.8 1.5"}
            />
          );
        })}
        {inFrameLandmarks.map(({ landmark }) => {
          const isSelected = activeLandmarkName === landmark.name;
          return (
            <circle
              key={`pane-dot-${landmark.name}`}
              cx={landmark.u * 100}
              cy={landmark.v * 100}
              r={isSelected ? 1.45 : 1.0}
              fill={
                isSelected
                  ? "#f4d998"
                  : landmark.visible
                    ? "#7ee3d8"
                    : "rgba(203, 213, 225, 0.85)"
              }
              stroke="#0b1220"
              strokeWidth={0.45}
            />
          );
        })}
      </svg>
      {spot.observer.dioramaProj.inFrame ? (
        <span
          className={styles.paneObserverDot}
          style={{
            left: `${spot.observer.dioramaProj.u * 100}%`,
            top: `${spot.observer.dioramaProj.v * 100}%`,
          }}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
}

export function PaleoViewshedConceptStage({
  spot,
  concept,
  demElevatedUrl,
  demElevatedLabel,
  aspectRatio,
  compareMode,
  curtainPercent,
  showPins,
  inFrameLandmarks,
  activeLandmarkName,
  onChangeCurtainPercent,
  children,
}: PaleoViewshedConceptStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<boolean>(false);
  const clamped = clampCurtainPercent(curtainPercent);

  const updateFromClientX = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    onChangeCurtainPercent(clampCurtainPercent(ratio));
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!draggingRef.current && event.buttons !== 1) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerEnd = () => {
    draggingRef.current = false;
  };

  const handleSliderKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextPercent: number | null = null;
    if (event.key === "ArrowLeft") {
      nextPercent = clamped - (event.shiftKey ? 15 : 5);
    } else if (event.key === "ArrowRight") {
      nextPercent = clamped + (event.shiftKey ? 15 : 5);
    } else if (event.key === "Home") {
      nextPercent = 0;
    } else if (event.key === "End") {
      nextPercent = 100;
    }
    if (nextPercent !== null) {
      event.preventDefault();
      event.stopPropagation();
      onChangeCurtainPercent(clampCurtainPercent(nextPercent));
    }
  };

  if (compareMode === "side-by-side") {
    return (
      <div
        className={styles.sideBySideGrid}
        data-testid="paleo-viewshed-stage"
        data-concept-compare-mode="side-by-side"
      >
        <figure className={styles.sideBySidePane} data-viewshed-pane="dem">
          <figcaption className={styles.sideBySideHeader}>
            <span className={styles.sideBySideTitleDem}>実測 DEM（{demElevatedLabel}）</span>
            <span className={styles.sideBySideMeta}>国土地理院標高モデル</span>
          </figcaption>
          <div className={styles.sideBySideFrame} style={{ aspectRatio }}>
            <img
              src={getAssetPath(demElevatedUrl)}
              alt={`${spot.title}（実測DEM ${demElevatedLabel}）`}
              className={styles.stageImg}
              loading="lazy"
              decoding="async"
            />
            {showPins ? renderLightweightOverlay(spot, inFrameLandmarks, activeLandmarkName) : null}
          </div>
        </figure>

        <figure className={styles.sideBySidePane} data-viewshed-pane="concept">
          <figcaption className={styles.sideBySideHeader}>
            <span className={styles.sideBySideTitleConcept}>🎨 {concept.label}</span>
            <span className={styles.sideBySideMeta}>AI古植生・暮らし痕跡イメージ</span>
          </figcaption>
          <div className={styles.sideBySideFrame} style={{ aspectRatio }}>
            <img
              src={getAssetPath(concept.dioramaUrl)}
              alt={`${spot.title}（${concept.label}・AI古植生補完）`}
              className={styles.stageImg}
              loading="lazy"
              decoding="async"
            />
            {showPins ? renderLightweightOverlay(spot, inFrameLandmarks, activeLandmarkName) : null}
          </div>
        </figure>
      </div>
    );
  }

  if (compareMode === "curtain") {
    return (
      <div
        ref={stageRef}
        className={styles.stageCurtain}
        style={{ aspectRatio }}
        data-testid="paleo-viewshed-stage"
        data-concept-compare-mode="curtain"
      >
        <img
          src={getAssetPath(concept.dioramaUrl)}
          alt={`${spot.title}（${concept.label}・AI古植生補完）`}
          className={styles.stageImg}
          loading="lazy"
          decoding="async"
        />
        <img
          src={getAssetPath(demElevatedUrl)}
          alt={`${spot.title}（実測DEM ${demElevatedLabel}）`}
          className={styles.stageImgClip}
          style={{ clipPath: `inset(0 ${100 - clamped}% 0 0)` }}
          loading="lazy"
          decoding="async"
        />
        <span
          data-curtain-label="dem"
          className={`${styles.curtainLabel} ${styles.curtainLabelDem} ${
            clamped < 14 ? styles.curtainLabelHidden : ""
          }`}
          aria-hidden="true"
        >
          実測 DEM (+5m)
        </span>
        <span
          data-curtain-label="concept"
          className={`${styles.curtainLabel} ${styles.curtainLabelConcept} ${
            clamped > 86 ? styles.curtainLabelHidden : ""
          }`}
          aria-hidden="true"
        >
          🎨 古代景観 (+5m)
        </span>
        <div
          className={styles.curtainCapture}
          aria-hidden="true"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={(event) => event.stopPropagation()}
        />
        {children ? <div className={styles.curtainChildren}>{children}</div> : null}
        <div
          className={styles.curtainRail}
          style={{ left: `${clamped}%` }}
          aria-hidden="true"
        />
        <button
          type="button"
          role="slider"
          data-viewshed-curtain-handle="true"
          className={styles.curtainHandle}
          style={{ left: `${clamped}%` }}
          aria-label="実測DEM +5m と AI古代景観 +5m の比較カーテン位置"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          aria-valuetext={`実測DEM ${clamped}% / 古代景観 ${100 - clamped}%`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleSliderKeyDown}
          onClick={(event) => event.stopPropagation()}
        >
          <span aria-hidden="true">↔</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={styles.stageSingle}
      style={{ aspectRatio }}
      data-testid="paleo-viewshed-stage"
      data-concept-compare-mode="single"
    >
      <img
        src={getAssetPath(concept.dioramaUrl)}
        alt={`${spot.title}（${concept.label}・AI古植生補完）`}
        className={styles.stageImg}
        loading="lazy"
        decoding="async"
      />
      {children}
    </div>
  );
}
