"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { ScreenPoint } from "@/domain/map/convex-hull";
import {
  projectSanctuaryComplexEnclosure,
  type SanctuaryEnclosureGeometry,
  type VisibleSanctuaryComplexState,
} from "@/domain/map/sanctuary-map-overlay";

type PillRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

function rectsOverlap(a: PillRect, b: PillRect, pad = 4): boolean {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  );
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function traceEnclosurePath(
  ctx: CanvasRenderingContext2D,
  geometry: SanctuaryEnclosureGeometry,
) {
  switch (geometry.kind) {
    case "circle": {
      ctx.beginPath();
      ctx.arc(geometry.cx, geometry.cy, geometry.radiusPx, 0, Math.PI * 2);
      ctx.closePath();
      return;
    }
    case "capsule": {
      const dx = geometry.bx - geometry.ax;
      const dy = geometry.by - geometry.ay;
      const angle = Math.atan2(dy, dx);
      const r = geometry.radiusPx;
      ctx.beginPath();
      ctx.arc(geometry.ax, geometry.ay, r, angle + Math.PI / 2, angle + (3 * Math.PI) / 2);
      ctx.arc(geometry.bx, geometry.by, r, angle - Math.PI / 2, angle + Math.PI / 2);
      ctx.closePath();
      return;
    }
    case "rounded-hull": {
      const verts: readonly ScreenPoint[] = geometry.vertices;
      if (verts.length < 3) return;
      ctx.beginPath();
      const firstMidX = (verts[verts.length - 1].x + verts[0].x) / 2;
      const firstMidY = (verts[verts.length - 1].y + verts[0].y) / 2;
      ctx.moveTo(firstMidX, firstMidY);
      for (let i = 0; i < verts.length; i++) {
        const curr = verts[i];
        const next = verts[(i + 1) % verts.length];
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      ctx.closePath();
      return;
    }
    default: {
      const _exhaustive: never = geometry;
      throw new Error(`Unsupported enclosure geometry: ${String(_exhaustive)}`);
    }
  }
}

function isGeometryInViewport(
  geometry: SanctuaryEnclosureGeometry,
  width: number,
  height: number,
  margin = 48,
): boolean {
  switch (geometry.kind) {
    case "circle":
      return (
        geometry.cx + geometry.radiusPx >= -margin &&
        geometry.cx - geometry.radiusPx <= width + margin &&
        geometry.cy + geometry.radiusPx >= -margin &&
        geometry.cy - geometry.radiusPx <= height + margin
      );
    case "capsule": {
      const minX = Math.min(geometry.ax, geometry.bx) - geometry.radiusPx;
      const maxX = Math.max(geometry.ax, geometry.bx) + geometry.radiusPx;
      const minY = Math.min(geometry.ay, geometry.by) - geometry.radiusPx;
      const maxY = Math.max(geometry.ay, geometry.by) + geometry.radiusPx;
      return maxX >= -margin && minX <= width + margin && maxY >= -margin && minY <= height + margin;
    }
    case "rounded-hull": {
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const v of geometry.vertices) {
        if (v.x < minX) minX = v.x;
        if (v.x > maxX) maxX = v.x;
        if (v.y < minY) minY = v.y;
        if (v.y > maxY) maxY = v.y;
      }
      return maxX >= -margin && minX <= width + margin && maxY >= -margin && minY <= height + margin;
    }
  }
}

function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchor: ScreenPoint,
  canvasWidth: number,
  canvasHeight: number,
  isFocused: boolean,
  placedRects: PillRect[],
) {
  ctx.save();
  ctx.font = isFocused
    ? '700 11.5px -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif'
    : '600 10.5px -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = isFocused ? 9 : 7;
  const pillH = isFocused ? 23 : 20;
  const pillW = Math.min(Math.ceil(metrics.width) + padX * 2, Math.max(120, canvasWidth - 16));

  let x = anchor.x - pillW / 2;
  x = Math.max(8, Math.min(x, canvasWidth - pillW - 8));
  let y = anchor.y - pillH / 2;
  y = Math.max(8, Math.min(y, canvasHeight - pillH - 8));

  const rect: PillRect = { left: x, top: y, right: x + pillW, bottom: y + pillH };
  if (!isFocused && placedRects.some((existing) => rectsOverlap(existing, rect))) {
    ctx.restore();
    return;
  }
  placedRects.push(rect);

  drawRoundedRectPath(ctx, x, y, pillW, pillH, pillH / 2);
  ctx.fillStyle = isFocused ? "rgba(28, 19, 6, 0.94)" : "rgba(18, 14, 7, 0.88)";
  ctx.fill();
  ctx.strokeStyle = isFocused ? "rgba(253, 224, 71, 0.95)" : "rgba(251, 191, 36, 0.72)";
  ctx.lineWidth = isFocused ? 1.5 : 1.1;
  ctx.setLineDash([]);
  ctx.stroke();

  ctx.fillStyle = isFocused ? "#fef3c7" : "#fde68a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + pillW / 2, y + pillH / 2 + 0.5, pillW - padX * 2 + 2);
  ctx.restore();
}

/**
 * 複合聖域（SanctuaryComplex）の選択的結界（circle / capsule / rounded-hull）を
 * 専用 2D Canvas オーバーレイへ描画し、MapLibre の毎フレーム `render` イベントに同期するフック。
 *
 * - 常時は非表示（mode === "none"）、ホバー・選択時は該当聖域のみ（mode === "focused"）、
 *   「複合聖域・結界」フィルタ選択時は全17聖域群（mode === "all-complexes"）を描画する。
 * - ADR-0028 準拠: 非移動関係として折れ線を描かず、2拠点以下も capsule / circle の面で表現する。
 */
export function useSanctuaryComplexOverlay({
  map,
  mapRevision,
  canvasRef,
  overlayState,
}: {
  map: MapLibreMap | null;
  mapRevision: number;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  overlayState: VisibleSanctuaryComplexState;
}) {
  const stateRef = useRef(overlayState);
  stateRef.current = overlayState;

  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!mapRevision || !map) return;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width <= 0 || height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const currentState = stateRef.current;
      if (currentState.mode === "none" || currentState.descriptors.length === 0) {
        return;
      }

      const unfocusedItems: Array<{
        descriptor: VisibleSanctuaryComplexState["descriptors"][number];
        geometry: SanctuaryEnclosureGeometry;
      }> = [];
      const focusedItems: Array<{
        descriptor: VisibleSanctuaryComplexState["descriptors"][number];
        geometry: SanctuaryEnclosureGeometry;
      }> = [];

      for (const descriptor of currentState.descriptors) {
        const geometry = projectSanctuaryComplexEnclosure(descriptor, map);
        if (!geometry || !isGeometryInViewport(geometry, width, height)) {
          continue;
        }
        if (currentState.focusedComplexIds.has(descriptor.complexId)) {
          focusedItems.push({ descriptor, geometry });
        } else {
          unfocusedItems.push({ descriptor, geometry });
        }
      }

      // Draw unfocused enclosures first, focused enclosures last (on top)
      const renderEnclosure = (
        geometry: SanctuaryEnclosureGeometry,
        isFocused: boolean,
      ) => {
        ctx.save();
        traceEnclosurePath(ctx, geometry);
        ctx.fillStyle = isFocused
          ? "rgba(245, 158, 11, 0.22)"
          : "rgba(245, 158, 11, 0.13)";
        ctx.fill();

        ctx.strokeStyle = isFocused
          ? "rgba(253, 224, 71, 0.96)"
          : "rgba(251, 191, 36, 0.72)";
        ctx.lineWidth = isFocused ? 2.3 : 1.7;
        ctx.setLineDash(isFocused ? [7, 4] : [6, 4]);
        ctx.stroke();

        if (isFocused) {
          ctx.setLineDash([]);
          for (const pt of geometry.memberPoints) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.isPrimary ? 10 : 7.5, 0, Math.PI * 2);
            ctx.fillStyle = pt.isPrimary
              ? "rgba(253, 224, 71, 0.28)"
              : "rgba(251, 191, 36, 0.22)";
            ctx.fill();
            ctx.strokeStyle = pt.isPrimary
              ? "rgba(254, 240, 138, 0.95)"
              : "rgba(251, 191, 36, 0.85)";
            ctx.lineWidth = pt.isPrimary ? 1.8 : 1.3;
            ctx.stroke();
          }
        }
        ctx.restore();
      };

      for (const item of unfocusedItems) {
        renderEnclosure(item.geometry, false);
      }
      for (const item of focusedItems) {
        renderEnclosure(item.geometry, true);
      }

      // Reserve pill collision space for focused complexes first so focused labels always win
      const placedRects: PillRect[] = [];
      for (const item of focusedItems) {
        const d = item.descriptor;
        const label = `⛩️ ${d.complexName}（${d.totalMemberCount}拠点 · 圏${d.landscapeEraCount}層×${d.unionDevotionCount}相）`;
        drawLabelPill(ctx, label, item.geometry.labelAnchor, width, height, true, placedRects);
      }
      for (const item of unfocusedItems) {
        const d = item.descriptor;
        const shortName = d.complexName.replace(/\s*聖域群$/, "");
        const label = `⛩️ ${shortName} (${d.totalMemberCount})`;
        drawLabelPill(ctx, label, item.geometry.labelAnchor, width, height, false, placedRects);
      }
    };

    drawRef.current = draw;
    draw();

    map.on("render", draw);
    map.on("resize", draw);

    const canvas = canvasRef.current;
    const resizeObserver =
      canvas && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => draw())
        : null;
    if (canvas && resizeObserver) {
      resizeObserver.observe(canvas);
    }

    return () => {
      map.off("render", draw);
      map.off("resize", draw);
      resizeObserver?.disconnect();
    };
  }, [canvasRef, map, mapRevision]);

  useEffect(() => {
    drawRef.current();
  }, [overlayState]);
}
