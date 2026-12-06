"use client";

import { memo, useCallback, useEffect, useId, useState, type CSSProperties } from "react";
import {
  PALEO_VIEWSHED_MANIFEST,
  filterViewshedLandmarks,
  hasPaleoConceptForSpot,
  hasViewshedForSpot,
  resolveInitialViewshedSeaMix,
  resolveViewshedForSpot,
  resolveViewshedScenarioPair,
  resolveViewshedTourNav,
  type PaleoViewshedLandmark,
  type PaleoViewshedSpot,
  type PaleoViewshedTourNav,
} from "@/domain/paleo-viewshed";
import { getAssetPath } from "./map-style";
import { PaleoViewshedConceptBar } from "./paleo-viewshed-concept-bar";
import {
  clampCurtainPercent,
  DEFAULT_CONCEPT_CURTAIN_PERCENT,
  PaleoViewshedConceptStage,
  resolveEffectiveConceptCompareMode,
  type PaleoConceptCompareMode,
} from "./paleo-viewshed-concept-stage";
import {
  renderPaleoViewshedControls,
  type PaleoViewshedViewMode,
} from "./paleo-viewshed-controls";
import { PaleoViewshedLightbox } from "./paleo-viewshed-lightbox";
import styles from "./paleo-viewshed-card.module.css";

export type { PaleoConceptCompareMode, PaleoViewshedViewMode };

export type PaleoViewshedCardProps = {
  spotId: string;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
};

export type PaleoViewshedCardViewProps = {
  spot: PaleoViewshedSpot;
  variant?: "inline" | "lightbox";
  viewMode: PaleoViewshedViewMode;
  seaMix: number;
  visibleOnly: boolean;
  showConceptPins?: boolean;
  conceptCompareMode?: PaleoConceptCompareMode;
  conceptCurtainPercent?: number;
  activeLandmarkName: string | null;
  sliderId: string;
  tourNav?: PaleoViewshedTourNav | null;
  onNavigateSpot?: (spotId: string) => void;
  onOpenLightbox?: () => void;
  onChangeViewMode: (mode: PaleoViewshedViewMode) => void;
  onChangeSeaMix: (value: number) => void;
  onToggleVisibleOnly: (visibleOnly: boolean) => void;
  onToggleConceptPins?: (show: boolean) => void;
  onChangeConceptCompareMode?: (mode: PaleoConceptCompareMode) => void;
  onChangeConceptCurtainPercent?: (percent: number) => void;
  onFocusLandmark: (name: string) => void;
  onLeaveLandmark?: () => void;
  onSelectLandmark: (landmark: PaleoViewshedLandmark) => void;
};

function stopPointerDown(event: { stopPropagation: () => void }): void {
  event.stopPropagation();
}

export function PaleoViewshedCardView({
  spot,
  variant = "inline",
  viewMode,
  seaMix,
  visibleOnly,
  showConceptPins = false,
  conceptCompareMode = "single",
  conceptCurtainPercent = DEFAULT_CONCEPT_CURTAIN_PERCENT,
  activeLandmarkName,
  sliderId,
  tourNav,
  onNavigateSpot,
  onOpenLightbox,
  onChangeViewMode,
  onChangeSeaMix,
  onToggleVisibleOnly,
  onToggleConceptPins,
  onChangeConceptCompareMode,
  onChangeConceptCurtainPercent,
  onFocusLandmark,
  onLeaveLandmark,
  onSelectLandmark,
}: PaleoViewshedCardViewProps) {
  const pair = resolveViewshedScenarioPair(spot);
  if (!pair) return null;

  const hasConcept = hasPaleoConceptForSpot(spot);
  const effectiveViewMode: PaleoViewshedViewMode =
    viewMode === "concept" && !hasConcept ? "diorama" : viewMode;
  const isConceptMode = effectiveViewMode === "concept" && Boolean(spot.paleoConcept);
  const effectiveCompareMode = resolveEffectiveConceptCompareMode(conceptCompareMode, variant);
  const clampedCurtainPercent = clampCurtainPercent(conceptCurtainPercent);

  const { baseScenario, elevatedScenario } = pair;
  const baseUrl = effectiveViewMode === "eye" ? baseScenario.eyeUrl : baseScenario.dioramaUrl;
  const elevatedUrl =
    effectiveViewMode === "eye" ? elevatedScenario.eyeUrl : elevatedScenario.dioramaUrl;
  const aspectRatio =
    effectiveViewMode === "eye" ? spot.eyeCamera.aspectRatio : spot.dioramaCamera.aspectRatio;

  const rawLandmarks =
    effectiveViewMode === "eye" ? spot.eyeLandmarks : spot.dioramaLandmarks;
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
  const showOverlayGeometry =
    effectiveViewMode === "diorama" || (isConceptMode && showConceptPins);
  const showStagePins = effectiveViewMode !== "concept" || showConceptPins;

  return (
    <section
      className={styles.viewshedCard}
      data-testid={variant === "lightbox" ? "paleo-viewshed-card-lightbox" : "paleo-viewshed-card"}
      data-spot-id={spot.spotId}
      aria-label={`${spot.title}の古代視界`}
    >
      {variant === "inline" ? (
        <div className={styles.viewshedHeader}>
          <div>
            <div className={styles.viewshedTitleRow}>
              <span aria-hidden="true">🏔️</span>
              <span>{spot.title}</span>
            </div>
            <p className={styles.viewshedSubtitle}>{spot.subtitle}</p>
          </div>
          <div className={styles.viewshedHeaderActions}>
            <span className={styles.viewshedBadge}>古代視界</span>
            {onOpenLightbox ? (
              <button
                type="button"
                data-viewshed-expand="true"
                className={styles.viewshedExpandBtn}
                aria-label="3D古代視界を拡大表示"
                onPointerDown={stopPointerDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenLightbox();
                }}
              >
                <span aria-hidden="true">⤢</span>
                <span>拡大</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {renderPaleoViewshedControls({
        currentSpotId: spot.spotId,
        viewMode: effectiveViewMode,
        hasConcept,
        showConceptPins,
        visibleOnly,
        tourNav,
        onNavigateSpot,
        onChangeViewMode,
        onToggleVisibleOnly,
      })}

      {(() => {
        const stageOverlay = (
          <>
            {showOverlayGeometry ? (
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

            {showStagePins ? (
              <div className={styles.viewshedPinLayer}>
                {showOverlayGeometry && spot.observer.dioramaProj.inFrame ? (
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
                      onMouseLeave={() => onLeaveLandmark?.()}
                      onBlur={() => onLeaveLandmark?.()}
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
            ) : null}
          </>
        );

        return isConceptMode && spot.paleoConcept ? (
          <PaleoViewshedConceptStage
            spot={spot}
            concept={spot.paleoConcept}
            demElevatedUrl={elevatedScenario.dioramaUrl}
            demElevatedLabel={elevatedScenario.label}
            aspectRatio={aspectRatio}
            compareMode={effectiveCompareMode}
            curtainPercent={clampedCurtainPercent}
            showPins={showConceptPins}
            inFrameLandmarks={inFrameLandmarks}
            activeLandmarkName={activeLandmark?.name ?? null}
            onChangeCurtainPercent={(nextPercent) => onChangeConceptCurtainPercent?.(nextPercent)}
          >
            {effectiveCompareMode !== "side-by-side" ? stageOverlay : null}
          </PaleoViewshedConceptStage>
        ) : (
          <div
            className={styles.viewshedStage}
            style={{ aspectRatio }}
            data-testid="paleo-viewshed-stage"
          >
            <img
              src={getAssetPath(baseUrl)}
              alt={`${spot.title}（${baseScenario.label}・${
                effectiveViewMode === "eye" ? "地上視界" : "鳥瞰ジオラマ"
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
            {stageOverlay}
          </div>
        );
      })()}

      {isConceptMode && spot.paleoConcept ? (
        <PaleoViewshedConceptBar
          concept={spot.paleoConcept}
          variant={variant}
          compareMode={effectiveCompareMode}
          curtainPercent={clampedCurtainPercent}
          showPins={showConceptPins}
          onChangeCompareMode={(nextMode) => onChangeConceptCompareMode?.(nextMode)}
          onChangeCurtainPercent={(nextPercent) => onChangeConceptCurtainPercent?.(nextPercent)}
          onTogglePins={(show) => onToggleConceptPins?.(show)}
          onSwitchToDem={() => onChangeViewMode("diorama")}
        />
      ) : (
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
      )}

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
              onMouseLeave={() => onLeaveLandmark?.()}
              onBlur={() => onLeaveLandmark?.()}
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
  onHoverSpotIds,
}: {
  spot: PaleoViewshedSpot;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
}) {
  const inlineSliderId = useId();
  const lightboxSliderId = useId();
  const tourNav = resolveViewshedTourNav(spot.spotId);

  const [trackedSpotId, setTrackedSpotId] = useState(spot.spotId);
  const [viewMode, setViewMode] = useState<PaleoViewshedViewMode>("diorama");
  const [seaMix, setSeaMix] = useState<number>(() => resolveInitialViewshedSeaMix(spot));
  const [visibleOnly, setVisibleOnly] = useState<boolean>(false);
  const [showConceptPins, setShowConceptPins] = useState<boolean>(false);
  const [conceptCompareMode, setConceptCompareMode] =
    useState<PaleoConceptCompareMode>("single");
  const [conceptCurtainPercent, setConceptCurtainPercent] = useState<number>(
    DEFAULT_CONCEPT_CURTAIN_PERCENT,
  );
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [activeLandmarkName, setActiveLandmarkName] = useState<string | null>(
    spot.dioramaLandmarks[0]?.name ?? null,
  );

  if (trackedSpotId !== spot.spotId) {
    const nextMode =
      viewMode === "concept" && !hasPaleoConceptForSpot(spot) ? "diorama" : viewMode;
    setTrackedSpotId(spot.spotId);
    if (nextMode !== viewMode) {
      setViewMode(nextMode);
    }
    setSeaMix(resolveInitialViewshedSeaMix(spot));
    setActiveLandmarkName(
      (nextMode === "eye" ? spot.eyeLandmarks : spot.dioramaLandmarks)[0]?.name ?? null,
    );
  }

  useEffect(() => {
    return () => {
      onHoverSpotIds?.([]);
    };
  }, [spot.spotId, onHoverSpotIds]);

  const handleFocusLandmark = useCallback(
    (name: string) => {
      setActiveLandmarkName(name);
      if (!onHoverSpotIds) return;
      const currentLandmarks =
        viewMode === "eye" ? spot.eyeLandmarks : spot.dioramaLandmarks;
      const match = currentLandmarks.find((lm) => lm.name === name);
      onHoverSpotIds(match?.targetSpotId ? [match.targetSpotId] : []);
    },
    [onHoverSpotIds, viewMode, spot.eyeLandmarks, spot.dioramaLandmarks],
  );

  const handleLeaveLandmark = useCallback(() => {
    onHoverSpotIds?.([]);
  }, [onHoverSpotIds]);

  const handleSelectLandmark = useCallback(
    (landmark: PaleoViewshedLandmark) => {
      setActiveLandmarkName(landmark.name);
      if (landmark.targetSpotId && onSelectSpot) {
        onHoverSpotIds?.([]);
        if (isLightboxOpen && !hasViewshedForSpot(landmark.targetSpotId)) {
          setIsLightboxOpen(false);
        }
        onSelectSpot(landmark.targetSpotId);
      }
    },
    [onSelectSpot, onHoverSpotIds, isLightboxOpen],
  );

  const handleNavigateSpot = useCallback(
    (targetSpotId: string) => {
      if (!onSelectSpot || targetSpotId === spot.spotId) return;
      onHoverSpotIds?.([]);
      onSelectSpot(targetSpotId);
    },
    [onSelectSpot, onHoverSpotIds, spot.spotId],
  );

  const sharedViewProps = {
    spot,
    viewMode,
    seaMix,
    visibleOnly,
    showConceptPins,
    conceptCompareMode,
    conceptCurtainPercent,
    activeLandmarkName,
    tourNav,
    onNavigateSpot: onSelectSpot ? handleNavigateSpot : undefined,
    onChangeViewMode: setViewMode,
    onChangeSeaMix: setSeaMix,
    onToggleVisibleOnly: setVisibleOnly,
    onToggleConceptPins: setShowConceptPins,
    onChangeConceptCompareMode: setConceptCompareMode,
    onChangeConceptCurtainPercent: setConceptCurtainPercent,
    onFocusLandmark: handleFocusLandmark,
    onLeaveLandmark: handleLeaveLandmark,
    onSelectLandmark: handleSelectLandmark,
  };

  return (
    <>
      <PaleoViewshedCardView
        {...sharedViewProps}
        variant="inline"
        sliderId={inlineSliderId}
        onOpenLightbox={() => setIsLightboxOpen(true)}
      />
      <PaleoViewshedLightbox
        open={isLightboxOpen}
        spot={spot}
        onClose={() => setIsLightboxOpen(false)}
      >
        {isLightboxOpen ? (
          <PaleoViewshedCardView
            {...sharedViewProps}
            variant="lightbox"
            sliderId={lightboxSliderId}
          />
        ) : null}
      </PaleoViewshedLightbox>
    </>
  );
}

/**
 * 事前生成された古代視界（Plan B: 純粋地形 WebP + マニフェスト + SVG/HTML オーバーレイ）カード。
 * O(1) 辞書引きで対象スポット以外では null を返し、UI を非表示にする。
 */
export const PaleoViewshedCard = memo(function PaleoViewshedCard({
  spotId,
  onSelectSpot,
  onHoverSpotIds,
}: PaleoViewshedCardProps) {
  const spot = resolveViewshedForSpot(spotId);
  if (!spot) return null;

  return (
    <PaleoViewshedCardInner
      spot={spot}
      onSelectSpot={onSelectSpot}
      onHoverSpotIds={onHoverSpotIds}
    />
  );
});
