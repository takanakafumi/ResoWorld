"use client";

import { useEffect, useId, useRef } from "react";
import type { LensTopicVisual } from "@/domain/lenses/topic-visuals";
import { getAssetPath } from "./map-style";
import styles from "./topic-visual-lightbox.module.css";

export type TopicVisualLightboxProps = {
  open: boolean;
  topicLabel: string;
  visual: LensTopicVisual;
  onClose: () => void;
};

/**
 * ネイティブ `<dialog>` (`showModal()` + `closedby="any"`) による LENS トピック象徴イメージ拡大ビュー。
 * 一次観察・実測データではなく生成AI補完の概念イメージであることをバッジと注記で明示する。
 */
export function TopicVisualLightbox({
  open,
  topicLabel,
  visual,
  onClose,
}: TopicVisualLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === "function") {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onCloseRef.current();
    };
    dialog.addEventListener("close", handleClose);

    let cleanupBackdropFallback: (() => void) | undefined;
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      const handlePointerDown = (event: PointerEvent) => {
        pressedOutside = isOutside(event);
      };
      const handlePointerUp = (event: PointerEvent) => {
        if (pressedOutside && isOutside(event) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", handlePointerDown);
      dialog.addEventListener("pointerup", handlePointerUp);
      cleanupBackdropFallback = () => {
        dialog.removeEventListener("pointerdown", handlePointerDown);
        dialog.removeEventListener("pointerup", handlePointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupBackdropFallback?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.visualDialog}
      aria-labelledby={titleId}
      data-testid="topic-visual-lightbox"
      data-topic-id={visual.topicId}
      {...({ closedby: "any" } as Record<string, string>)}
      onClick={(event) => event.stopPropagation()}
    >
      <header className={styles.visualHeader}>
        <div className={styles.visualHeaderLeft}>
          <div className={styles.visualBadges}>
            <span className={styles.visualAiBadge}>🎨 トピック象徴イメージ (AI生成)</span>
            {visual.sourceKind === "dem-assisted-ai" ? (
              <span className={styles.visualDemBadge}>🏔️ 3D地形補助</span>
            ) : null}
            <span className={styles.visualEraTag}>{visual.eraTag}</span>
          </div>
          <h1 id={titleId} className={styles.visualTitle}>
            {topicLabel}
          </h1>
        </div>
        <button
          type="button"
          className={styles.visualCloseBtn}
          aria-label="象徴イメージを閉じる"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            if (dialogRef.current?.open) {
              dialogRef.current.close();
            } else {
              onClose();
            }
          }}
        >
          ×
        </button>
      </header>
      <div className={styles.visualBody}>
        <div className={styles.visualFrame}>
          <img
            src={getAssetPath(visual.imageUrl)}
            alt={visual.alt}
            className={styles.visualImg}
            decoding="async"
          />
        </div>
        <p className={styles.visualCaption}>{visual.caption}</p>
        <p className={styles.visualDisclaimer}>{visual.disclaimer}</p>
      </div>
    </dialog>
  );
}
