"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import type { PaleoViewshedSpot } from "@/domain/paleo-viewshed";
import styles from "./paleo-viewshed-lightbox.module.css";

export type PaleoViewshedLightboxProps = {
  open: boolean;
  spot: PaleoViewshedSpot;
  onClose: () => void;
  children: ReactNode;
};

/**
 * ネイティブ `<dialog>` (`showModal()` + `closedby="any"`) を用いた 3D 古代視界の拡大ライトボックス。
 * フォーカス閉じ込め・Escape・::backdrop・背景スクロール抑止をブラウザ標準の Top Layer 機構に委譲する。
 */
export function PaleoViewshedLightbox({
  open,
  spot,
  onClose,
  children,
}: PaleoViewshedLightboxProps) {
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

    // Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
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
      className={styles.lightboxDialog}
      aria-labelledby={titleId}
      data-testid="paleo-viewshed-lightbox"
      {...({ closedby: "any" } as Record<string, string>)}
      onClick={(event) => event.stopPropagation()}
    >
      <header className={styles.lightboxHeader}>
        <div className={styles.lightboxHeadingGroup}>
          <h1 id={titleId} className={styles.lightboxTitle}>
            <span aria-hidden="true">🏔️</span>
            <span>{spot.title}</span>
          </h1>
          <p className={styles.lightboxSubtitle}>{spot.subtitle}</p>
        </div>
        <button
          type="button"
          className={styles.lightboxCloseBtn}
          aria-label="拡大ビューを閉じる"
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
      <div className={styles.lightboxBody}>{children}</div>
    </dialog>
  );
}
