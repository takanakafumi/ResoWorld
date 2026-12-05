"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { buildLensExplorationLinksByIdentity } from "@/domain/lens-packs/exploration-links";
import { resolveEntityVisitState } from "@/domain/lens-packs/entity-visit-state";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import { resolveLensEntityForSpot } from "@/domain/lens-packs/preset-selection";
import { lensEntityNamesMatch } from "@/domain/lens-packs/entity-identity";
import {
  matchLensNodeForCandidate,
  matchCandidateForLensNode,
  matchLensNodeForSpot,
  resolveSpotForLensNode,
} from "@/domain/lenses/candidate-matching";
import { getEntityKindMeta, getNodeVisualTier } from "@/domain/lenses/entity-presentation";
import { getRelationMeta, getTopicStructuralThesis } from "@/domain/lenses/relation-presentation";
import { calculateFactionPolarLayout } from "@/domain/lenses/layout/faction-polar-layout";
import {
  calculateScopeClusterCenter,
  calculateScopeClusterFraming,
  resolveScopeClusterNodeIds,
} from "@/domain/lenses/scope-clustering";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type {
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import styles from "./atlas.module.css";
import lensGraphStyles from "./lens-graph-shared.module.css";
import archetypeStyles from "./lens-archetype-details.module.css";
import { FactionNetworkInspector } from "./faction-network-inspector";
import { useLensZoomPan, LensZoomControls } from "./use-lens-zoom-pan";
import { StructuralThesisBanner } from "./structural-thesis-banner";
import { ScopeClusterTabs } from "./scope-cluster-tabs";

export function FactionNetworkLens({
  lensLabel = "政治・社会",
  topic,
  claims,
  spots,
  selectedSpotId,
  selectedNodeId,
  selectedSuggestion,
  suggestions = [],
  onSelectSpot,
  onSelectNode,
  onSelectSuggestion,
  onSelectPortal,
  activeScopeClusterId,
  onSelectScopeCluster,
  connection,
  selectedKnowledgeConnectionId,
  onSelectKnowledgeConnection,
  hoveredNodeIds,
  onHoverNode,
}: {
  lensLabel?: string;
  topic: ResolvedLensTopic;
  claims: ReviewDataset["claims"];
  spots: ReviewAtlasSpot[];
  selectedSpotId: string;
  selectedNodeId?: string;
  selectedSuggestion?: ReviewExplorationSuggestion;
  suggestions?: ReviewExplorationSuggestion[];
  activeScopeClusterId?: string | null;
  onSelectScopeCluster?: (id: string) => void;
  onSelectSpot: (spotId: string) => void;
  onSelectNode?: (nodeId: string) => void;
  onSelectSuggestion?: (suggestionId: string) => void;
  onSelectPortal?: (lensId: string, topicId: string, nodeId?: string) => void;
  connection?: ReviewAtlasConnection;
  selectedKnowledgeConnectionId?: string;
  onSelectKnowledgeConnection?: (connectionId: string) => void;
  hoveredNodeIds?: ReadonlySet<string>;
  onHoverNode?: (nodeId: string | null) => void;
}) {
  const pack = topic.pack;
  const projection = useMemo(() => projectLensPreset(pack, topic.presetId), [pack, topic.presetId]);
  const nodeById = useMemo(() => new Map(projection.nodes.map((n) => [n.id, n])), [projection.nodes]);
  const packEntityById = useMemo(() => new Map(pack.entities.map((e) => [e.id, e])), [pack.entities]);

  const explorationLinks = useMemo(
    () => buildLensExplorationLinksByIdentity(claims, spots, projection.nodes),
    [claims, spots, projection.nodes],
  );

  const selectedSpot = spots.find((spot) => spot.id === selectedSpotId);
  const spotEntity = useMemo(
    () => resolveLensEntityForSpot(pack, topic.presetId, selectedSpot),
    [pack, selectedSpot, topic.presetId],
  );

  const matchedCandidate = useMemo(
    () => matchLensNodeForCandidate(projection.nodes, selectedSuggestion),
    [projection.nodes, selectedSuggestion],
  );
  const matchedSuggestionNodeId = matchedCandidate?.id;

  const [internalSelectedNodeId, setInternalSelectedNodeId] = useState("");
  const [internalHoveredNodeId, setInternalHoveredNodeId] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"node" | "context" | "sources">("context");

  // Headless Polar Faction Layout Engine
  const { nodePositions, factionZones, edges: layoutEdges, canvasWidth, canvasHeight, boundaryAxis } = useMemo(() => {
    return calculateFactionPolarLayout(projection.nodes, projection.edges, {
      designatedFactions: topic.designatedFactions,
      boundaryAxis: topic.boundaryAxis,
    });
  }, [projection.nodes, projection.edges, topic.designatedFactions, topic.boundaryAxis]);

  // Active node determination
  const activeNodeId = useMemo(() => {
    if (internalSelectedNodeId && projection.nodes.some((n) => n.id === internalSelectedNodeId)) {
      return internalSelectedNodeId;
    }
    if (matchedSuggestionNodeId && projection.nodes.some((n) => n.id === matchedSuggestionNodeId)) {
      return matchedSuggestionNodeId;
    }
    if (selectedNodeId) {
      const direct = projection.nodes.find((n) => n.id === selectedNodeId);
      if (direct) return direct.id;
      const byName = projection.nodes.find((n) =>
        [n.label, ...n.aliases].some((name) => lensEntityNamesMatch(name, selectedNodeId)),
      );
      if (byName) return byName.id;
    }
    if (spotEntity && projection.nodes.some((n) => n.id === spotEntity.id)) {
      return spotEntity.id;
    }
    return projection.nodes[0]?.id ?? "";
  }, [internalSelectedNodeId, matchedSuggestionNodeId, selectedNodeId, spotEntity, projection.nodes]);

  const activeNode = nodeById.get(activeNodeId) ?? packEntityById.get(activeNodeId);

  const {
    zoom,
    pan,
    isPanning,
    isCentering,
    isExpanded,
    toggleExpand,
    centerOn,
    viewportRef,
    pointerHandlers,
    handleZoom,
    handleResetZoom,
    isClickSuppressed,
  } = useLensZoomPan();

  const activeScopeCluster = useMemo(
    () => topic.scopeClusters?.find((c) => c.id === activeScopeClusterId) ?? topic.scopeClusters?.find((c) => c.default),
    [topic.scopeClusters, activeScopeClusterId],
  );

  const scopedNodeIdSet = useMemo(() => {
    return resolveScopeClusterNodeIds(pack, topic.presetId, activeScopeCluster);
  }, [pack, topic.presetId, activeScopeCluster]);

  const lastCenteredScopeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeScopeClusterId) {
      lastCenteredScopeRef.current = null;
      return;
    }
    if (activeScopeClusterId === lastCenteredScopeRef.current) return;
    lastCenteredScopeRef.current = activeScopeClusterId;

    const framing = calculateScopeClusterFraming(nodePositions, scopedNodeIdSet, {
      width: canvasWidth,
      height: canvasHeight,
    });
    if (framing) {
      centerOn(framing.centerX, framing.centerY, framing.targetZoom);
    } else {
      handleResetZoom();
    }
  }, [activeScopeClusterId, scopedNodeIdSet, nodePositions, canvasWidth, canvasHeight, centerOn, handleResetZoom]);

  useEffect(() => {
    let matchedId = "";
    if (selectedSpot) {
      const matched = matchLensNodeForSpot(projection.nodes, selectedSpot, explorationLinks);
      if (matched) matchedId = matched.id;
    } else if (selectedSuggestion) {
      const matchedNode = matchLensNodeForCandidate(projection.nodes, selectedSuggestion);
      if (matchedNode) {
        matchedId = matchedNode.id;
      }
    }
    if (matchedId) {
      setInternalSelectedNodeId(matchedId);
      setInspectorTab("node");
      const pos = nodePositions.get(matchedId);
      if (pos) {
        centerOn(pos.x, pos.y);
      }
    } else {
      setInternalSelectedNodeId("");
      setInspectorTab("context");
    }
  }, [selectedSuggestion?.id, selectedSpotId, selectedSpot, topic.id, centerOn, explorationLinks, nodePositions, projection.nodes]);

  // Assertions touching activeNode
  const selectedEdges = projection.edges.filter(
    (e) => e.subjectId === activeNodeId || e.objectId === activeNodeId,
  );
  const selectedAssertions = useMemo(() => {
    const edgeIds = new Set(selectedEdges.map((e) => e.id));
    return pack.assertions.filter((a) => edgeIds.has(a.id));
  }, [selectedEdges, pack.assertions]);

  const selectNode = (nodeId: string) => {
    if (isClickSuppressed()) return;
    setInternalSelectedNodeId(nodeId);
    setInspectorTab("node");
    const pos = nodePositions.get(nodeId);
    if (pos) {
      centerOn(pos.x, pos.y);
    }
    const node = nodeById.get(nodeId) ?? packEntityById.get(nodeId);
    const link = explorationLinks.get(nodeId);
    const spotId = resolveSpotForLensNode(node, link, spots);
    if (spotId) {
      onSelectSpot(spotId);
      return;
    }
    if (onSelectSuggestion && node && suggestions.length > 0) {
      const candidate = matchCandidateForLensNode(node, suggestions);
      if (candidate) {
        onSelectSuggestion(candidate.id);
        return;
      }
    }
    onSelectNode?.(nodeId);
  };

  const isCandidateSelected = Boolean(
    selectedSuggestion && matchedSuggestionNodeId && activeNodeId === matchedSuggestionNodeId,
  );

  return (
    <aside className={styles.genealogyPanel} aria-label={`${topic.label}の勢力・相関レンズ`}>
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.panelIndex}>LENS ({topic.archetypeLabel})</span>
          <h2>{lensLabel}</h2>
        </div>
        <span>PACK {pack.version} / FACTION</span>
      </div>

      <div className={`${styles.genealogyBody} ${archetypeStyles.factionNetworkBody}`}>
        {/* Sleek Compact Context Bar */}
        <div className={lensGraphStyles.lensCompactContextBar}>
          <span className={lensGraphStyles.topicArchetypePill}>勢力・相関型</span>
          <strong>{topic.label}</strong>
          <small>{factionZones.length}陣営の勢力対峙</small>
        </div>

        {/* Structural Thesis Banner: Instantly conveys the mental model at a single glance */}
        <StructuralThesisBanner topic={topic} />

        {/* Scope Cluster Selector Tabs (中核拠点 vs 広域防衛・同盟網の空間スケール切替) */}
        <ScopeClusterTabs
          scopeClusters={topic.scopeClusters}
          activeScopeClusterId={activeScopeClusterId}
          onSelectScopeCluster={onSelectScopeCluster}
        />

        {/* Interactive Visual SVG Faction Polar Diagram with Zoom & Pan */}
        <div
          ref={viewportRef}
          className={styles.lensGraphViewport}
          data-expanded={isExpanded}
          style={{ cursor: isPanning ? "grabbing" : "grab" }}
          {...pointerHandlers}
        >
          <LensZoomControls
            zoom={zoom}
            onZoom={handleZoom}
            onReset={handleResetZoom}
            isExpanded={isExpanded}
            onToggleExpand={toggleExpand}
          />
          <div className={lensGraphStyles.lensZoomHint}>
            <span className={lensGraphStyles.lensZoomHintDesktop}>ドラッグで移動 · ホイールで拡大縮小</span>
            <span className={lensGraphStyles.lensZoomHintMobile}>ピンチで拡大縮小 · 1本指で移動 · ダブルタップ</span>
          </div>

          <svg
            className={lensGraphStyles.lensGraphSvg}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
            role="img"
            aria-label={`${projection.title} 勢力相関・対峙構造図`}
          >
            <defs>
              <marker
                id="faction-active-arrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 2 L 7 5 L 0 8 z" fill="var(--gold)" />
              </marker>
            </defs>

            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`} style={{ transition: isCentering ? "transform 0.42s cubic-bezier(0.2, 0.9, 0.3, 1)" : "none" }}>
              {/* 1. Faction Zone Background Cards */}
              {factionZones.map((zone) => {
                const hasScopedNodeInZone = scopedNodeIdSet
                  ? zone.memberNodeIds.some((id) => scopedNodeIdSet.has(id))
                  : true;
                return (
                  <g
                    key={zone.id}
                    style={{
                      opacity: hasScopedNodeInZone ? 1 : 0.32,
                      transition: "opacity 0.35s ease",
                    }}
                  >
                    <rect
                      x={zone.bounds.x}
                      y={zone.bounds.y}
                      width={zone.bounds.width}
                      height={zone.bounds.height}
                      rx={10}
                      className={archetypeStyles.factionZoneRect}
                      style={{
                        fill: `color-mix(in srgb, ${zone.color} 8%, rgba(6, 20, 20, 0.85))`,
                        stroke: `color-mix(in srgb, ${zone.color} 35%, transparent)`,
                      }}
                    />
                    {/* Zone Header Label */}
                    <text
                      x={zone.bounds.x + 14}
                      y={zone.bounds.y + 20}
                      className={archetypeStyles.factionZoneTitle}
                      fill={zone.color}
                    >
                      ★ {zone.label}
                    </text>
                  </g>
                );
              })}

              {/* 2. Central Boundary Axis Line & Emblem */}
              {boundaryAxis ? (
                <g>
                  <line
                    x1={boundaryAxis.x1}
                    y1={boundaryAxis.y1}
                    x2={boundaryAxis.x2}
                    y2={boundaryAxis.y2}
                    className={archetypeStyles.factionDemarcationLine}
                  />
                  <g transform={`translate(${boundaryAxis.x1}, ${(boundaryAxis.y1 + boundaryAxis.y2) / 2})`}>
                    <rect
                      x={-(boundaryAxis.label.length * 5.5 + 16)}
                      y={-10}
                      width={boundaryAxis.label.length * 11 + 32}
                      height={20}
                      rx={10}
                      className={archetypeStyles.factionDemarcationBadge}
                    />
                    <text x={0} y={1} className={archetypeStyles.factionDemarcationText}>
                      {boundaryAxis.icon} {boundaryAxis.label}
                    </text>
                  </g>
                </g>
              ) : null}

              {/* 3. Cross-Faction & Internal Connector Edges */}
              {layoutEdges
                .sort((a, b) => {
                  const aConn = a.subjectId === activeNodeId || a.objectId === activeNodeId;
                  const bConn = b.subjectId === activeNodeId || b.objectId === activeNodeId;
                  if (aConn === bConn) return 0;
                  return aConn ? 1 : -1;
                })
                .map((edge) => {
                  const relMeta = getRelationMeta(edge.predicate, edge.relationFamily);
                  const isConnected = edge.subjectId === activeNodeId || edge.objectId === activeNodeId;
                  const isCross = edge.isCrossFaction;
                  const isEdgeOutOfScope = scopedNodeIdSet
                    ? (!scopedNodeIdSet.has(edge.subjectId) || !scopedNodeIdSet.has(edge.objectId)) && !isConnected
                    : false;

                  const strokeColor = isConnected ? "var(--gold)" : relMeta.color;
                  const lineClass = isConnected
                    ? lensGraphStyles.treeConnectorLineActive
                    : isCross
                      ? lensGraphStyles.treeConnectorLinePersistent
                      : lensGraphStyles.treeConnectorLineSecondary;

                  const showBadge = true;

                  return (
                    <g
                      key={edge.id}
                      style={{
                        opacity: isEdgeOutOfScope ? 0.15 : 1,
                        transition: "opacity 0.35s ease",
                      }}
                    >
                      <path
                        d={edge.pathD}
                        className={lineClass}
                        style={{
                          stroke: strokeColor,
                          strokeDasharray: "none",
                        }}
                        markerEnd={isConnected ? "url(#faction-active-arrow)" : undefined}
                      />
                      {showBadge ? (
                        <g
                          transform={`translate(${edge.labelPosition.x}, ${edge.labelPosition.y})`}
                        >
                          <rect
                            x={-(relMeta.shortLabel.length * 5.2 + 6)}
                            y={-7.5}
                            width={relMeta.shortLabel.length * 10.4 + 12}
                            height={15}
                            rx={3}
                            className={lensGraphStyles.persistentEdgeBadge}
                            style={{
                              stroke: isConnected ? "var(--gold)" : relMeta.border,
                            }}
                          />
                          <text
                            x={0}
                            y={1}
                            className={lensGraphStyles.persistentEdgeText}
                            style={{
                              fill: isConnected ? "var(--gold)" : relMeta.color,
                            }}
                          >
                            {isConnected ? relMeta.label : relMeta.shortLabel}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}

              {/* 4. Interactive Nodes with Visual Hierarchy */}
              {projection.nodes.map((node) => {
                const pos = nodePositions.get(node.id);
                if (!pos) return null;

                const isActive = node.id === activeNodeId;
                const link = explorationLinks.get(node.id);
                const isVisited = resolveEntityVisitState(node, link, spots).isVisited;
                const isMapSelected = Boolean(
                  selectedSpot &&
                    (link?.spotIds.includes(selectedSpot.id) || spotEntity?.id === node.id),
                );

                const tierMeta = getNodeVisualTier({
                  isRootOrCore: pos.isAnchor,
                  level: pos.isBridge ? 1 : 2,
                });
                const halfW = (pos.width + (tierMeta.isProminent ? 14 : 0)) / 2;
                const halfH = tierMeta.height / 2;
                const meta = getEntityKindMeta(node.kind, node);
                const isOutOfScope = scopedNodeIdSet
                  ? !scopedNodeIdSet.has(node.id) && !isActive
                  : false;

                return (
                  <g
                    key={node.id}
                    className={lensGraphStyles.topologyNodeG}
                    data-hovered={hoveredNodeIds?.has(node.id) || internalHoveredNodeId === node.id ? "true" : undefined}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    style={{
                      opacity: isOutOfScope ? 0.22 : 1,
                      filter: isOutOfScope ? "grayscale(75%)" : "none",
                      transition: "opacity 0.35s ease, filter 0.35s ease",
                      cursor: "pointer",
                    }}
                    onClick={() => selectNode(node.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      setInternalHoveredNodeId(node.id);
                      onHoverNode?.(node.id);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      setInternalHoveredNodeId((prev) => (prev === node.id ? "" : prev));
                      onHoverNode?.(null);
                    }}
                  >
                    {/* Node Pill Background */}
                    <rect
                      x={-halfW}
                      y={-halfH}
                      width={pos.width + (tierMeta.isProminent ? 14 : 0)}
                      height={tierMeta.height}
                      rx={tierMeta.isProminent ? 8 : 6}
                      className={lensGraphStyles.topologyNodeRect}
                      data-active={isActive}
                      data-tier={tierMeta.tier}
                      style={{
                        borderColor: isActive ? "var(--gold)" : tierMeta.isProminent ? "var(--gold)" : meta.border,
                      }}
                    />

                    {/* Subtle Visited Status Dot */}
                    <circle
                      cx={-halfW + 8}
                      cy={0}
                      r={3}
                      className={isVisited ? lensGraphStyles.topologyVisitedDot : lensGraphStyles.topologyUnvisitedDot}
                    />

                    {/* Entity Kind Icon */}
                    <text
                      x={-halfW + 20}
                      y={1}
                      fontSize={tierMeta.fontSize}
                      dominantBaseline="middle"
                      textAnchor="middle"
                    >
                      {pos.isAnchor ? "★" : meta.icon}
                    </text>

                    {/* Node Label (Full, no truncation, scaled by tier) */}
                    <text
                      x={isMapSelected ? 6 : 10}
                      y={1}
                      className={lensGraphStyles.topologyNodeText}
                      fontSize={node.label.length > 7 ? tierMeta.fontSize - 1 : tierMeta.fontSize}
                      fontWeight={tierMeta.isProminent ? "700" : "600"}
                    >
                      {node.label}
                    </text>

                    {/* Map Selected Pin */}
                    {isMapSelected ? (
                      <text
                        x={halfW - 9}
                        y={1}
                        fill="var(--gold)"
                        fontSize="10"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        ⚑
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* 5. Split-Stage Tabbed Inspector (Symmetric with Tree & Hub Lenses) */}
        <FactionNetworkInspector
          inspectorTab={inspectorTab}
          onChangeTab={setInspectorTab}
          activeNode={activeNode}
          isCandidateSelected={isCandidateSelected}
          selectedSuggestion={selectedSuggestion}
          selectedEdges={selectedEdges}
          nodeById={nodeById}
          packEntityById={packEntityById}
          onSelectNode={selectNode}
          topic={topic}
          factionZones={factionZones}
          pack={pack}
          selectedAssertions={selectedAssertions}
          styles={styles}
        />
      </div>
    </aside>
  );
}
