"use client";

import { memo, useId, useState, type CSSProperties } from "react";
import {
  PALEO_VIEWSHED_MANIFEST,
  filterViewshedLandmarks,
  resolveViewshedForSpot,
  resolveViewshedScenarioPair,
  type PaleoViewshedLandmark,
  type PaleoViewshedSpot,
} from "@/domain/paleo-viewshed";
import { getAssetPath } from "./map-style";
import styles from "./paleo-viewshed-card.module.css";

export type PaleoViewshedViewMode = "eye" | "diorama";

export type PaleoViewshedCardProps = {
  spotId: string;
  onSelectSpot?: (spotId: string) => void;
};

export type PaleoViewshedCardViewProps = {
  spot: PaleoViewshedSpot;
  viewMode: PaleoViewshedViewMode;
  seaMix: number;
  visibleOnly: boolean;
  activeLandmarkName: string | null;
  sliderId: string;
  onChangeViewMode: (mode: PaleoViewshedViewMode) => void;
  onChangeSeaMix: (value: number) => void;
  onToggleVisibleOnly: (visibleOnly: boolean) => void;
  onFocusLandmark: (name: string) => void;
  onSelectLandmark: (landmark: PaleoViewshedLandmark) => void;
};

function stopPointerDown(event: { stopPropagation: () => void }): void {
  event.stopPropagation();
}

export function PaleoViewshedCardView({
  spot,
  viewMode,
  seaMix,
  visibleOnly,
  activeLandmarkName,
  sliderId,
  onChangeViewMode,
  onChangeSeaMix,
  onToggleVisibleOnly,
  onFocusLandmark,
  onSelectLandmark,
}: PaleoViewshedCardViewProps) {
  const pair = resolveViewshedScenarioPair(spot);
  if (!pair) return null;

  const { baseScenario, elevatedScenario } = pair;
  const baseUrl = viewMode === "eye" ? baseScenario.eyeUrl : baseScenario.dioramaUrl;
  const elevatedUrl =
    viewMode === "eye" ? elevatedScenario.eyeUrl : elevatedScenario.dioramaUrl;
  const aspectRatio =
    viewMode === "eye" ? spot.eyeCamera.aspectRatio : spot.dioramaCamera.aspectRatio;

  const rawLandmarks = viewMode === "eye" ? spot.eyeLandmarks : spot.dioramaLandmarks;
  const landmarks = filterViewshedLandmarks(rawLandmarks, visibleOnly);
  const inFrameLandmarks = landmarks
    .map((lm, idx) => ({ landmark: lm, displayIndex: idx + 1 }))
    .filter(({ landmark }) => landmark.inFrame);

  const activeLandmark =
    landmarks.find((lm) => lm.name === activeLandmarkName) ?? landmarks[0] ?? null;
  const seaMixPercent = Math.round(Math.max(0, Math.min(1, seaMix)) * 100);
  const simulatedLevelM = (
    baseScenario.seaLevelM +
    (elevatedScenario.seaLevelM - baseScenario.seaLevelM) * seaMix
  ).toFixed(1);

  return (
    <section
      className={styles.viewshedCard}
      data-testid="paleo-viewshed-card"
      data-spot-id={spot.spotId}
      aria-label={`${spot.title}の古代視界`}
    >
      <div className={styles.viewshedHeader}>
        <div>
          <div className={styles.viewshedTitleRow}>
            <span aria-hidden="true">🏔️</span>
            <span>{spot.title}</span>
          </div>
          <p className={styles.viewshedSubtitle}>{spot.subtitle}</p>
        </div>
        <span className={styles.viewshedBadge}>古代視界</span>
      </div>

      <div className={styles.viewshedToolbar}>
        <div className={styles.viewshedSegmented} role="group" aria-label="視点切替">
          <button
            type="button"
            data-viewshed-mode="diorama"
            aria-pressed={viewMode === "diorama"}
            className={`${styles.viewshedSegmentBtn} ${
              viewMode === "diorama" ? styles.viewshedSegmentBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onChangeViewMode("diorama");
            }}
          >
            鳥瞰ジオラマ
          </button>
          <button
            type="button"
            data-viewshed-mode="eye"
            aria-pressed={viewMode === "eye"}
            className={`${styles.viewshedSegmentBtn} ${
              viewMode === "eye" ? styles.viewshedSegmentBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onChangeViewMode("eye");
            }}
          >
            地上視界 (1:1)
          </button>
        </div>

        <div className={styles.viewshedSegmented} role="group" aria-label="見通しフィルタ">
          <button
            type="button"
            data-viewshed-filter="all"
            aria-pressed={!visibleOnly}
            className={`${styles.viewshedSegmentBtn} ${
              !visibleOnly ? styles.viewshedSegmentBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onToggleVisibleOnly(false);
            }}
          >
            すべて表示
          </button>
          <button
            type="button"
            data-viewshed-filter="visible"
            aria-pressed={visibleOnly}
            className={`${styles.viewshedSegmentBtn} ${
              visibleOnly ? styles.viewshedSegmentBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onToggleVisibleOnly(true);
            }}
          >
            見通しOKのみ
          </button>
        </div>
      </div>

      <div
        className={styles.viewshedStage}
        style={{ aspectRatio }}
        data-testid="paleo-viewshed-stage"
      >
        <img
          src={getAssetPath(baseUrl)}
          alt={`${spot.title}（${baseScenario.label}・${
            viewMode === "eye" ? "地上視界" : "鳥瞰ジオラマ"
          }）`}
          className={styles.viewshedImgBase}
          loading="lazy"
          decoding="async"
        />
        <img
          src={getAssetPath(elevatedUrl)}
          alt=""
          aria-hidden="true"
          className={styles.viewshedImgOverlay}
          style={{ opacity: seaMix }}
          loading="lazy"
          decoding="async"
        />

        {viewMode === "diorama" ? (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className={styles.viewshedSvg}
            aria-hidden="true"
          >
            {inFrameLandmarks.map(({ landmark }) => {
              const isSelected = activeLandmark?.name === landmark.name;
              const stroke = isSelected
                ? "#f4d998"
                : landmark.visible
                  ? "rgba(104, 199, 189, 0.85)"
                  : "rgba(148, 163, 184, 0.55)";
              return (
                <line
                  key={`ray-${landmark.name}`}
                  x1={spot.observer.dioramaProj.u * 100}
                  y1={spot.observer.dioramaProj.v * 100}
                  x2={landmark.u * 100}
                  y2={landmark.v * 100}
                  stroke={stroke}
                  strokeWidth={isSelected ? 0.8 : 0.45}
                  strokeDasharray={landmark.visible ? undefined : "1.8 1.5"}
                />
              );
            })}
          </svg>
        ) : null}

        <div className={styles.viewshedPinLayer}>
          {viewMode === "diorama" && spot.observer.dioramaProj.inFrame ? (
            <span
              className={styles.viewshedObserverMarker}
              style={{
                left: `${spot.observer.dioramaProj.u * 100}%`,
                top: `${spot.observer.dioramaProj.v * 100}%`,
              }}
              title={`視点: ${spot.observer.name} (標高 ${spot.observer.eyeZM}m)`}
              aria-hidden="true"
            />
          ) : null}

          {inFrameLandmarks.map(({ landmark, displayIndex }) => {
            const isActive = activeLandmark?.name === landmark.name;
            return (
              <button
                key={`pin-${landmark.name}`}
                type="button"
                data-viewshed-pin={landmark.name}
                data-viewshed-target-spot={landmark.targetSpotId}
                style={{
                  left: `${landmark.u * 100}%`,
                  top: `${landmark.v * 100}%`,
                }}
                className={`${styles.viewshedPin} ${
                  landmark.visible
                    ? styles.viewshedPinVisible
                    : styles.viewshedPinObstructed
                } ${isActive ? styles.viewshedPinActive : ""} ${
                  landmark.targetSpotId ? styles.viewshedPinJumpable : ""
                }`}
                title={
                  landmark.targetSpotId
                    ? `${landmark.name}（クリックでこのスポットへ移動）`
                    : `${landmark.name}（${landmark.distanceKm.toFixed(1)}km）`
                }
                onPointerDown={stopPointerDown}
                onMouseEnter={() => onFocusLandmark(landmark.name)}
                onFocus={() => onFocusLandmark(landmark.name)}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectLandmark(landmark);
                }}
              >
                <span className={styles.viewshedPinIndex}>{displayIndex}</span>
                <span className={styles.viewshedPinLabel}>
                  {landmark.name}
                  {landmark.targetSpotId ? " ↗" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.viewshedSliderRow}>
        <div className={styles.viewshedSliderHeader}>
          <label htmlFor={sliderId} className={styles.viewshedSliderLabel}>
            海面比較（{baseScenario.label} ↔ {elevatedScenario.label}）
          </label>
          <span className={styles.viewshedSliderValue}>
            仮想海面 +{simulatedLevelM}m ({seaMixPercent}%)
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={seaMixPercent}
          aria-valuetext={`仮想海面 +${simulatedLevelM}m (${seaMixPercent}%)`}
          className={styles.viewshedRangeInput}
          style={{ "--slider-progress": `${seaMixPercent}%` } as CSSProperties}
          onPointerDown={stopPointerDown}
          onChange={(event) => {
            const next = Number(event.target.value) / 100;
            onChangeSeaMix(Math.max(0, Math.min(1, next)));
          }}
        />
        <div className={styles.viewshedQuickActions}>
          <button
            type="button"
            className={`${styles.viewshedQuickBtn} ${
              seaMix <= 0.05 ? styles.viewshedQuickBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onChangeSeaMix(0);
            }}
          >
            {baseScenario.label}
          </button>
          <button
            type="button"
            className={`${styles.viewshedQuickBtn} ${
              seaMix >= 0.95 ? styles.viewshedQuickBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onChangeSeaMix(1);
            }}
          >
            {elevatedScenario.label}
          </button>
        </div>
      </div>

      <div className={styles.viewshedChipRow} aria-label="ランドマーク一覧">
        {landmarks.map((landmark, idx) => {
          const isActive = activeLandmark?.name === landmark.name;
          return (
            <button
              key={`chip-${landmark.name}`}
              type="button"
              data-viewshed-chip={landmark.name}
              data-viewshed-target-spot={landmark.targetSpotId}
              className={`${styles.viewshedChip} ${
                landmark.visible
                  ? styles.viewshedChipVisible
                  : styles.viewshedChipObstructed
              } ${isActive ? styles.viewshedChipActive : ""}`}
              onPointerDown={stopPointerDown}
              onMouseEnter={() => onFocusLandmark(landmark.name)}
              onFocus={() => onFocusLandmark(landmark.name)}
              onClick={(event) => {
                event.stopPropagation();
                onSelectLandmark(landmark);
              }}
            >
              <span className={styles.viewshedChipIndex}>{idx + 1}</span>
              <span>{landmark.name}</span>
              {!landmark.inFrame ? (
                <span className={styles.viewshedChipOutOfFrame}>画角外</span>
              ) : null}
              {landmark.targetSpotId ? (
                <span className={styles.viewshedChipJumpTag} aria-hidden="true">
                  ↗
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeLandmark ? (
        <div className={styles.viewshedDetailBar} data-testid="paleo-viewshed-detail">
          <div className={styles.viewshedDetailName}>{activeLandmark.name}</div>
          <div className={styles.viewshedDetailMeta}>
            <span>距離 {activeLandmark.distanceKm.toFixed(1)} km</span>
            <span>
              方位 {activeLandmark.compass} ({activeLandmark.azimuthDeg.toFixed(1)}°)
            </span>
            <span>仰角 {activeLandmark.elevationAngleDeg.toFixed(2)}°</span>
            <span
              className={
                activeLandmark.visible
                  ? styles.viewshedDetailVisible
                  : styles.viewshedDetailObstructed
              }
            >
              {activeLandmark.visible
                ? "見通しOK"
                : `遮蔽あり（最大 +${activeLandmark.maxObstructionM.toFixed(1)}m）`}
            </span>
            {activeLandmark.targetSpotId ? (
              <span className={styles.viewshedDetailJumpHint}>
                クリックでスポットへ移動 ↗
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <footer className={styles.viewshedFooter}>
        <div className={styles.viewshedSourceRow}>
          <span>出典: {PALEO_VIEWSHED_MANIFEST.source}</span>
          <a
            href={PALEO_VIEWSHED_MANIFEST.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.viewshedSourceLink}
            onPointerDown={stopPointerDown}
          >
            地理院DEM資料 ↗
          </a>
        </div>
        <p className={styles.viewshedWarning}>{PALEO_VIEWSHED_MANIFEST.warning}</p>
      </footer>
    </section>
  );
}

function PaleoViewshedCardInner({
  spot,
  onSelectSpot,
}: {
  spot: PaleoViewshedSpot;
  onSelectSpot?: (spotId: string) => void;
}) {
  const sliderId = useId();
  const pair = resolveViewshedScenarioPair(spot);
  const initialMix = pair && spot.defaultScenarioTag === pair.elevatedScenario.tag ? 1 : 0;

  const [viewMode, setViewMode] = useState<PaleoViewshedViewMode>("diorama");
  const [seaMix, setSeaMix] = useState<number>(initialMix);
  const [visibleOnly, setVisibleOnly] = useState<boolean>(false);
  const [activeLandmarkName, setActiveLandmarkName] = useState<string | null>(
    spot.dioramaLandmarks[0]?.name ?? null,
  );

  const handleSelectLandmark = (landmark: PaleoViewshedLandmark) => {
    setActiveLandmarkName(landmark.name);
    if (landmark.targetSpotId && onSelectSpot) {
      onSelectSpot(landmark.targetSpotId);
    }
  };

  return (
    <PaleoViewshedCardView
      spot={spot}
      viewMode={viewMode}
      seaMix={seaMix}
      visibleOnly={visibleOnly}
      activeLandmarkName={activeLandmarkName}
      sliderId={sliderId}
      onChangeViewMode={setViewMode}
      onChangeSeaMix={setSeaMix}
      onToggleVisibleOnly={setVisibleOnly}
      onFocusLandmark={setActiveLandmarkName}
      onSelectLandmark={handleSelectLandmark}
    />
  );
}

/**
 * 事前生成された古代視界（Plan B: 純粋地形 WebP + マニフェスト + SVG/HTML オーバーレイ）カード。
 * O(1) 辞書引きで対象スポット以外では null を返し、UI を非表示にする。
 */
export const PaleoViewshedCard = memo(function PaleoViewshedCard({
  spotId,
  onSelectSpot,
}: PaleoViewshedCardProps) {
  const spot = resolveViewshedForSpot(spotId);
  if (!spot) return null;

  return <PaleoViewshedCardInner key={spot.spotId} spot={spot} onSelectSpot={onSelectSpot} />;
});
