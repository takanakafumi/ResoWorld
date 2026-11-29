/**
 * Pure SVG coordinate-space & gesture-physics helpers for useLensZoomPan.
 */

// Helper to convert screen client coordinates into SVG viewBox coordinate space
export function getSvgPoint(
  viewportEl: HTMLElement | null,
  clientX: number,
  clientY: number,
): { x: number; y: number; ratioX: number; ratioY: number } {
  if (!viewportEl) return { x: 320, y: 200, ratioX: 1, ratioY: 1 };
  const svg = viewportEl.querySelector("svg");
  if (!svg) {
    const rect = viewportEl.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      ratioX: 1,
      ratioY: 1,
    };
  }

  const rect = svg.getBoundingClientRect();
  const viewBoxW = svg.viewBox?.baseVal?.width || rect.width || 1;
  const viewBoxH = svg.viewBox?.baseVal?.height || rect.height || 1;
  const ratioX = viewBoxW / (rect.width || 1);
  const ratioY = viewBoxH / (rect.height || 1);

  return {
    x: (clientX - rect.left) * ratioX,
    y: (clientY - rect.top) * ratioY,
    ratioX,
    ratioY,
  };
}

/**
 * Pure invariant formula for zooming & panning around an anchor point (e.g. 2-finger touch midpoint).
 * Guarantees that the content point under anchor (anchorX, anchorY) remains stationary as zoom scales,
 * and tracks any translation delta (midDx, midDy) simultaneously.
 */
export function calculatePinchZoomPan({
  currentZoom,
  currentPan,
  anchorX,
  anchorY,
  scaleFactor,
  minZoom = 0.35,
  maxZoom = 4.0,
  midDx = 0,
  midDy = 0,
}: {
  currentZoom: number;
  currentPan: { x: number; y: number };
  anchorX: number;
  anchorY: number;
  scaleFactor: number;
  minZoom?: number;
  maxZoom?: number;
  midDx?: number;
  midDy?: number;
}): { zoom: number; pan: { x: number; y: number } } {
  const nextZoom = Math.min(
    maxZoom,
    Math.max(minZoom, Number((currentZoom * scaleFactor).toFixed(4))),
  );
  const effectiveScale = nextZoom / currentZoom;
  const nextPanX = anchorX - effectiveScale * (anchorX - currentPan.x) + midDx;
  const nextPanY = anchorY - effectiveScale * (anchorY - currentPan.y) + midDy;
  return {
    zoom: nextZoom,
    pan: { x: nextPanX, y: nextPanY },
  };
}

export function calculateCenterOnPan({
  targetX,
  targetY,
  targetZoom,
  viewBoxW = 640,
  viewBoxH = 400,
}: {
  targetX: number;
  targetY: number;
  targetZoom: number;
  viewBoxW?: number;
  viewBoxH?: number;
}): { x: number; y: number } {
  const cx = viewBoxW / 2;
  const cy = viewBoxH / 2;
  return {
    x: cx - targetX * targetZoom,
    y: cy - targetY * targetZoom,
  };
}

export function calculateInertiaStep({
  vx,
  vy,
  friction = 0.92,
  minSpeed = 0.2,
}: {
  vx: number;
  vy: number;
  friction?: number;
  minSpeed?: number;
}): { nextVx: number; nextVy: number; isStopped: boolean } {
  const nextVx = vx * friction;
  const nextVy = vy * friction;
  const speed = Math.hypot(nextVx, nextVy);
  return {
    nextVx,
    nextVy,
    isStopped: speed < minSpeed,
  };
}

export function evaluateDragDelta({
  dx,
  dy,
  threshold = 6,
}: {
  dx: number;
  dy: number;
  threshold?: number;
}): { isDrag: boolean; dist: number } {
  const dist = Math.hypot(dx, dy);
  return {
    isDrag: dist > threshold,
    dist,
  };
}
