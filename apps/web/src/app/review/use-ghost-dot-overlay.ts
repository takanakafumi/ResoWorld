"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import {
  findNearestGhostDotAtPoint,
  projectGhostDotsToScreen,
  shouldShowGhostDotViewshedBadge,
  type GhostDotDescriptor,
  type ProjectedGhostDot,
} from "@/domain/map/ghost-dots";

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

function drawViewshedCanvasBadge(ctx: CanvasRenderingContext2D, dot: ProjectedGhostDot) {
  ctx.save();
  // Outer bright teal halo ring around the spot dot
  ctx.beginPath();
  ctx.arc(dot.x, dot.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(94, 234, 212, 0.28)";
  ctx.fill();
  ctx.strokeStyle = "#5eead4";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Crisp 3D pill tag directly above the dot
  const pillW = 26;
  const pillH = 15;
  const x = dot.x - pillW / 2;
  const y = dot.y - 25;
  drawRoundedRectPath(ctx, x, y, pillW, pillH, 7.5);
  ctx.fillStyle = "#0b3b3e";
  ctx.fill();
  ctx.strokeStyle = "#5eead4";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = "#ccfbf1";
  ctx.font = '800 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("3D", dot.x, y + pillH / 2 + 0.5);
  ctx.restore();
}

function drawCanvasTooltipPill(
  ctx: CanvasRenderingContext2D,
  dot: ProjectedGhostDot,
  canvasWidth: number,
  showViewshedBadges: boolean,
) {
  const baseLabel = dot.label;
  if (!baseLabel) return;
  let suffix = "";
  if (dot.variant === "overview") {
    if (dot.isComplexPrimary && dot.complexMemberCount) {
      suffix += ` · ⛩️${dot.complexMemberCount}拠点 圏${dot.effectiveEraCount ?? 0}層×${dot.effectiveDevotionCount ?? 0}相`;
    } else if (dot.complexName) {
      suffix += ` · ⛩️ ${dot.complexName.replace(/\s*聖域群$/, "")}`;
    } else if (dot.weightTier === 3) {
      suffix += ` · ${dot.effectiveEraCount ?? 0}層×${dot.effectiveDevotionCount ?? 0}相`;
    }
  }
  if (shouldShowGhostDotViewshedBadge(dot, showViewshedBadges)) {
    suffix += " · 3D";
  }
  const text = `${baseLabel}${suffix}`;

  ctx.save();
  ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 10;
  const pillHeight = 24;
  const pillWidth = Math.min(Math.ceil(metrics.width) + padX * 2 + 12, Math.max(120, canvasWidth - 16));

  let x = dot.x - pillWidth / 2;
  x = Math.max(8, Math.min(x, canvasWidth - pillWidth - 8));
  const y = Math.max(8, dot.y - 36);
  drawRoundedRectPath(ctx, x, y, pillWidth, pillHeight, 12);

  ctx.fillStyle = "rgba(7, 24, 24, 0.94)";
  ctx.fill();
  ctx.strokeStyle = dot.variant === "overview" ? dot.color : "#d5b46d";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Category color indicator dot inside tooltip
  ctx.beginPath();
  ctx.arc(x + 11, y + pillHeight / 2, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = dot.variant === "overview" ? dot.color : "#d5b46d";
  ctx.fill();

  ctx.fillStyle = "#f2f5f3";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 19, y + pillHeight / 2 + 0.5, pillWidth - 26);
  ctx.restore();
}

/**
 * LENS 背景ゴーストドットおよび全体俯瞰（OVERVIEW）広域ズーム・画面外スポットを
 * 専用 Retina 2D Canvas へ一括描画するフック（Issue #54・#55）。
 *
 * - LENS モード: トピック外ゴースト地点を控えめなスレートドットで描画。
 * - OVERVIEW モード: 広域ズーム時は全訪問地点を4段階の重み＋複合聖域の破線輪付きで描画し、
 *   ホバー時は Canvas 上に地名ピルを即時表示（React 再レンダリング・DOM 生成ともにゼロ）。
 * - クリック時は 14px ヒット半径で最寄り地点を判定し詳細インスペクタへ直結。
 */
export function useGhostDotOverlay({
  map,
  mapRevision,
  canvasRef,
  ghostDotsRef,
  hoveredIdsSetRef,
  isMapMovingRef,
  showViewshedBadges = true,
  onPointerHoverSpotId,
}: {
  map: MapLibreMap | null;
  mapRevision: number;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  ghostDotsRef: RefObject<readonly GhostDotDescriptor[]>;
  hoveredIdsSetRef: RefObject<Set<string>>;
  isMapMovingRef: RefObject<boolean>;
  showViewshedBadges?: boolean;
  onPointerHoverSpotId?: (spotId: string | null) => void;
}) {
  const projectedDotsRef = useRef<ProjectedGhostDot[]>([]);
  const pointerHoveredIdRef = useRef<string | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const showViewshedBadgesRef = useRef(showViewshedBadges);
  const onPointerHoverSpotIdRef = useRef(onPointerHoverSpotId);
  onPointerHoverSpotIdRef.current = onPointerHoverSpotId;

  useEffect(() => {
    showViewshedBadgesRef.current = showViewshedBadges;
    drawRef.current();
  }, [showViewshedBadges]);

  const repaint = useCallback(() => {
    drawRef.current();
  }, []);

  const findGhostDotAtPoint = useCallback(
    (point: { x: number; y: number }, hitRadiusPx = 14): ProjectedGhostDot | null => {
      const dots = ghostDotsRef.current;
      if (!dots.length || !map) return null;
      const projected =
        projectedDotsRef.current.length === dots.length
          ? projectedDotsRef.current
          : projectGhostDotsToScreen(
              dots,
              map,
              hoveredIdsSetRef.current,
              pointerHoveredIdRef.current,
            );
      return findNearestGhostDotAtPoint(projected, point, hitRadiusPx);
    },
    [ghostDotsRef, hoveredIdsSetRef, map],
  );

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

      const dots = ghostDotsRef.current;
      if (!dots || dots.length === 0) {
        projectedDotsRef.current = [];
        return;
      }

      const projected = projectGhostDotsToScreen(
        dots,
        map,
        hoveredIdsSetRef.current,
        pointerHoveredIdRef.current,
      );
      projectedDotsRef.current = projected;

      const hoveredDots: ProjectedGhostDot[] = [];
      const overviewDots: ProjectedGhostDot[] = [];
      const viewshedDots: ProjectedGhostDot[] = [];
      const showViewshed = showViewshedBadgesRef.current;

      // Pass 1: Muted LENS background ghost dots (single shared fill/stroke state)
      ctx.fillStyle = "rgba(90, 110, 114, 0.52)";
      ctx.strokeStyle = "rgba(7, 24, 24, 0.88)";
      ctx.lineWidth = 1.5;

      for (const dot of projected) {
        if (dot.x < -16 || dot.x > width + 16 || dot.y < -16 || dot.y > height + 16) {
          continue;
        }
        if (dot.isHovered) {
          hoveredDots.push(dot);
          continue;
        }
        if (shouldShowGhostDotViewshedBadge(dot, showViewshed)) {
          viewshedDots.push(dot);
        }
        if (dot.variant === "overview") {
          overviewDots.push(dot);
          continue;
        }
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Pass 2: OVERVIEW wide-zoom 4-tier weighted dots with dashed sanctuary ring on complex primaries
      if (overviewDots.length > 0) {
        overviewDots.sort((a, b) => (a.weightTier ?? 1) - (b.weightTier ?? 1));
        for (const dot of overviewDots) {
          const tier = dot.weightTier ?? 1;
          ctx.save();
          if (tier === 3) {
            // Outer warm gold glow + inner crisp gold ring
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 12.2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(240, 207, 128, 0.22)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 9.0, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(240, 207, 128, 0.8)";
            ctx.lineWidth = 1.4;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 6.3, 0, Math.PI * 2);
            ctx.fillStyle = dot.color;
            ctx.strokeStyle = "rgba(7, 24, 24, 0.94)";
            ctx.lineWidth = 1.6;
            ctx.fill();
            ctx.stroke();
          } else if (tier === 2) {
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 7.6, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(213, 180, 109, 0.24)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 5.3, 0, Math.PI * 2);
            ctx.fillStyle = dot.color;
            ctx.strokeStyle = "rgba(213, 180, 109, 0.72)";
            ctx.lineWidth = 1.4;
            ctx.fill();
            ctx.stroke();
          } else if (tier === 0) {
            ctx.globalAlpha = 0.62;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 3.4, 0, Math.PI * 2);
            ctx.fillStyle = dot.color;
            ctx.strokeStyle = "rgba(7, 24, 24, 0.85)";
            ctx.lineWidth = 1.0;
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = dot.color;
            ctx.strokeStyle = "rgba(7, 24, 24, 0.9)";
            ctx.lineWidth = 1.4;
            ctx.fill();
            ctx.stroke();
          }

          if (dot.isComplexPrimary) {
            const innerR = tier === 3 ? 13.2 : 9.8;
            ctx.globalAlpha = 1;
            ctx.lineWidth = 1.0;

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, innerR, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(240, 196, 104, 0.62)";
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, innerR + 3.2, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(240, 196, 104, 0.24)";
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Pass 2.5: Subtle cyan rings + "3D" pill tags for viewshed-enabled spots
      for (const dot of viewshedDots) {
        drawViewshedCanvasBadge(ctx, dot);
      }

      // Pass 3: Hovered dots + crisp zero-DOM Canvas tooltip pill
      for (const dot of hoveredDots) {
        const accent = dot.variant === "overview" ? dot.color : "#d5b46d";
        ctx.save();
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 10.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(213, 180, 109, 0.34)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.strokeStyle = "#071818";
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (dot.isPointerHovered || dot.variant === "overview") {
          drawCanvasTooltipPill(ctx, dot, width, showViewshed);
        }
      }
    };

    const handleMouseMove = (event: { point: { x: number; y: number } }) => {
      if (isMapMovingRef.current || map.isMoving()) return;
      const dots = ghostDotsRef.current;
      if (!dots || dots.length === 0) {
        if (pointerHoveredIdRef.current !== null) {
          pointerHoveredIdRef.current = null;
          map.getCanvas().style.cursor = "";
          onPointerHoverSpotIdRef.current?.(null);
        }
        return;
      }

      const hit = findNearestGhostDotAtPoint(projectedDotsRef.current, event.point, 13);
      const nextId = hit ? hit.id : null;
      if (nextId !== pointerHoveredIdRef.current) {
        pointerHoveredIdRef.current = nextId;
        map.getCanvas().style.cursor = nextId ? "pointer" : "";
        onPointerHoverSpotIdRef.current?.(nextId);
        draw();
      }
    };

    const handleMouseLeave = () => {
      if (pointerHoveredIdRef.current !== null) {
        pointerHoveredIdRef.current = null;
        map.getCanvas().style.cursor = "";
        onPointerHoverSpotIdRef.current?.(null);
        draw();
      }
    };

    drawRef.current = draw;
    draw();

    map.on("render", draw);
    map.on("resize", draw);
    map.on("mousemove", handleMouseMove);
    map.getCanvasContainer().addEventListener("mouseleave", handleMouseLeave);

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
      map.off("mousemove", handleMouseMove);
      map.getCanvasContainer().removeEventListener("mouseleave", handleMouseLeave);
      resizeObserver?.disconnect();
      projectedDotsRef.current = [];
      pointerHoveredIdRef.current = null;
    };
  }, [canvasRef, ghostDotsRef, hoveredIdsSetRef, isMapMovingRef, map, mapRevision]);

  return {
    repaint,
    findGhostDotAtPoint,
  };
}
