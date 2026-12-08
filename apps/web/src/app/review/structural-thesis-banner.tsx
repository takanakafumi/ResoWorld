"use client";

import { useState } from "react";
import { getTopicStructuralGuide } from "@/domain/lenses/structural-guides";
import { resolveTopicVisual } from "@/domain/lenses/topic-visuals";
import { getAssetPath } from "./map-style";
import { TopicVisualLightbox } from "./topic-visual-lightbox";
import styles from "./structural-thesis-banner.module.css";

export function StructuralThesisBanner({
  topic,
}: {
  topic: {
    id: string;
    label?: string;
    description?: string;
  };
}) {
  const [trackedTopicId, setTrackedTopicId] = useState(topic.id);
  const [isOpen, setIsOpen] = useState(false);
  const [isVisualOpen, setIsVisualOpen] = useState(false);

  if (trackedTopicId !== topic.id) {
    setTrackedTopicId(topic.id);
    setIsOpen(false);
    setIsVisualOpen(false);
  }

  const guide = getTopicStructuralGuide(topic);
  const visual = resolveTopicVisual(topic.id);
  const displayLabel = topic.label ?? visual?.topicId ?? "";

  return (
    <>
      <div className={styles.lensStructuralThesisBanner}>
        <div className={styles.lensStructuralThesisHeader}>
          {visual ? (
            <button
              type="button"
              data-topic-visual-trigger="true"
              data-topic-id={topic.id}
              className={styles.lensTopicVisualTrigger}
              aria-label={`${displayLabel}の象徴イメージを拡大表示`}
              title="クリックしてトピック象徴イメージ（AI生成）を拡大表示"
              onClick={(event) => {
                event.stopPropagation();
                setIsVisualOpen(true);
              }}
            >
              <img
                src={getAssetPath(visual.imageUrl)}
                alt={visual.alt}
                className={styles.lensTopicVisualThumb}
                loading="lazy"
                decoding="async"
              />
              <span className={styles.lensTopicVisualTag} aria-hidden="true">
                {visual.sourceKind === "dem-assisted-ai" ? "3D·AI ⤢" : "AI像 ⤢"}
              </span>
            </button>
          ) : null}

          <div className={styles.lensStructuralThesisMain}>
            <span className={styles.lensStructuralThesisIcon}>💡</span>
            <span className={styles.lensStructuralThesisText}>{guide.thesis}</span>
          </div>

          {guide.readingGuide ? (
            <button
              type="button"
              className={styles.lensStructuralGuideToggle}
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              title="この構造図の読み方と視点を表示"
            >
              🧭 {isOpen ? "見方を閉じる" : "この図の見方"}
            </button>
          ) : null}
        </div>

        {isOpen && guide.readingGuide ? (
          <div className={styles.lensStructuralReadingGuideBox}>
            <strong>【図の読み解き方】</strong> {guide.readingGuide}
          </div>
        ) : null}
      </div>

      {visual ? (
        <TopicVisualLightbox
          open={isVisualOpen}
          topicLabel={displayLabel}
          visual={visual}
          onClose={() => setIsVisualOpen(false)}
        />
      ) : null}
    </>
  );
}
