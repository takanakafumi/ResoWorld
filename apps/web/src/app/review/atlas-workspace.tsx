"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { ReviewDataset } from "@/domain/review/types";

import { AtlasConnectionDrawer } from "./atlas-connection-drawer";
import { AtlasLensColumn } from "./atlas-lens-column";
import { EraSelector } from "./atlas-lenses";
import { AtlasMap } from "./atlas-map";
import { AtlasMapInspector } from "./atlas-map-inspector";
import { AtlasMapSuggestionInspector } from "./atlas-map-suggestion-inspector";
import { AtlasRecognitionBar } from "./atlas-recognition-bar";
import { AtlasSpotInspector } from "./atlas-spot-inspector";
import { AtlasTopbar } from "./atlas-topbar";
import { StratumLandscapeLens } from "./stratum-landscape-lens";
import { StratumMapInspector } from "./stratum-map-inspector";
import { StratumMatrixMapBanner } from "./stratum-matrix-map-banner";
import { SplitPaneDivider } from "./split-pane-divider";
import { useSplitPane } from "./use-split-pane";
import type { ArtifactOverlayId } from "@/domain/archaeology/artifact-overlay-types";

import {
  AtlasMobileBottomNav,
  AtlasMobileLensLauncher,
  AtlasMobileSelectionCard,
} from "./atlas-workspace-mobile";
import { SuggestionDrawer, LensContinuationQueue } from "./exploration-suggestions";
import { recognitionLensDefinitions, useAtlasWorkspace, type RecognitionLensDefinition } from "./use-atlas-workspace";
import styles from "./atlas.module.css";

const lensNameMap: Record<string, string> = {
  mythology: "神話",
  route: "ルート",
  religion: "宗教",
  politics: "政治・社会",
  people: "人物",
};

export type MobileWorkspaceTab = "map" | "lens" | "spot";

export function resolveMobileTabAfterLensSelect({
  currentTab,
  targetLensId,
}: {
  currentTab: MobileWorkspaceTab;
  targetLensId: string;
}): MobileWorkspaceTab {
  if (targetLensId === "overview") {
    return "map";
  }
  if (currentTab === "lens") {
    return "lens";
  }
  if (currentTab === "spot") {
    return "lens";
  }
  return "map";
}

export function resolveMobileTabAfterTopicSelect({
  currentTab,
}: {
  currentTab: MobileWorkspaceTab;
}): MobileWorkspaceTab {
  if (currentTab === "spot") {
    return "lens";
  }
  return currentTab;
}

export function resolveMobileTabTransition({
  nextTab,
  explorationMode,
  selectedLensId,
}: {
  nextTab: MobileWorkspaceTab;
  explorationMode: "lens" | "stratum";
  selectedLensId: string;
}): {
  mobileTab: MobileWorkspaceTab;
  explorationMode: "lens" | "stratum";
  selectedLensId: string;
} {
  // モバイル下部タブの切替は表示ペインのみを切り替え、STEP 1（LENS / STRATUM）や STEP 2 の選択は上書きしない。
  return {
    mobileTab: nextTab,
    explorationMode,
    selectedLensId,
  };
}

export function AtlasWorkspace({
  dataset,
  initialLensId,
  initialMode,
}: {
  dataset: ReviewDataset;
  initialLensId?: string;
  initialMode?: "lens" | "stratum";
}) {
  const ws = useAtlasWorkspace({ dataset, initialLensId, initialMode });
  const [activeArtifactOverlay, setActiveArtifactOverlay] = useState<ArtifactOverlayId>("none");
  const [mobileTab, setMobileTab] = useState<"map" | "lens" | "spot">("map");
  const [optimisticMobileTab, setOptimisticMobileTab] = useState<"map" | "lens" | "spot" | null>(null);
  const [hoveredSpotIds, setHoveredSpotIds] = useState<readonly string[]>([]);
  const [hoveredSuggestionIds, setHoveredSuggestionIds] = useState<readonly string[]>([]);
  const [mapHoveredSpotId, setMapHoveredSpotId] = useState<string | null>(null);
  const [mapHoveredSuggestionId, setMapHoveredSuggestionId] = useState<string | null>(null);

  useEffect(() => {
    setHoveredSpotIds([]);
    setHoveredSuggestionIds([]);
    setMapHoveredSpotId(null);
    setMapHoveredSuggestionId(null);
  }, [ws.explorationMode, ws.selectedRecognitionLens, ws.selectedLensTopicId]);
  const activeMobileTab = optimisticMobileTab ?? mobileTab;

  const splitState = useSplitPane({
    initialPercent: ws.lensLayout === "balanced" ? 50 : 38,
    onResizeChange: (percent) => {
      if (percent >= 45 && percent < 60) {
        ws.setLensLayout("balanced");
      } else {
        ws.setLensLayout("focus");
      }
    },
  });

  useEffect(() => {
    if (optimisticMobileTab && optimisticMobileTab === mobileTab) {
      setOptimisticMobileTab(null);
    }
  }, [mobileTab, optimisticMobileTab]);

  useEffect(() => {
    // Enable CSS :active pseudo-classes immediately on iOS Safari / WebKit touch devices
    const touchHandler = () => {};
    window.addEventListener("touchstart", touchHandler, { passive: true });
    return () => {
      window.removeEventListener("touchstart", touchHandler);
    };
  }, []);

  const handleSelectMobileTab = useCallback(
    (tab: MobileWorkspaceTab) => {
      const nextState = resolveMobileTabTransition({
        nextTab: tab,
        explorationMode: ws.explorationMode,
        selectedLensId: ws.selectedRecognitionLens,
      });
      setOptimisticMobileTab(nextState.mobileTab);
      setMobileTab(nextState.mobileTab);
    },
    [ws.explorationMode, ws.selectedRecognitionLens],
  );

  const handleToggleSuggestionsVisible = useCallback((visible: boolean) => {
    ws.setSuggestionsVisible(visible);
    if (!visible && ws.selection.focus.kind === "suggestion") {
      ws.dispatchSelection({ type: "clear-focus", preserveCamera: true });
    }
  }, [ws.setSuggestionsVisible, ws.selection.focus.kind, ws.dispatchSelection]);

  const handleSelectLensEntity = useCallback((id: string) => {
    ws.dispatchSelection({ type: "select-route-node", id });
  }, [ws.dispatchSelection]);

  const handleClearMapConnection = useCallback(() => {
    ws.dispatchSelection({ type: "clear-pinned-connection" });
  }, [ws.dispatchSelection]);

  const handleSelectMapConnection = useCallback((connection: any) => {
    if (connection.origin === "exploration") {
      const atlasConnection = ws.scopedAtlas.connections.find((candidate) => candidate.id === connection.sourceId);
      if (atlasConnection) ws.selectConnection(atlasConnection);
    } else if (connection.origin === "knowledge-pack") {
      ws.dispatchSelection({ type: "select-knowledge-connection", id: connection.sourceId });
    } else {
      ws.selectSuggestion(connection.sourceId);
    }
  }, [ws.scopedAtlas.connections, ws.selectConnection, ws.dispatchSelection, ws.selectSuggestion]);

  const handleClearFocus = useCallback(() => {
    ws.dispatchSelection({ type: "clear-focus", preserveCamera: true, clearPinned: true });
  }, [ws.dispatchSelection]);

  useEffect(() => {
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
      if (
        ws.selection.focus.kind !== "none" ||
        Boolean(ws.selection.pinnedConnection) ||
        Boolean(ws.selection.spotId)
      ) {
        event.preventDefault();
        handleClearFocus();
      } else if (ws.activeDualMatrixFilterMeta) {
        event.preventDefault();
        ws.clearDualMatrixFilter();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ws.selection.focus.kind, ws.selection.pinnedConnection, ws.selection.spotId, ws.activeDualMatrixFilterMeta, ws.clearDualMatrixFilter, handleClearFocus]);

  const handleViewMatrixOnMap = useCallback(() => handleSelectMobileTab("map"), [handleSelectMobileTab]);

  const handleSelectRouteNode = useCallback((id: string) => {
    ws.dispatchSelection({ type: "select-route-node", id });
  }, [ws.dispatchSelection]);

  const handleSelectKnowledgeConnection = useCallback((id: string) => {
    ws.dispatchSelection({ type: "select-knowledge-connection", id });
  }, [ws.dispatchSelection]);

  const handleClearSpot = useCallback(() => {
    ws.dispatchSelection({ type: "clear-focus", preserveCamera: true });
  }, [ws.dispatchSelection]);

  const handleSelectSpotFromMap = useCallback((spotId: string) => {
    ws.selectSpot(spotId);
  }, [ws.selectSpot]);

  const handleSelectSpotWithCamera = useCallback((spotId: string) => {
    ws.selectSpot(spotId, { panCamera: true, preventToggle: true });
  }, [ws.selectSpot]);

  const handleSelectSuggestionWithCamera = useCallback((suggestionId: string) => {
    ws.selectSuggestion(suggestionId, { panCamera: true });
  }, [ws.selectSuggestion]);

  const handleSelectRecognitionLens = useCallback(
    (lens: RecognitionLensDefinition | string, topicId?: string, nodeId?: string) => {
      const targetLensId = typeof lens === "string" ? lens : lens.id;
      if (typeof lens === "string") {
        ws.selectLensById(lens, topicId, nodeId);
      } else {
        ws.selectRecognitionLens(lens, topicId, nodeId);
      }
      if (typeof window !== "undefined" && window.innerWidth <= 768) {
        const nextTab = resolveMobileTabAfterLensSelect({
          currentTab: activeMobileTab,
          targetLensId,
        });
        if (nextTab !== activeMobileTab) {
          setOptimisticMobileTab(nextTab);
          setMobileTab(nextTab);
        }
      }
    },
    [ws.selectLensById, ws.selectRecognitionLens, activeMobileTab],
  );

  const handleSelectTopic = useCallback(
    (topicId: string) => {
      ws.setSelectedLensTopicId(topicId);
      if (typeof window !== "undefined" && window.innerWidth <= 768) {
        const nextTab = resolveMobileTabAfterTopicSelect({
          currentTab: activeMobileTab,
        });
        if (nextTab !== activeMobileTab) {
          setOptimisticMobileTab(nextTab);
          setMobileTab(nextTab);
        }
      }
    },
    [ws.setSelectedLensTopicId, activeMobileTab],
  );

  const activeMobileTargetName =
    ws.selectedSuggestion?.targetName ?? ws.selectedSpot?.name ?? ws.selectedConnection?.title ?? "未選択";

  return (
    <main
      className={styles.page}
      data-mode={ws.explorationMode}
      data-stratum-axis={ws.explorationMode === "stratum" ? ws.stratumAxis : undefined}
      data-matrix-quadrant={ws.activeDualMatrixFilterMeta?.quadrantId}
      data-mobile-tab={activeMobileTab}
      style={{
        "--connection-color":
          ws.explorationMode === "stratum"
            ? ws.stratumAxis === "devotion"
              ? "#c084fc"
              : "var(--gold)"
            : ws.connectionColor,
        "--matrix-accent": ws.activeDualMatrixFilterMeta?.accentColor,
      } as CSSProperties}
    >
      <div className={styles.workspaceViewport}>
      <AtlasTopbar
        title={ws.atlas.title}
        visitedSpotCount={ws.displaySpots.length}
        connectionCount={ws.visibleConnections.length}
        suggestionCount={ws.suggestionCount}
        privacy={dataset.privacy}
      />

      <AtlasRecognitionBar
        availableLenses={ws.availableRecognitionLenses}
        selectedLensId={ws.selectedRecognitionLens}
        systemLensActive={ws.systemLensActive}
        lensLayout={ws.lensLayout}
        splitPercent={splitState.splitPercent}
        isCollapsed={splitState.isCollapsed}
        explorationMode={ws.explorationMode}
        stratumAxis={ws.stratumAxis}
        selectedStratumIds={ws.selectedStratumIds}
        selectedDevotionIds={ws.selectedDevotionIds}
        onSelectLens={handleSelectRecognitionLens}
        onSetLensLayout={ws.setLensLayout}
        onSetPreset={splitState.setPreset}
        onToggleCollapse={splitState.toggleCollapse}
        onSelectMode={ws.handleSelectMode}
        onSelectStratumAxis={ws.setStratumAxis}
        onToggleStratum={ws.handleToggleStratum}
        onSelectOnlyStratum={ws.handleSelectOnlyStratum}
        onSelectAllStrata={ws.handleSelectAllStrata}
        onToggleDevotion={ws.handleToggleDevotion}
        onSelectOnlyDevotion={ws.handleSelectOnlyDevotion}
        onSelectAllDevotions={ws.handleSelectAllDevotions}
      />

      <section
        ref={splitState.containerRef as React.RefObject<HTMLElement>}
        className={`${styles.atlasGrid} ${
          ws.companionActive ? styles.atlasGridWithLens : ""
        } ${ws.companionActive && ws.lensLayout === "balanced" ? styles.atlasGridLensBalanced : ""}`}
        style={ws.companionActive ? splitState.gridStyle : undefined}
      >
        <section className={styles.mapPanel} aria-label="アトラス地図">
          <AtlasMap
            spots={ws.displaySpots}
            suggestions={ws.visibleSuggestions}
            suggestionsVisible={ws.suggestionsVisible}
            suggestionStatuses={ws.suggestionStatuses}
            onToggleSuggestionsVisible={handleToggleSuggestionsVisible}
            selectedSpotId={ws.selectedSpot?.id ?? ""}
            highlightedSpotIds={ws.highlightedSpotIds}
            hoveredSpotIds={hoveredSpotIds}
            hoveredSuggestionIds={hoveredSuggestionIds}
            scene={ws.mapScene}
            selectedSuggestion={ws.activeSuggestion}
            recognitionLens={ws.selectedRecognitionLens}
            explorationMode={ws.explorationMode}
            stratumAxis={ws.stratumAxis}
            selectedLensLabel={ws.selectedLensDefinition?.label}
            topicScope={ws.topicScope}
            stratumCountBySpotId={ws.stratumCountBySpotId}
            spotWeightBySpotId={ws.spotMapWeightBySpotId}
            sanctuaryResonanceIndex={ws.sanctuaryResonanceIndex}
            sanctuaryComplexMapDescriptors={ws.sanctuaryComplexMapDescriptors}
            spatialOverlay={ws.activeSpatialOverlay}
            activeArtifactOverlay={activeArtifactOverlay}
            onActiveArtifactOverlayChange={setActiveArtifactOverlay}
            onSelectLensEntity={handleSelectLensEntity}
            onSelectRecognitionLens={handleSelectRecognitionLens}
            onClearMapConnection={handleClearMapConnection}
            onSelectMapConnection={handleSelectMapConnection}
            onSelectSpot={handleSelectSpotFromMap}
            onSelectSuggestion={ws.selectSuggestion}
            onHoverSpot={setMapHoveredSpotId}
            onHoverSuggestion={setMapHoveredSuggestionId}
            onClearFocus={handleClearFocus}
          >
            {ws.activeDualMatrixFilterMeta ? (
              <StratumMatrixMapBanner meta={ws.activeDualMatrixFilterMeta} onClear={ws.clearDualMatrixFilter} />
            ) : null}

            {ws.selectedConnection && !ws.selectedSuggestion && ws.selectedRecognitionLens !== "route" ? (
              <EraSelector
                eras={ws.selectedConnection.eras}
                selectedEraId={ws.selectedEra?.id ?? ""}
                onSelect={(id) => ws.dispatchSelection({ type: "select-era", id })}
              />
            ) : null}

            {ws.companionActive && ws.explorationMode === "stratum" && ws.selectedSpot ? (
              <StratumMapInspector
                selectedSpot={ws.selectedSpot}
                selectedSpotClaims={ws.selectedSpotClaims}
                membership={ws.spotStratumMemberships?.get(ws.selectedSpot.id)}
                stratumAxis={ws.stratumAxis}
                devotionMembership={ws.fullDevotionMemberships?.get(ws.selectedSpot.id)}
                sanctuaryResonance={ws.sanctuaryResonanceIndex.bySpotId.get(ws.selectedSpot.id)}
                stratumContext={ws.stratumContext}
                surfaceResolution={ws.surfaceHorizonIndex.bySpotId.get(ws.selectedSpot.id)}
                activeArtifactOverlay={activeArtifactOverlay}
                onSelectArtifactOverlay={setActiveArtifactOverlay}
                onSelectSpot={handleSelectSpotWithCamera}
                onHoverSpotIds={setHoveredSpotIds}
                onSelectLens={(lensId, topicId) => {
                  handleSelectRecognitionLens(lensId, topicId);
                }}
                onClose={() => {
                  ws.dispatchSelection({ type: "clear-focus", preserveCamera: true });
                }}
              />
            ) : ws.companionActive && ws.selectedSpot ? (
              <AtlasMapInspector
                selectedSpot={ws.selectedSpot}
                spotClaims={ws.selectedSpotClaims}
                spotConnections={ws.spotConnections}
                selectedConnectionId={ws.selectedConnection?.id}
                activeArtifactOverlay={activeArtifactOverlay}
                onSelectArtifactOverlay={setActiveArtifactOverlay}
                onSelectSpot={handleSelectSpotWithCamera}
                onHoverSpotIds={setHoveredSpotIds}
                onClose={() => {
                  ws.setSpotInspectorOpen(false);
                  ws.dispatchSelection({ type: "clear-focus", preserveCamera: true });
                }}
                onSelectConnection={ws.selectConnection}
                onSelectLens={(lensId, topicId) => {
                  handleSelectRecognitionLens(lensId, topicId);
                }}
                onReturnToOverview={() => {
                  ws.selectLensById("overview");
                }}
              />
            ) : null}

            {ws.companionActive && ws.selectedSuggestion ? (
              <AtlasMapSuggestionInspector
                suggestion={ws.selectedSuggestion}
                status={ws.selectedSuggestionStatus}
                anchorSpots={ws.selectedSuggestionSpots}
                onStatusChange={(status) => ws.updateSuggestionStatus(ws.selectedSuggestion!.id, status)}
                onSelectAnchorSpot={handleSelectSpotWithCamera}
                onClose={() => {
                  ws.dispatchSelection({ type: "clear-focus", preserveCamera: true });
                }}
                onSelectLens={(lensId, topicId) => {
                  handleSelectRecognitionLens(lensId, topicId);
                }}
                onReturnToOverview={() => {
                  handleSelectRecognitionLens("overview");
                }}
              />
            ) : null}
          </AtlasMap>

          {/* スマホ用：地図直下の選択中地点・候補・接続クイックバー */}
          <AtlasMobileSelectionCard
            lensNameMap={lensNameMap}
            selectedSuggestion={ws.selectedSuggestion}
            selectedSuggestionSpots={ws.selectedSuggestionSpots}
            selectedSpot={ws.selectedSpot}
            selectedSpotClaims={ws.selectedSpotClaims}
            spotConnectionsCount={ws.spotConnections.length}
            selectedConnection={ws.selectedConnection}
            connectedSpots={ws.connectedSpots}
            companionActive={ws.companionActive}
            explorationMode={ws.explorationMode}
            areaZones={ws.mapScene.areaZones}
            atlasSpots={ws.atlas.spots}
            onClearFocus={handleClearFocus}
            onClearMapConnection={handleClearMapConnection}
            onSelectSpotWithCamera={handleSelectSpotWithCamera}
            onSelectMobileTab={handleSelectMobileTab}
          />
        </section>

        {ws.companionActive ? (
          <SplitPaneDivider
            splitState={splitState}
            panelTitle={ws.explorationMode === "stratum" ? "地層断面" : "レンズ図"}
          />
        ) : null}

        {ws.companionActive ? (
          <div
            className={`${styles.companionPanelContainer} ${
              splitState.isCollapsed ? styles.companionPanelCollapsed : ""
            }`}
          >
            {ws.explorationMode === "stratum" ? (
              <StratumLandscapeLens
                stratumAxis={ws.stratumAxis}
                selectedStratumIds={ws.selectedStratumIds}
                selectedDevotionIds={ws.selectedDevotionIds}
                spots={ws.scopedAtlas.spots}
                selectedSpotId={ws.selectedSpot?.id ?? ""}
                selectedSpotClaims={ws.selectedSpotClaims}
                stratumMemberships={ws.spotStratumMemberships}
                devotionMemberships={ws.spotDevotionMemberships}
                fullDevotionMemberships={ws.fullDevotionMemberships}
                patternProjection={ws.stratumPatternProjection}
                devotionPatternProjection={ws.devotionPatternProjection}
                dualMatrixProjection={ws.dualMatrixProjection}
                dualMatrixFilter={ws.dualMatrixFilter}
                onChangeDualMatrixFilter={ws.setDualMatrixFilter}
                onViewMatrixOnMap={handleViewMatrixOnMap}
                surfaceHorizonIndex={ws.surfaceHorizonIndex}
                stratumContext={ws.stratumContext}
                onToggleStratum={ws.handleToggleStratum}
                onSelectOnlyStratum={ws.handleSelectOnlyStratum}
                onSelectAllStrata={ws.handleSelectAllStrata}
                onToggleDevotion={ws.handleToggleDevotion}
                onSelectOnlyDevotion={ws.handleSelectOnlyDevotion}
                onSelectAllDevotions={ws.handleSelectAllDevotions}
                onSelectSpot={handleSelectSpotWithCamera}
                onClearSpot={handleClearSpot}
                hoveredSpotId={mapHoveredSpotId}
                onHoverSpotIds={setHoveredSpotIds}
              />
            ) : ws.systemLensActive ? (
              <AtlasLensColumn
                selectedLensId={ws.selectedRecognitionLens}
                selectedConnection={ws.selectedConnection}
                selectedKnowledgeConnectionId={
                  ws.selection.pinnedConnection?.kind === "knowledge"
                    ? ws.selection.pinnedConnection.id
                    : ws.selection.focus.kind === "knowledge-connection"
                      ? ws.selection.focus.id
                      : undefined
                }
                spots={ws.scopedAtlas.spots}
                displaySpots={ws.displaySpots}
                claims={ws.scopedClaims}
                selectedSpotId={ws.selectedSpot?.id ?? ""}
                selectedRouteNodeId={ws.selectedRouteNodeId}
                selectedTopicId={ws.selectedLensTopicId}
                selectedSuggestion={ws.selectedSuggestion}
                suggestions={ws.allSuggestions}
                activeScopeClusterId={ws.activeScopeClusterId}
                onSelectScopeCluster={ws.selectScopeCluster}
                onSelectTopic={handleSelectTopic}
                onSelectRouteNode={handleSelectRouteNode}
                onSelectSpot={handleSelectSpotWithCamera}
                onSelectSuggestion={handleSelectSuggestionWithCamera}
                onSelectRecognitionLens={handleSelectRecognitionLens}
                onSelectKnowledgeConnection={handleSelectKnowledgeConnection}
                hoveredSpotId={mapHoveredSpotId}
                hoveredSuggestionId={mapHoveredSuggestionId}
                onHoverSpotIds={setHoveredSpotIds}
                onHoverSuggestionIds={setHoveredSuggestionIds}
              />
            ) : null}
          </div>
        ) : (
          <AtlasMobileLensLauncher
            availableLenses={ws.availableRecognitionLenses}
            onSelectStratumMode={() => ws.handleSelectMode("stratum")}
            onSelectRecognitionLens={handleSelectRecognitionLens}
          />
        )}

        <AtlasSpotInspector
          systemLensActive={ws.companionActive}
          selectedSuggestion={ws.selectedSuggestion}
          selectedSuggestionSpots={ws.selectedSuggestionSpots}
          selectedSpot={ws.selectedSpot}
          selectedSpotClaims={ws.selectedSpotClaims}
          selectedSpotKnowledge={ws.selectedSpotKnowledge}
          selectedConnection={ws.selectedConnection}
          connectionColor={ws.connectionColor}
          spotConnections={ws.spotConnections}
          connectionStatuses={ws.connectionStatuses}
          includeRejectedConnections={ws.includeRejectedConnections}
          suggestions={ws.visibleSuggestions}
          suggestionStatuses={ws.suggestionStatuses}
          stratumContext={ws.stratumContext}
          surfaceResolution={
            ws.selectedSpot
              ? ws.surfaceHorizonIndex.bySpotId.get(ws.selectedSpot.id)
              : undefined
          }
          devotionMembership={
            ws.selectedSpot
              ? ws.fullDevotionMemberships.get(ws.selectedSpot.id)
              : undefined
          }
          onClearFocus={() => ws.dispatchSelection({ type: "clear-focus", preserveCamera: true })}
          onSelectSpot={handleSelectSpotWithCamera}
          onHoverSpotIds={setHoveredSpotIds}
          onSelectConnection={ws.selectConnection}
          onUpdatePositionStatus={ws.updatePositionStatus}
          onUpdateConnectionStatus={ws.updateConnectionStatus}
          onUpdateSuggestionStatus={ws.updateSuggestionStatus}
          onSelectRecognitionLens={handleSelectRecognitionLens}
          onToggleIncludeRejected={ws.setIncludeRejectedConnections}
          onSelectSuggestion={ws.selectSuggestion}
          onSelectMode={ws.handleSelectMode}
        />
      </section>
      </div>

      {ws.selectedSuggestion ? (
        <SuggestionDrawer
          datasetId={dataset.datasetId}
          suggestion={ws.selectedSuggestion}
          anchorSpots={ws.selectedSuggestionSpots}
          claims={ws.selectedSuggestionClaims}
          connections={ws.selectedSuggestionConnections}
          status={ws.selectedSuggestionStatus}
          onStatusChange={(status) => ws.updateSuggestionStatus(ws.selectedSuggestion!.id, status)}
          onClose={() => ws.dispatchSelection({ type: "clear-focus", preserveCamera: true })}
          onSelectAnchorSpot={handleSelectSpotWithCamera}
          onSelectConnection={ws.selectSuggestionConnection}
          onSelectLens={(lensId, topicId) => handleSelectRecognitionLens(lensId, topicId)}
        />
      ) : ws.selectedConnection ? (
        <AtlasConnectionDrawer
          connection={ws.selectedConnection}
          selectedEra={ws.selectedEra}
          connectedSpots={ws.connectedSpots}
          selectedClaims={ws.selectedClaims}
          onSelectSpot={handleSelectSpotWithCamera}
          onClose={handleClearMapConnection}
        />
      ) : ws.systemLensActive && ws.lensContinuations.length > 0 ? (
        <LensContinuationQueue
          suggestions={ws.lensContinuations}
          statuses={ws.suggestionStatuses}
          onSelect={handleSelectSuggestionWithCamera}
        />
      ) : null}

      {/* スマホ専用：画面下部の3タブ固定ナビゲーション */}
      <AtlasMobileBottomNav
        activeMobileTab={activeMobileTab}
        displaySpotCount={ws.displaySpots.length}
        explorationMode={ws.explorationMode}
        stratumAxis={ws.stratumAxis}
        selectedStrata={ws.selectedStrata}
        selectedDevotionIds={ws.selectedDevotionIds}
        selectedLensLabel={ws.selectedLensDefinition?.label}
        activeMobileTargetName={activeMobileTargetName}
        onSelectMobileTab={handleSelectMobileTab}
      />
    </main>
  );
}
