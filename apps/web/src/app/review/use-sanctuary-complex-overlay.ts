"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { ScreenPoint } from "@/domain/map/convex-hull";
import {
  offsetSanctuaryEnclosure,
  projectSanctuaryComplexEnclosure,
  resolveSanctuaryVisualDepth,
  type SanctuaryEnclosureGeometry,
  type VisibleSanctuaryComplexState,
} from "@/domain/map/sanctuary-map-overlay";

type PillRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type AtmospherePalette = {
  mistRgb: string;
  deepRgb: string;
  highlightRgb: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
};

const PALETTES: Record<"era" | "devotion", AtmospherePalette> = {
  era: {
    mistRgb: "240, 196, 104",
    deepRgb: "217, 152, 56",
    highlightRgb: "254, 240, 168",
    pillBg: "rgba(24, 17, 7, 0.93)",
    pillBorder: "rgba(240, 196, 104, 0.85)",
    pillText: "#fef3c7",
  },
  devotion: {
    mistRgb: "192, 132, 252",
    deepRgb: "147, 82, 226",
    highlightRgb: "233, 213, 255",
    pillBg: "rgba(22, 12, 34, 0.93)",
    pillBorder: "rgba(192, 132, 252, 0.85)",
    pillText: "#f3e8ff",
  },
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
  margin = 64,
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

function computeGeometryCenter(geometry: SanctuaryEnclosureGeometry): ScreenPoint {
  switch (geometry.kind) {
    case "circle":
      return { x: geometry.cx, y: geometry.cy };
    case "capsule":
      return { x: (geometry.ax + geometry.bx) / 2, y: (geometry.ay + geometry.by) / 2 };
    case "rounded-hull":
      return geometry.centroid;
  }
}

function computeGlowRadius(geometry: SanctuaryEnclosureGeometry): number {
  let raw = 48;
  if (geometry.kind === "circle") {
    raw = geometry.radiusPx * 1.45;
  } else if (geometry.kind === "capsule") {
    raw = Math.hypot(geometry.bx - geometry.ax, geometry.by - geometry.ay) * 0.65 + geometry.radiusPx;
  } else {
    let maxDist = 0;
    for (const v of geometry.vertices) {
      const dist = Math.hypot(v.x - geometry.centroid.x, v.y - geometry.centroid.y);
      if (dist > maxDist) maxDist = dist;
    }
    raw = maxDist * 1.25;
  }
  return Math.max(28, Math.min(140, raw));
}

function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchor: ScreenPoint,
  canvasWidth: number,
  canvasHeight: number,
  isFocused: boolean,
  palette: AtmospherePalette,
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
  ctx.fillStyle = palette.pillBg;
  ctx.fill();
  ctx.strokeStyle = palette.pillBorder;
  ctx.lineWidth = isFocused ? 1.5 : 1.05;
  ctx.stroke();

  ctx.fillStyle = palette.pillText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + pillW / 2, y + pillH / 2 + 0.5, pillW - padX * 2 + 2);
  ctx.restore();
}

function renderSanctuaryAtmosphere(
  ctx: CanvasRenderingContext2D,
  descriptor: VisibleSanctuaryComplexState["descriptors"][number],
  geometry: SanctuaryEnclosureGeometry,
  variant: "ambient" | "inspect" | "focused",
  palette: AtmospherePalette,
  axis: "era" | "devotion",
) {
  const { contourCount, mistIntensity } = resolveSanctuaryVisualDepth(descriptor, axis);
  const mult = variant === "focused" ? 1.55 : variant === "inspect" ? 1.25 : 1.0;

  ctx.save();

  // Layer 1: 3-pass feathered mist fill (soft atmospheric depth without expensive Canvas blur filters)
  const outerMist = offsetSanctuaryEnclosure(geometry, 14);
  traceEnclosurePath(ctx, outerMist);
  ctx.fillStyle = `rgba(${palette.deepRgb}, ${(0.042 * mistIntensity * mult).toFixed(4)})`;
  ctx.fill();

  const midMist = offsetSanctuaryEnclosure(geometry, 6);
  traceEnclosurePath(ctx, midMist);
  ctx.fillStyle = `rgba(${palette.mistRgb}, ${(0.068 * mistIntensity * mult).toFixed(4)})`;
  ctx.fill();

  traceEnclosurePath(ctx, geometry);
  ctx.fillStyle = `rgba(${palette.mistRgb}, ${(0.095 * mistIntensity * mult).toFixed(4)})`;
  ctx.fill();

  // Clipped radial heart glow centered on primary hub (or centroid)
  const primaryPoint =
    geometry.memberPoints.find((pt) => pt.isPrimary) ?? computeGeometryCenter(geometry);
  const glowR = computeGlowRadius(geometry);
  ctx.save();
  traceEnclosurePath(ctx, offsetSanctuaryEnclosure(geometry, 8));
  ctx.clip();
  const gradient = ctx.createRadialGradient(
    primaryPoint.x,
    primaryPoint.y,
    2,
    primaryPoint.x,
    primaryPoint.y,
    glowR,
  );
  gradient.addColorStop(
    0,
    `rgba(${palette.highlightRgb}, ${(0.14 * mistIntensity * mult).toFixed(4)})`,
  );
  gradient.addColorStop(1, `rgba(${palette.mistRgb}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(primaryPoint.x - glowR, primaryPoint.y - glowR, glowR * 2, glowR * 2);
  ctx.restore();

  // Layer 2: Solid stratified contour echoes (1..3 rings scaled by sanctuary depth)
  const ringSpecs =
    variant === "focused"
      ? [
          { offset: 0, width: 1.9, rgb: palette.highlightRgb, alpha: 0.9 },
          { offset: 5.5, width: 1.1, rgb: palette.mistRgb, alpha: 0.48 },
          { offset: 11, width: 0.8, rgb: palette.mistRgb, alpha: 0.25 },
        ]
      : variant === "inspect"
        ? [
            { offset: 0, width: 1.35, rgb: palette.mistRgb, alpha: 0.62 * mistIntensity },
            { offset: 5.5, width: 0.95, rgb: palette.mistRgb, alpha: 0.34 * mistIntensity },
            { offset: 11, width: 0.75, rgb: palette.mistRgb, alpha: 0.18 * mistIntensity },
          ]
        : [
            { offset: 0, width: 1.0, rgb: palette.mistRgb, alpha: 0.34 * mistIntensity },
            { offset: 5.5, width: 0.85, rgb: palette.mistRgb, alpha: 0.2 * mistIntensity },
            { offset: 11, width: 0.7, rgb: palette.mistRgb, alpha: 0.11 * mistIntensity },
          ];

  for (let i = 0; i < contourCount; i++) {
    const spec = ringSpecs[i];
    traceEnclosurePath(ctx, offsetSanctuaryEnclosure(geometry, spec.offset));
    ctx.strokeStyle = `rgba(${spec.rgb}, ${spec.alpha.toFixed(4)})`;
    ctx.lineWidth = spec.width;
    ctx.stroke();
  }

  // Focused member anchor halos
  if (variant === "focused") {
    for (const pt of geometry.memberPoints) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.isPrimary ? 10 : 7.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.isPrimary
        ? `rgba(${palette.highlightRgb}, 0.26)`
        : `rgba(${palette.mistRgb}, 0.20)`;
      ctx.fill();
      ctx.strokeStyle = pt.isPrimary
        ? `rgba(${palette.highlightRgb}, 0.95)`
        : `rgba(${palette.mistRgb}, 0.82)`;
      ctx.lineWidth = pt.isPrimary ? 1.8 : 1.3;
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * 複合聖域（SanctuaryComplex）の気配・結界（霞の面＋層数に応じた淡い等高線リング）を
 * 専用 2D Canvas オーバーレイへ描画し、MapLibre の毎フレーム `render` イベントに同期するフック。
 *
 * - STRATUM 常時（mode === "ambient"）: ラベルも点線も出さず、深い霞と等高線の余韻で重みを伝える。
 * - OVERVIEW 選択・ホバー時（mode === "focused"）: 該当聖域だけ霞が澄み、構成拠点と聖域名が浮かぶ。
 * - 「複合聖域・結界」フィルタ時（mode === "all-complexes"）: 全聖域群＋衝突回避ラベルを表示する。
 * - ADR-0028 準拠: 非移動関係として折れ線を描かず、2拠点以下も capsule / circle の面で表現する。
 */
export function useSanctuaryComplexOverlay({
  map,
  mapRevision,
  canvasRef,
  overlayState,
  paletteAxis = "era",
}: {
  map: MapLibreMap | null;
  mapRevision: number;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  overlayState: VisibleSanctuaryComplexState;
  paletteAxis?: "era" | "devotion";
}) {
  const stateRef = useRef({ overlayState, paletteAxis });
  stateRef.current = { overlayState, paletteAxis };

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

      const { overlayState: currentState, paletteAxis: axis } = stateRef.current;
      if (currentState.mode === "none" || currentState.descriptors.length === 0) {
        return;
      }

      const palette = PALETTES[axis];
      const baseVariant: "ambient" | "inspect" =
        currentState.mode === "all-complexes" ? "inspect" : "ambient";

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

      for (const item of unfocusedItems) {
        renderSanctuaryAtmosphere(ctx, item.descriptor, item.geometry, baseVariant, palette, axis);
      }
      for (const item of focusedItems) {
        renderSanctuaryAtmosphere(ctx, item.descriptor, item.geometry, "focused", palette, axis);
      }

      // Labels: ambient mode suppresses unfocused labels for calm atmospheric clarity
      const placedRects: PillRect[] = [];
      for (const item of focusedItems) {
        const d = item.descriptor;
        const label = `⛩️ ${d.complexName}（${d.totalMemberCount}拠点 · 圏${d.landscapeEraCount}層×${d.unionDevotionCount}相）`;
        drawLabelPill(
          ctx,
          label,
          item.geometry.labelAnchor,
          width,
          height,
          true,
          palette,
          placedRects,
        );
      }
      if (currentState.mode === "all-complexes") {
        for (const item of unfocusedItems) {
          const d = item.descriptor;
          const shortName = d.complexName.replace(/\s*聖域群$/, "");
          const label = `⛩️ ${shortName} (${d.totalMemberCount})`;
          drawLabelPill(
            ctx,
            label,
            item.geometry.labelAnchor,
            width,
            height,
            false,
            palette,
            placedRects,
          );
        }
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
  }, [overlayState, paletteAxis]);
}
