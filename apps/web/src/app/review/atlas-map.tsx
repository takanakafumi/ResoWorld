"use client";

import type { Map as MapLibreMap } from "maplibre-gl";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ArtifactOverlayId } from "@/domain/archaeology/artifact-overlay-types";
import { projectArtifactOverlay } from "@/domain/archaeology/artifact-projection";
import type { LensSpatialOverlay } from "@/domain/lens-packs/schema";
import {
  connectionBelongsToLens,
  resolveConnectionPointClickTarget,
  type MapConnectionProjection,
} from "@/domain/map/connections";
import type { GhostDotDescriptor } from "@/domain/map/ghost-dots";
import type { TopicMapScope } from "@/domain/map/markers";
import type { MapSceneProjection } from "@/domain/map/scene";
import type {
  SanctuaryComplexMapDescriptor,
  SpotMapWeightInfo,
} from "@/domain/map/sanctuary-map-overlay";
import type { MapNatureFilter } from "@/domain/map/spot-presentation";
import type {
  SanctuaryComplexResonanceIndex,
  StratumAxis,
} from "@/domain/review/devotion-types";
import type {
  ExplorationSuggestionStatus,
  ReviewAtlasSpot,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import {
  AtlasMapFloatingCameraControls,
  AtlasMapHeaderToolbar,
  AtlasMapLegend,
  type AtlasMapChromeClassNames,
} from "./atlas-map-chrome";
import styles from "./atlas.module.css";
import layerCtrlStyles from "./atlas-connection-layer-control.module.css";
import spotMarkerStyles from "./atlas-map-spot-markers.module.css";
import overlayMarkerStyles from "./atlas-map-overlay-markers.module.css";
import hudStyles from "./atlas-map-hud.module.css";
import sanctuaryBadgeStyles from "./map-sanctuary-badges.module.css";
import viewshedBadgeStyles from "./map-viewshed-badge.module.css";
import { MapAreaZoneInspector } from "./map-area-zone-inspector";
import { MapArtifactOverlayLayer } from "./map-artifact-overlay-layer";
import { MapConnectionOverlayLayer } from "./map-connection-overlay-layer";
import { MapFieldSearchDrawer } from "./map-field-search-drawer";
import { MapHistoricalOverlayLayer } from "./map-historical-overlay-layer";
import { useAreaZoneOverlay } from "./use-area-zone-overlay";
import { useAtlasMapNatureAndSanctuary } from "./use-atlas-map-nature-sanctuary";
import {
  hasVisibleAreaConnections,
  type ConnectionLayerVisibility,
} from "./use-connection-lines";
import { useGhostDotOverlay } from "./use-ghost-dot-overlay";
import { useMapCameraControls } from "./use-map-camera-controls";
import { useMapFieldSearch } from "./use-map-field-search";
import {
  useMapLibreInstance,
  type MapLibreLifecycleCallbacks,
} from "./use-maplibre-instance";
import { useMapMarkers, type MapMarkerClassNames } from "./use-map-markers";
import { usePaleoLayer } from "./use-paleo-layer";

const MAP_CHROME_CLASS_NAMES: AtlasMapChromeClassNames = {
  panelHeader: styles.panelHeader,
  panelIndex: styles.panelIndex,
  connectionLayerButton: layerCtrlStyles.connectionLayerButton,
};

const MAP_MARKER_CLASS_NAMES: MapMarkerClassNames = {
  mapMarker: spotMarkerStyles.mapMarker,
  mapGhostDot: spotMarkerStyles.mapGhostDot,
  mapSpotMarker: spotMarkerStyles.mapSpotMarker,
  mapMultiStratumMarker: spotMarkerStyles.mapMultiStratumMarker,
  mapSuggestionMarker: overlayMarkerStyles.mapSuggestionMarker,
  mapRouteMarker: overlayMarkerStyles.mapRouteMarker,
  mapMarkerIcon: spotMarkerStyles.mapMarkerIcon,
  mapSpotType: spotMarkerStyles.mapSpotType,
  mapSuggestionType: overlayMarkerStyles.mapSuggestionType,
  mapMarkerEyebrow: spotMarkerStyles.mapMarkerEyebrow,
  mapSpotNumber: spotMarkerStyles.mapSpotNumber,
  mapSuggestionEyebrow: overlayMarkerStyles.mapSuggestionEyebrow,
  mapMarkerLabel: spotMarkerStyles.mapMarkerLabel,
  mapSuggestionLabel: overlayMarkerStyles.mapSuggestionLabel,
  mapMultiStratumBadge: spotMarkerStyles.mapMultiStratumBadge,
  mapWeightTierMarker: sanctuaryBadgeStyles.mapWeightTierMarker,
  mapComplexPrimaryMarker: sanctuaryBadgeStyles.mapComplexPrimaryMarker,
  mapComplexBadge: sanctuaryBadgeStyles.mapComplexBadge,
  mapProvenanceOriginMarker: overlayMarkerStyles.mapProvenanceOriginMarker,
  mapOriginBadge: spotMarkerStyles.mapOriginBadge,
  mapFocusedOriginMarker: overlayMarkerStyles.mapFocusedOriginMarker,
  mapViewshedBadge: viewshedBadgeStyles.mapViewshedBadge,
  mapViewshedMarker: viewshedBadgeStyles.mapViewshedMarker,
};

export const AtlasMap = memo(function AtlasMap({
  spots,
  suggestions,
  selectedSpotId,
  highlightedSpotIds,
  hoveredSpotIds,
  hoveredSuggestionIds,
  scene,
  selectedSuggestion,
  suggestionStatuses,
  suggestionsVisible: suggestionsVisibleProp,
  recognitionLens,
  explorationMode = "lens",
  stratumAxis = "era",
  selectedLensLabel,
  topicScope,
  spatialOverlay,
  stratumCountBySpotId,
  spotWeightBySpotId,
  sanctuaryResonanceIndex,
  sanctuaryComplexMapDescriptors,
  natureFilter: natureFilterProp,
  onNatureFilterChange: onNatureFilterChangeProp,
  activeArtifactOverlay: activeArtifactOverlayProp,
  onActiveArtifactOverlayChange,
  children,
  onSelectLensEntity,
  onSelectRecognitionLens,
  onClearMapConnection,
  onSelectMapConnection,
  onSelectSpot,
  onSelectSuggestion,
  onHoverSpot,
  onHoverSuggestion,
  onToggleSuggestionsVisible,
  onClearFocus,
}: {
  spots: ReviewAtlasSpot[];
  suggestions: ReviewExplorationSuggestion[];
  selectedSpotId: string;
  highlightedSpotIds: string[];
  hoveredSpotIds?: readonly string[];
  hoveredSuggestionIds?: readonly string[];
  scene: MapSceneProjection;
  selectedSuggestion?: ReviewExplorationSuggestion;
  suggestionStatuses?: Record<string, ExplorationSuggestionStatus>;
  suggestionsVisible?: boolean;
  recognitionLens: string;
  explorationMode?: "lens" | "stratum";
  stratumAxis?: StratumAxis;
  selectedLensLabel?: string;
  topicScope?: TopicMapScope | null;
  spatialOverlay?: LensSpatialOverlay;
  stratumCountBySpotId?: ReadonlyMap<string, number>;
  spotWeightBySpotId?: ReadonlyMap<string, SpotMapWeightInfo>;
  sanctuaryResonanceIndex?: SanctuaryComplexResonanceIndex;
  sanctuaryComplexMapDescriptors?: readonly SanctuaryComplexMapDescriptor[];
  natureFilter?: MapNatureFilter;
  onNatureFilterChange?: (filter: MapNatureFilter) => void;
  activeArtifactOverlay?: ArtifactOverlayId;
  onActiveArtifactOverlayChange?: (overlayId: ArtifactOverlayId) => void;
  children?: React.ReactNode;
  onSelectLensEntity: (entityId: string) => void;
  onSelectRecognitionLens: (lensId: string, topicId?: string, nodeId?: string) => void;
  onClearMapConnection: () => void;
  onSelectMapConnection: (connection: MapConnectionProjection) => void;
  onSelectSpot: (spotId: string) => void;
  onSelectSuggestion: (suggestionId: string) => void;
  onHoverSpot?: (spotId: string | null) => void;
  onHoverSuggestion?: (suggestionId: string | null) => void;
  onToggleSuggestionsVisible?: (visible: boolean) => void;
  onClearFocus?: () => void;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const isMapMovingRef = useRef(false);
  const hoveredIdsSetRef = useRef<Set<string>>(new Set());

  const lifecycleCallbacksRef = useRef<MapLibreLifecycleCallbacks>({
    onClickPoint: () => {},
    onDragStart: () => {},
    onMoveStart: () => {},
    onCleanup: () => {},
  });
  const { mapRevision, settledViewport, tileError } = useMapLibreInstance({
    containerRef,
    shellRef,
    mapRef,
    isMapMovingRef,
    callbacksRef: lifecycleCallbacksRef,
  });

  const paleo = usePaleoLayer({ map: mapRef.current, mapRevision });

  const [internalArtifactOverlay, setInternalArtifactOverlay] = useState<ArtifactOverlayId>("none");
  const activeArtifactOverlay = activeArtifactOverlayProp ?? internalArtifactOverlay;
  const [selectedArtifactSiteId, setSelectedArtifactSiteId] = useState<string | null>(null);
  const handleArtifactOverlayChange = (val: ArtifactOverlayId) => {
    setInternalArtifactOverlay(val);
    setSelectedArtifactSiteId(null);
    onActiveArtifactOverlayChange?.(val);
  };
  const isArtifactOverlayActive = activeArtifactOverlay !== "none";
  const artifactLegendScene = useMemo(
    () => projectArtifactOverlay(activeArtifactOverlay, null),
    [activeArtifactOverlay],
  );

  const [internalSuggestionsVisible, setInternalSuggestionsVisible] = useState(true);
  const [showViewshedBadges, setShowViewshedBadges] = useState(true);
  const suggestionsVisible = suggestionsVisibleProp ?? internalSuggestionsVisible;
  const handleToggleSuggestions = useCallback(
    (visible: boolean) => {
      setInternalSuggestionsVisible(visible);
      onToggleSuggestionsVisible?.(visible);
    },
    [onToggleSuggestionsVisible],
  );
  const ensureSuggestionsVisible = useCallback(() => handleToggleSuggestions(true), [handleToggleSuggestions]);

  const onSelectSpotRef = useRef(onSelectSpot);
  const onSelectSuggestionRef = useRef(onSelectSuggestion);
  const onHoverSpotRef = useRef(onHoverSpot);
  const onHoverSuggestionRef = useRef(onHoverSuggestion);
  const onSelectLensEntityRef = useRef(onSelectLensEntity);
  const onSelectMapConnectionRef = useRef(onSelectMapConnection);
  const onClearFocusRef = useRef(onClearFocus);
  useEffect(() => {
    onSelectSpotRef.current = onSelectSpot;
    onSelectSuggestionRef.current = onSelectSuggestion;
    onHoverSpotRef.current = onHoverSpot;
    onHoverSuggestionRef.current = onHoverSuggestion;
    onSelectLensEntityRef.current = onSelectLensEntity;
    onSelectMapConnectionRef.current = onSelectMapConnection;
    onClearFocusRef.current = onClearFocus;
  }, [onClearFocus, onHoverSpot, onHoverSuggestion, onSelectLensEntity, onSelectMapConnection, onSelectSpot, onSelectSuggestion]);

  const {
    natureFilter,
    handleNatureFilterChange,
    natureCounts,
    updatePointerHoveredComplex,
    clearPointerHoveredComplex,
    handleMapPointerHoverSpotRef,
    sanctuaryComplexCanvasRef,
    sanctuaryOverlayState,
  } = useAtlasMapNatureAndSanctuary({
    map: mapRef.current,
    mapRevision,
    spots,
    natureFilterProp,
    onNatureFilterChangeProp,
    spotWeightBySpotId,
    sanctuaryResonanceIndex,
    sanctuaryComplexMapDescriptors,
    selectedSpotId,
    hoveredSpotIds,
    explorationMode,
    stratumAxis,
    stratumCountBySpotId,
    recognitionLens,
    onHoverSpotRef,
  });

  const { camera, connections: mapConnections, diagnostics, viewportPoints } = scene;
  const focusedViewport = viewportPoints.length > 0;

  const {
    autoCameraZoom,
    locatingStatus,
    locatingMessage,
    setLocatingMessage,
    userLocation,
    handleToggleAutoCameraZoom,
    handleFitCamera,
    handlePanToPoint,
    handleLocateCurrentPosition,
    clearLastPannedTarget,
    cleanupUserLocationMarker,
  } = useMapCameraControls({
    mapRef,
    mapRevision,
    camera,
    viewportPoints,
    spots,
    userLocationMarkerClassName: overlayMarkerStyles.mapUserLocationMarker,
  });

  const fieldSearch = useMapFieldSearch({
    mapRef,
    spots,
    suggestions,
    userLocation,
    suggestionsVisible,
    onEnsureSuggestionsVisible: ensureSuggestionsVisible,
    onSelectSpotRef,
    onSelectSuggestionRef,
    onPanToPoint: handlePanToPoint,
  });

  const activeMapConnectionId = mapConnections.find((connection) => connection.selected)?.id ?? "";
  const [connectionVisibility, setConnectionVisibility] = useState<ConnectionLayerVisibility>({
    itinerary: false,
    lens: true,
  });
  const [spatialOverlayVisible, setSpatialOverlayVisible] = useState(true);
  const [spatialOverlayLabelsVisible, setSpatialOverlayLabelsVisible] = useState(true);
  const [spatialOverlayLegendExpanded, setSpatialOverlayLegendExpanded] = useState(false);

  const areaZoneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const areaZoneOverlay = useAreaZoneOverlay({
    map: mapRef.current,
    mapRevision,
    canvasRef: areaZoneCanvasRef,
    areaZones: scene.areaZones,
    visible: explorationMode !== "stratum" && natureFilter === "all" && connectionVisibility.lens && recognitionLens !== "overview",
  });

  const ghostDotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ghostDotsRef = useRef<GhostDotDescriptor[]>([]);
  const ghostDotOverlay = useGhostDotOverlay({
    map: mapRef.current,
    mapRevision,
    canvasRef: ghostDotCanvasRef,
    ghostDotsRef,
    hoveredIdsSetRef,
    isMapMovingRef,
    showViewshedBadges,
    onPointerHoverSpotId: updatePointerHoveredComplex,
  });
  const ghostDotOverlayRef = useRef(ghostDotOverlay);
  ghostDotOverlayRef.current = ghostDotOverlay;

  const hasAreaConnections = useMemo(
    () => hasVisibleAreaConnections(mapConnections, connectionVisibility, recognitionLens),
    [mapConnections, connectionVisibility, recognitionLens],
  );

  const connectionCounts = useMemo(() => {
    let itinerary = 0;
    let lens = 0;
    for (const c of mapConnections) {
      if (c.connectionKind === "itinerary") {
        itinerary++;
      } else if (
        c.displayMode !== "focus-only" &&
        recognitionLens &&
        recognitionLens !== "overview"
      ) {
        if (connectionBelongsToLens(c, recognitionLens)) lens++;
      }
    }
    return { itinerary, lens };
  }, [mapConnections, recognitionLens]);

  const [connectionChoiceIds, setConnectionChoiceIds] = useState<string[]>([]);
  const clearConnectionChoiceIds = useCallback(() => setConnectionChoiceIds([]), []);
  const describedConnection = mapConnections.find((connection) => connection.selected);

  const { cleanupMarkers } = useMapMarkers({
    mapRef,
    containerRef,
    isMapMovingRef,
    ghostDotsRef,
    hoveredIdsSetRef,
    ghostDotOverlayRef,
    onSelectSpotRef,
    onSelectSuggestionRef,
    onSelectLensEntityRef,
    onHoverSpotRef: handleMapPointerHoverSpotRef,
    onHoverSuggestionRef,
    onClearConnectionChoiceIds: clearConnectionChoiceIds,
    classes: MAP_MARKER_CLASS_NAMES,
    mapRevision,
    spots,
    suggestions,
    suggestionsVisible,
    suggestionStatuses,
    selectedSpotId,
    selectedSuggestion,
    highlightedSpotIds,
    hoveredSpotIds,
    hoveredSuggestionIds,
    mapConnections,
    activeMapConnectionId,
    focusedViewport,
    topicScope,
    stratumCountBySpotId,
    spotWeightBySpotId,
    natureFilter,
    activeArtifactOverlay,
    recognitionLens,
    explorationMode,
    stratumAxis,
    settledViewport,
    showViewshedBadges,
  });

  // ADR-0025 Principle 2: Meso-to-Micro drilldown from connection inspector to individual spot
  const handlePointClick = useCallback(
    (point: MapConnectionProjection["points"][number]) => {
      setConnectionChoiceIds([]);
      onClearMapConnection();
      const target = resolveConnectionPointClickTarget(point, spots, suggestions);
      if (!target) return;
      if (target.kind === "lens-entity") onSelectLensEntity(target.entityId);
      else if (target.kind === "spot") onSelectSpot(target.spotId);
      else onSelectSuggestion(target.suggestionId);
    },
    [spots, suggestions, onClearMapConnection, onSelectLensEntity, onSelectSpot, onSelectSuggestion],
  );

  const focusedAreaZone = useMemo(
    () =>
      !describedConnection && !selectedArtifactSiteId && !selectedSuggestion
        ? scene.areaZones.find((zone) => zone.isFocused)
        : undefined,
    [selectedArtifactSiteId, describedConnection, scene.areaZones, selectedSuggestion],
  );
  const focusedAreaSpots = useMemo(() => {
    if (!focusedAreaZone?.visitedSpotIds?.length) return [];
    const spotById = new Map(spots.map((s) => [s.id, s]));
    return focusedAreaZone.visitedSpotIds
      .map((id) => spotById.get(id))
      .filter((spot): spot is ReviewAtlasSpot => Boolean(spot));
  }, [focusedAreaZone, spots]);

  const { open: fieldSearchOpen, close: closeFieldSearch } = fieldSearch;
  useEffect(() => {
    if (
      !fieldSearchOpen &&
      !selectedArtifactSiteId &&
      connectionChoiceIds.length === 0 &&
      !focusedAreaZone &&
      natureFilter === "all"
    ) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (typeof document !== "undefined" && document.querySelector("dialog[open]")) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (fieldSearchOpen) {
        event.preventDefault();
        closeFieldSearch();
      } else if (selectedArtifactSiteId) {
        event.preventDefault();
        setSelectedArtifactSiteId(null);
      } else if (connectionChoiceIds.length > 0) {
        event.preventDefault();
        setConnectionChoiceIds([]);
        onClearMapConnection();
      } else if (focusedAreaZone) {
        event.preventDefault();
        onClearFocusRef.current?.();
      } else if (natureFilter !== "all" && !selectedSpotId && !selectedSuggestion) {
        event.preventDefault();
        handleNatureFilterChange("all");
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [
    fieldSearchOpen, closeFieldSearch, selectedArtifactSiteId, connectionChoiceIds.length,
    focusedAreaZone, onClearMapConnection, natureFilter, selectedSpotId, selectedSuggestion, handleNatureFilterChange,
  ]);

  lifecycleCallbacksRef.current = {
    onClickPoint: (point) => {
      const hitGhost = ghostDotOverlayRef.current.findGhostDotAtPoint(point);
      if (hitGhost) {
        setConnectionChoiceIds([]);
        onSelectSpotRef.current(hitGhost.id);
        return;
      }
      onClearFocusRef.current?.();
    },
    onDragStart: () => {
      clearLastPannedTarget();
    },
    onMoveStart: () => {
      clearPointerHoveredComplex();
      onHoverSpotRef.current?.(null);
      onHoverSuggestionRef.current?.(null);
    },
    onCleanup: () => {
      cleanupUserLocationMarker();
      cleanupMarkers();
    },
  };

  return (
    <>
      <AtlasMapHeaderToolbar
        classes={MAP_CHROME_CLASS_NAMES}
        connectionVisibility={connectionVisibility}
        onChangeConnectionVisibility={setConnectionVisibility}
        connectionCounts={connectionCounts}
        selectedLensLabel={selectedLensLabel}
        isStratumMode={explorationMode === "stratum"}
        suggestionCount={suggestions.length}
        suggestionsVisible={suggestionsVisible}
        onToggleSuggestions={handleToggleSuggestions}
        viewshedCount={natureCounts.viewshed_only}
        viewshedBadgesVisible={showViewshedBadges}
        onToggleViewshedBadges={setShowViewshedBadges}
        paleoVisible={paleo.visible}
        paleoThreshold={paleo.threshold}
        onChangePaleo={(visible, threshold) => {
          if (threshold !== undefined) paleo.setThreshold(threshold);
          paleo.setVisible(visible);
        }}
        activeArtifactOverlay={activeArtifactOverlay}
        onChangeArtifactOverlay={handleArtifactOverlayChange}
        natureFilter={natureFilter}
        natureCounts={natureCounts}
        onChangeNatureFilter={handleNatureFilterChange}
      />

      <div className={styles.mapCanvas}>
        <div ref={shellRef} className={styles.mapLibreShell}>
          <div ref={containerRef} className={styles.mapLibreCanvas} aria-label="OpenStreetMap背景とローカルLENSレイヤー" />
          <canvas ref={areaZoneCanvasRef} className={hudStyles.mapAreaZoneCanvas} aria-hidden="true" />
          <canvas
            ref={sanctuaryComplexCanvasRef}
            className={hudStyles.mapSanctuaryComplexCanvas}
            data-sanctuary-overlay-mode={sanctuaryOverlayState.mode}
            data-sanctuary-enclosure-count={sanctuaryOverlayState.descriptors.length}
            aria-hidden="true"
          />
          <canvas ref={ghostDotCanvasRef} className={hudStyles.mapGhostDotCanvas} aria-hidden="true" />
          <AtlasMapFloatingCameraControls
            classes={MAP_CHROME_CLASS_NAMES}
            fieldSearchOpen={fieldSearch.open}
            locatingStatus={locatingStatus}
            autoCameraZoom={autoCameraZoom}
            onToggleFieldSearch={fieldSearch.toggle}
            onLocateCurrentPosition={handleLocateCurrentPosition}
            onFitCamera={() => handleFitCamera()}
            onToggleAutoCameraZoom={handleToggleAutoCameraZoom}
          />
          {fieldSearch.open ? (
            <MapFieldSearchDrawer
              query={fieldSearch.query}
              filter={fieldSearch.filter}
              originSource={fieldSearch.originSource}
              locatingStatus={locatingStatus}
              results={fieldSearch.results}
              selectedSpotId={selectedSpotId}
              selectedSuggestionId={selectedSuggestion?.id}
              onQueryChange={fieldSearch.setQuery}
              onFilterChange={fieldSearch.setFilter}
              onRequestGps={handleLocateCurrentPosition}
              onSelectResult={fieldSearch.selectResult}
              onClose={fieldSearch.close}
            />
          ) : null}
          {locatingMessage ? (
            <div className={hudStyles.mapLocateNotice} role="status" aria-live="polite">
              <span>{locatingMessage}</span>
              <button
                type="button"
                aria-label="通知を閉じる"
                onClick={() => setLocatingMessage(null)}
              >
                ×
              </button>
            </div>
          ) : null}
          <MapHistoricalOverlayLayer
            map={mapRef.current}
            mapRevision={mapRevision}
            spatialOverlay={spatialOverlay}
            selectedLensLabel={selectedLensLabel}
            visible={spatialOverlayVisible}
            labelsVisible={spatialOverlayLabelsVisible}
            legendExpanded={spatialOverlayLegendExpanded}
            labelClassName={hudStyles.mapHistoricalOverlayLabel}
            sublabelClassName={hudStyles.mapHistoricalOverlaySublabel}
            onToggleVisible={() => setSpatialOverlayVisible((prev) => !prev)}
            onToggleLabelsVisible={() => setSpatialOverlayLabelsVisible((prev) => !prev)}
            onToggleLegendExpanded={() => setSpatialOverlayLegendExpanded((prev) => !prev)}
          />
          <MapArtifactOverlayLayer
            map={mapRef.current}
            mapRevision={mapRevision}
            activeOverlayId={activeArtifactOverlay}
            selectedSiteId={selectedArtifactSiteId}
            onSelectSite={setSelectedArtifactSiteId}
          />
          <MapConnectionOverlayLayer
            map={mapRef.current}
            mapRevision={mapRevision}
            containerRef={containerRef}
            mapConnections={mapConnections}
            activeMapConnectionId={activeMapConnectionId}
            connectionVisibility={connectionVisibility}
            recognitionLens={recognitionLens}
            highlightedSpotIds={highlightedSpotIds}
            describedConnection={describedConnection}
            connectionChoiceIds={connectionChoiceIds}
            onSetConnectionChoiceIds={setConnectionChoiceIds}
            onSelectMapConnection={onSelectMapConnection}
            onClearMapConnection={onClearMapConnection}
            onPointClick={handlePointClick}
            onSelectRecognitionLens={onSelectRecognitionLens}
          />
          {focusedAreaZone ? (
            <MapAreaZoneInspector
              zone={focusedAreaZone}
              spots={focusedAreaSpots}
              onSelectSpot={onSelectSpot}
              onClose={() => onClearFocusRef.current?.()}
            />
          ) : null}
          {diagnostics.length > 0 ? <div className={hudStyles.mapDiagnostics} title={diagnostics.map((diagnostic) => diagnostic.message).join("\n")}>MAP DATA · {diagnostics.length}件を要確認</div> : null}
          <div className={hudStyles.mapProviderBadge}>{tileError ? "BASEMAP OFFLINE · APP OVERLAY" : "OSM BASEMAP · APP OVERLAY"}</div>
          <div className={hudStyles.mapCameraBadge} aria-label="地図の表示範囲" aria-live="polite"><span>表示範囲</span><strong>{camera.label}</strong></div>
          <AtlasMapLegend
            classes={MAP_CHROME_CLASS_NAMES}
            paleoVisible={paleo.visible}
            paleoThreshold={paleo.threshold}
            isArtifactOverlayActive={isArtifactOverlayActive}
            artifactLegendScene={artifactLegendScene}
            activeAreaZoneCount={areaZoneOverlay.activeAreaZoneCount}
            hasAreaConnections={hasAreaConnections}
            mapConnections={mapConnections}
          />
        </div>
        {children}
      </div>
    </>
  );
});
