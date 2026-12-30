"use client";

import * as maplibregl from "maplibre-gl";
import type { ErrorEvent, Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { type MutableRefObject, useEffect, useState } from "react";

import {
  OVERVIEW_PILL_ZOOM_THRESHOLD,
  type MapViewportBounds,
} from "@/domain/map/ghost-dots";

import { buildAtlasMapStyle } from "./map-style";

export type MapLibreLifecycleCallbacks = {
  onClickPoint: (point: { x: number; y: number }) => void;
  onDragStart: () => void;
  onMoveStart: () => void;
  onCleanup: () => void;
};

/**
 * MapLibre インスタンスの生成・ビューポート同期・リサイズ監視・破棄を一元管理するフック。
 * コールバックは ref 経由で受け取るため、親の再レンダリングやフック初期化順に依存せず
 * マップ本体の不要な再生成を防止する。
 */
export function useMapLibreInstance({
  containerRef,
  shellRef,
  mapRef,
  isMapMovingRef,
  callbacksRef,
}: {
  containerRef: MutableRefObject<HTMLDivElement | null>;
  shellRef: MutableRefObject<HTMLDivElement | null>;
  mapRef: MutableRefObject<MapLibreMap | null>;
  isMapMovingRef: MutableRefObject<boolean>;
  callbacksRef: MutableRefObject<MapLibreLifecycleCallbacks>;
}) {
  const [mapRevision, setMapRevision] = useState(0);
  const [settledViewport, setSettledViewport] = useState<{
    zoom: number;
    bounds: MapViewportBounds;
  } | null>(null);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildAtlasMapStyle(),
      center: [130.8, 33.55],
      zoom: 7,
      attributionControl: false,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    map.on("click", (event) => {
      callbacksRef.current.onClickPoint(event.point);
    });
    map.on("dragstart", () => {
      callbacksRef.current.onDragStart();
    });
    map.on("movestart", () => {
      isMapMovingRef.current = true;
      shellRef.current?.setAttribute("data-moving", "true");
      callbacksRef.current.onMoveStart();
    });
    const syncSettledViewport = () => {
      const b = map.getBounds();
      const nextZoom = map.getZoom();
      const nextBounds: MapViewportBounds = {
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      };
      setSettledViewport((prev) => {
        if (
          prev &&
          prev.zoom < OVERVIEW_PILL_ZOOM_THRESHOLD &&
          nextZoom < OVERVIEW_PILL_ZOOM_THRESHOLD
        ) {
          return prev;
        }
        return { zoom: nextZoom, bounds: nextBounds };
      });
    };
    map.on("moveend", () => {
      isMapMovingRef.current = false;
      shellRef.current?.removeAttribute("data-moving");
      syncSettledViewport();
    });
    map.on("error", (event: ErrorEvent) => {
      const message = String(event.error?.message ?? "").toLowerCase();
      if (message.includes("openstreetmap") || (message.includes("basemap") && message.includes("tile"))) {
        setTileError(true);
      }
    });
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0 && entry.contentRect.height > 0) {
        map.resize();
      }
    });
    observer.observe(containerRef.current);
    mapRef.current = map;
    syncSettledViewport();
    setMapRevision((revision) => revision + 1);
    return () => {
      observer.disconnect();
      callbacksRef.current.onCleanup();
      map.remove();
      mapRef.current = null;
    };
  }, [callbacksRef, containerRef, isMapMovingRef, mapRef, shellRef]);

  return {
    mapRevision,
    settledViewport,
    tileError,
  };
}
