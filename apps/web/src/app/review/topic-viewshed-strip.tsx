"use client";

import { memo, useCallback, useEffect, useId, useState } from "react";
import {
  resolveTopicViewshedTourNav,
  resolveViewshedsForTopic,
  type TopicViewshedEntry,
} from "@/domain/lenses/topic-viewsheds";
import {
  hasPaleoConceptForSpot,
  resolveInitialViewshedSeaMix,
  resolveViewshedForSpot,
  type PaleoViewshedLandmark,
} from "@/domain/paleo-viewshed";
import { PaleoViewshedCardView, type PaleoViewshedViewMode } from "./paleo-viewshed-card";
import {
  DEFAULT_CONCEPT_CURTAIN_PERCENT,
  type PaleoConceptCompareMode,
} from "./paleo-viewshed-concept-stage";
import { PaleoViewshedLightbox } from "./paleo-viewshed-lightbox";
import styles from "./topic-viewshed-strip.module.css";

export type TopicViewshedStripProps = {
  topicId: string;
  topicLabel: string;
  selectedSpotId?: string;
  onSelectSpot?: (spotId: string) => void;
  onHoverSpotIds?: (spotIds: readonly string[]) => void;
};

/**
 * LENS トピック文脈から関連地点の 3D 古代地形・視界（鳥瞰ジオラマ中心）へ
 * 1 クリックでアクセスできる横断エントリーストリップ。
 * 既存の事前生成済み 3D アセットをそのまま活用する（第 1 段階: Topic ⇔ Spot 3D 連携）。
 */
export const TopicViewshedStrip = memo(function TopicViewshedStrip({
  topicId,
  topicLabel,
  selectedSpotId,
  onSelectSpot,
  onHoverSpotIds,
}: TopicViewshedStripProps) {
  const entries = resolveViewshedsForTopic(topicId);
  const sliderId = useId();

  const [trackedTopicId, setTrackedTopicId] = useState(topicId);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<PaleoViewshedViewMode>("diorama");
  const [seaMix, setSeaMix] = useState<number>(0);
  const [visibleOnly, setVisibleOnly] = useState<boolean>(false);
  const [showConceptPins, setShowConceptPins] = useState<boolean>(false);
  const [conceptCompareMode, setConceptCompareMode] =
    useState<PaleoConceptCompareMode>("single");
  const [conceptCurtainPercent, setConceptCurtainPercent] = useState<number>(
    DEFAULT_CONCEPT_CURTAIN_PERCENT,
  );
  const [activeLandmarkName, setActiveLandmarkName] = useState<string | null>(null);

  if (trackedTopicId !== topicId) {
    setTrackedTopicId(topicId);
    setActiveSpotId(null);
    setViewMode("diorama");
    setVisibleOnly(false);
    setShowConceptPins(false);
    setConceptCompareMode("single");
    setConceptCurtainPercent(DEFAULT_CONCEPT_CURTAIN_PERCENT);
    setActiveLandmarkName(null);
  }

  useEffect(() => {
    return () => {
      onHoverSpotIds?.([]);
    };
  }, [topicId, onHoverSpotIds]);

  const activeEntry = activeSpotId
    ? entries.find((entry) => entry.spotId === activeSpotId) ?? null
    : null;
  const activeSpot = activeEntry?.spot ?? null;
  const fallbackSpot = entries[0]?.spot ?? null;
  const tourNav = activeSpot ? resolveTopicViewshedTourNav(topicId, activeSpot.spotId) : null;

  const handleOpenEntry = useCallback(
    (entry: TopicViewshedEntry) => {
      onHoverSpotIds?.([]);
      setActiveSpotId(entry.spotId);
      setViewMode("diorama");
      setSeaMix(resolveInitialViewshedSeaMix(entry.spot));
      setVisibleOnly(false);
      setShowConceptPins(false);
      setConceptCompareMode("single");
      setConceptCurtainPercent(DEFAULT_CONCEPT_CURTAIN_PERCENT);
      setActiveLandmarkName(entry.spot.dioramaLandmarks[0]?.name ?? null);
    },
    [onHoverSpotIds],
  );

  const handleCloseLightbox = useCallback(() => {
    onHoverSpotIds?.([]);
    setActiveSpotId(null);
  }, [onHoverSpotIds]);

  const handleChangeViewMode = useCallback(
    (nextMode: PaleoViewshedViewMode) => {
      setViewMode(nextMode);
      if (activeSpot) {
        const nextList =
          nextMode === "eye" ? activeSpot.eyeLandmarks : activeSpot.dioramaLandmarks;
        setActiveLandmarkName(nextList[0]?.name ?? null);
      }
    },
    [activeSpot],
  );

  const handleFocusLandmark = useCallback(
    (name: string) => {
      setActiveLandmarkName(name);
      if (!onHoverSpotIds || !activeSpot) return;
      const list = viewMode === "eye" ? activeSpot.eyeLandmarks : activeSpot.dioramaLandmarks;
      const match = list.find((lm) => lm.name === name);
      onHoverSpotIds(match?.targetSpotId ? [match.targetSpotId] : []);
    },
    [onHoverSpotIds, activeSpot, viewMode],
  );

  const handleLeaveLandmark = useCallback(() => {
    onHoverSpotIds?.([]);
  }, [onHoverSpotIds]);

  const handleNavigateSpot = useCallback(
    (targetSpotId: string) => {
      const targetSpot = resolveViewshedForSpot(targetSpotId);
      if (!targetSpot) return;
      onHoverSpotIds?.([]);
      const nextMode =
        viewMode === "concept" && !hasPaleoConceptForSpot(targetSpot) ? "diorama" : viewMode;
      setActiveSpotId(targetSpotId);
      setViewMode(nextMode);
      setSeaMix(resolveInitialViewshedSeaMix(targetSpot));
      const nextList =
        nextMode === "eye" ? targetSpot.eyeLandmarks : targetSpot.dioramaLandmarks;
      setActiveLandmarkName(nextList[0]?.name ?? null);
    },
    [onHoverSpotIds, viewMode],
  );

  const handleSelectLandmark = useCallback(
    (landmark: PaleoViewshedLandmark) => {
      setActiveLandmarkName(landmark.name);
      if (!landmark.targetSpotId) return;
      onHoverSpotIds?.([]);

      const inTopicViewshed = entries.some((entry) => entry.spotId === landmark.targetSpotId);
      if (inTopicViewshed) {
        handleNavigateSpot(landmark.targetSpotId);
      } else {
        setActiveSpotId(null);
      }

      onSelectSpot?.(landmark.targetSpotId);
    },
    [entries, handleNavigateSpot, onHoverSpotIds, onSelectSpot],
  );

  if (entries.length === 0 || !fallbackSpot) return null;

  return (
    <>
      <section
        className={styles.topicViewshedStrip}
        data-testid="topic-viewshed-strip"
        data-topic-id={topicId}
        aria-label={`${topicLabel}の3D古代地形・視界`}
      >
        <div className={styles.topicViewshedHeader}>
          <div className={styles.topicViewshedTitleGroup}>
            <span className={styles.topicViewshedBadge}>
              <span aria-hidden="true">🏔️</span>
              <span>3D 古代地形・視界</span>
            </span>
            <span className={styles.topicViewshedCaption}>
              関連する主要地点の鳥瞰ジオラマ・地上視界（+5m 海進比較対応）を開きます
            </span>
          </div>
        </div>

        <div className={styles.topicViewshedChips}>
          {entries.map((entry) => {
            const isSelected = selectedSpotId === entry.spotId;
            return (
              <button
                key={entry.spotId}
                type="button"
                data-topic-viewshed-spot={entry.spotId}
                className={`${styles.topicViewshedChip} ${
                  isSelected ? styles.topicViewshedChipActive : ""
                }`}
                onMouseEnter={() => onHoverSpotIds?.([entry.spotId])}
                onMouseLeave={() => onHoverSpotIds?.([])}
                onFocus={() => onHoverSpotIds?.([entry.spotId])}
                onBlur={() => onHoverSpotIds?.([])}
                onClick={() => handleOpenEntry(entry)}
                title={`${entry.spot.title} — ${entry.spot.subtitle}`}
              >
                <span aria-hidden="true">🏔️</span>
                <span>{entry.spot.observer.name}</span>
                {entry.isRootNode ? (
                  <span className={styles.topicViewshedChipRoot}>主座</span>
                ) : null}
                <span className={styles.topicViewshedChipExpand} aria-hidden="true">
                  ⤢
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <PaleoViewshedLightbox
        open={Boolean(activeSpot)}
        spot={activeSpot ?? fallbackSpot}
        onClose={handleCloseLightbox}
      >
        {activeSpot ? (
          <PaleoViewshedCardView
            spot={activeSpot}
            variant="lightbox"
            viewMode={viewMode}
            seaMix={seaMix}
            visibleOnly={visibleOnly}
            showConceptPins={showConceptPins}
            conceptCompareMode={conceptCompareMode}
            conceptCurtainPercent={conceptCurtainPercent}
            activeLandmarkName={activeLandmarkName}
            sliderId={sliderId}
            tourNav={tourNav}
            onNavigateSpot={handleNavigateSpot}
            onChangeViewMode={handleChangeViewMode}
            onChangeSeaMix={setSeaMix}
            onToggleVisibleOnly={setVisibleOnly}
            onToggleConceptPins={setShowConceptPins}
            onChangeConceptCompareMode={setConceptCompareMode}
            onChangeConceptCurtainPercent={setConceptCurtainPercent}
            onFocusLandmark={handleFocusLandmark}
            onLeaveLandmark={handleLeaveLandmark}
            onSelectLandmark={handleSelectLandmark}
          />
        ) : null}
      </PaleoViewshedLightbox>
    </>
  );
});
