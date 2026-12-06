"use client";

import type { PaleoViewshedTourNav } from "@/domain/paleo-viewshed";
import styles from "./paleo-viewshed-card.module.css";

export type PaleoViewshedViewMode = "eye" | "diorama" | "concept";

function stopPointerDown(event: { stopPropagation: () => void }): void {
  event.stopPropagation();
}

export function renderPaleoViewshedControls({
  currentSpotId,
  viewMode,
  hasConcept,
  showPins,
  visibleOnly,
  tourNav,
  onNavigateSpot,
  onChangeViewMode,
  onTogglePins,
  onToggleVisibleOnly,
}: {
  currentSpotId: string;
  viewMode: PaleoViewshedViewMode;
  hasConcept: boolean;
  showPins: boolean;
  visibleOnly: boolean;
  tourNav?: PaleoViewshedTourNav | null;
  onNavigateSpot?: (spotId: string) => void;
  onChangeViewMode: (mode: PaleoViewshedViewMode) => void;
  onTogglePins?: (show: boolean) => void;
  onToggleVisibleOnly: (visibleOnly: boolean) => void;
}) {
  return (
    <>
      {tourNav && tourNav.total > 1 && onNavigateSpot ? (
        <nav
          className={styles.viewshedTourBar}
          aria-label="3D古代視界スポット巡回"
          data-testid="paleo-viewshed-tour"
        >
          <button
            type="button"
            data-viewshed-tour="prev"
            className={styles.viewshedTourBtn}
            title={`前へ: ${tourNav.prevName}`}
            aria-label={`前の3D地点: ${tourNav.prevName}`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onNavigateSpot(tourNav.prevSpotId);
            }}
          >
            ‹ 前へ
          </button>
          <select
            data-viewshed-tour="select"
            className={styles.viewshedTourSelect}
            aria-label="3D視界スポットを選択"
            value={currentSpotId}
            onPointerDown={stopPointerDown}
            onChange={(event) => {
              event.stopPropagation();
              onNavigateSpot(event.target.value);
            }}
          >
            {tourNav.items.map((item) => (
              <option key={item.spotId} value={item.spotId}>
                {item.index + 1}/{tourNav.total} {item.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-viewshed-tour="next"
            className={styles.viewshedTourBtn}
            title={`次へ: ${tourNav.nextName}`}
            aria-label={`次の3D地点: ${tourNav.nextName}`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onNavigateSpot(tourNav.nextSpotId);
            }}
          >
            次へ ›
          </button>
        </nav>
      ) : null}

      <div className={styles.viewshedToolbar}>
        <div className={styles.viewshedSegmented} role="group" aria-label="視点切替">
          {hasConcept ? (
            <button
              type="button"
              data-viewshed-mode="concept"
              aria-pressed={viewMode === "concept"}
              className={`${styles.viewshedSegmentBtn} ${
                viewMode === "concept" ? styles.viewshedSegmentBtnActive : ""
              }`}
              onPointerDown={stopPointerDown}
              onClick={(event) => {
                event.stopPropagation();
                onChangeViewMode("concept");
              }}
            >
              🎨 古代景観 (+5m)
            </button>
          ) : null}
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

        <div className={styles.viewshedSegmented} role="group" aria-label="ピン・見通し表示">
          <button
            type="button"
            data-viewshed-pins-toggle="true"
            aria-pressed={showPins}
            className={`${styles.viewshedSegmentBtn} ${
              showPins ? styles.viewshedSegmentBtnActive : ""
            }`}
            onPointerDown={stopPointerDown}
            onClick={(event) => {
              event.stopPropagation();
              onTogglePins?.(!showPins);
            }}
          >
            📍 地形ピン
          </button>
          {showPins ? (
            <>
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
                すべて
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
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
