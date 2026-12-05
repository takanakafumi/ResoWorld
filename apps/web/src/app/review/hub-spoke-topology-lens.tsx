"use client";

import { useEffect, useMemo, useState } from "react";

import { buildLensExplorationLinksByIdentity } from "@/domain/lens-packs/exploration-links";
import { resolveEntityVisitState } from "@/domain/lens-packs/entity-visit-state";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import { resolveLensEntityForSpot } from "@/domain/lens-packs/preset-selection";
import { lensEntityNamesMatch } from "@/domain/lens-packs/entity-identity";
import { matchLensNodeForCandidate, matchCandidateForLensNode, matchLensNodeForSpot, resolveSpotForLensNode } from "@/domain/lenses/candidate-matching";
import { getEntityKindMeta, getNodeVisualTier } from "@/domain/lenses/entity-presentation";
import { getRelationMeta, getTopicStructuralThesis } from "@/domain/lenses/relation-presentation";
import { calculateHubSpokeOrbitLayout } from "@/domain/lenses/layout/hub-spoke-orbit-layout";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import type {
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import styles from "./atlas.module.css";
import lensGraphStyles from "./lens-graph-shared.module.css";
import archetypeStyles from "./lens-archetype-details.module.css";
import { LensSourceDetails } from "./lens-source-details";
import { useLensZoomPan, LensZoomControls } from "./use-lens-zoom-pan";
import { StructuralThesisBanner } from "./structural-thesis-banner";
import { StructuralGuideContextPanel } from "./structural-guide-context-panel";

type LensNode = LensKnowledgePack["entities"][number];

export function HubSpokeTopologyLens({
  lensLabel = "中心・外縁",
  topic,
  claims,
  spots,
  selectedSpotId,
  selectedNodeId = "",
  selectedSuggestion,
  suggestions = [],
  onSelectSpot,
  onSelectNode,
  onSelectSuggestion,
  onSelectPortal,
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
  onSelectSpot: (spotId: string) => void;
  onSelectNode?: (nodeId: string) => void;
  onSelectSuggestion?: (suggestionId: string) => void;
  onSelectPortal?: (lensId: string, topicId: string, nodeId?: string) => void;
  hoveredNodeIds?: ReadonlySet<string>;
  onHoverNode?: (nodeId: string | null) => void;
}) {
  const pack = topic.pack;
  const projection = useMemo(
    () => projectLensPreset(pack, topic.presetId),
    [pack, topic.presetId],
  );

  const nodeById = useMemo(
    () => new Map(projection.nodes.map((node) => [node.id, node])),
    [projection.nodes],
  );

  const packEntityById = useMemo(
    () => new Map(pack.entities.map((entity) => [entity.id, entity])),
    [pack.entities],
  );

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



  // Topology: Radial Calculations (Headless Layout Engine)
  const {
    hubCore,
    radialPositions,
    spokeEdges,
    hasRing3,
    cx,
    cy,
    r1,
    r2,
    r3,
    canvasWidth,
    canvasHeight,
  } = useMemo(() => {
    const preset = pack.presets.find((p) => p.id === topic.presetId);
    return calculateHubSpokeOrbitLayout(projection.nodes, projection.edges, {
      candidateRootIds: preset?.rootEntityIds,
      designatedRootId: preset?.rootEntityIds?.[0],
    });
  }, [projection.nodes, projection.edges, pack.presets, topic.presetId]);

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
    return hubCore?.id ?? projection.nodes[0]?.id ?? "";
  }, [internalSelectedNodeId, matchedSuggestionNodeId, selectedNodeId, spotEntity, hubCore, projection.nodes]);

  const activeNode = nodeById.get(activeNodeId) ?? hubCore ?? projection.nodes[0];
  const activeLink = activeNode ? explorationLinks.get(activeNode.id) : undefined;
  const isCandidateSelected = Boolean(
    selectedSuggestion && matchedSuggestionNodeId && activeNodeId === matchedSuggestionNodeId,
  );

  const nodeCandidate = useMemo(() => {
    if (!activeNode || suggestions.length === 0) return undefined;
    return matchCandidateForLensNode(activeNode, suggestions);
  }, [activeNode, suggestions]);

  const selectedAssertions = useMemo(() => {
    if (!activeNodeId) return projection.edges;
    const related = projection.edges.filter(
      (edge) => edge.subjectId === activeNodeId || edge.objectId === activeNodeId,
    );
    return related.length > 0 ? related : projection.edges;
  }, [activeNodeId, projection.edges]);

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
      const pos = radialPositions.get(matchedId);
      if (pos) {
        centerOn(pos.x, pos.y);
      }
    } else {
      setInternalSelectedNodeId("");
      setInspectorTab("context");
    }
  }, [selectedSuggestion?.id, selectedSpotId, selectedSpot, topic.id, centerOn, explorationLinks, radialPositions, projection.nodes]);

  const selectNode = (nodeId: string) => {
    if (isClickSuppressed()) return;
    setInternalSelectedNodeId(nodeId);
    setInspectorTab("node");
    const pos = radialPositions.get(nodeId);
    if (pos) {
      centerOn(pos.x, pos.y);
    }
    const node = nodeById.get(nodeId) ?? packEntityById.get(nodeId);
    const link = explorationLinks.get(nodeId);
    const linkedSpotId = resolveSpotForLensNode(node, link, spots);
    if (linkedSpotId) {
      onSelectSpot(linkedSpotId);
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

  const activePos = activeNode ? radialPositions.get(activeNode.id) : undefined;

  return (
    <aside className={styles.genealogyPanel} aria-label={`${lensLabel}レンズ`}>
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.panelIndex}>LENS ({topic.archetypeLabel})</span>
          <h2>{lensLabel}</h2>
        </div>
        <span>
          PACK {projection.packVersion} / {projection.status.toUpperCase()}
        </span>
      </div>

      <div className={styles.genealogyBody}>
        {/* Sleek Compact Context Bar (Prevents Vertical Scroll Pressure) */}
        <div className={lensGraphStyles.lensCompactContextBar}>
          <span className={lensGraphStyles.topicArchetypePill}>中心・外縁型</span>
          <strong>{topic.label || projection.title}</strong>
          <small>下段タブで詳細・解説・史料を閲覧</small>
        </div>

        {/* Structural Thesis Banner: Instantly conveys the mental model at a single glance */}
        <StructuralThesisBanner topic={topic} />

        {/* Visual Radial Topology SVG Diagram with Zoom & Pan */}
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
            aria-label={`${topic.label || projection.title} 中心・外縁トポロジー構造図`}
          >
            <defs>
              <marker
                id="topology-active-arrow"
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
              {/* Concentric Orbit Rings & Ring Axis Labels */}
              <circle cx={cx} cy={cy} r={r1} className={archetypeStyles.topologyOrbitRing} />
              <text x={cx + 10} y={cy - r1 + 13} className={archetypeStyles.topologyRingLabel}>
                内環・中枢聖域
              </text>
              <circle cx={cx} cy={cy} r={r2} className={archetypeStyles.topologyOrbitRing} />
              <text x={cx + 10} y={cy - r2 + 13} className={archetypeStyles.topologyRingLabel}>
                中環・中継拠点
              </text>
              {hasRing3 ? (
                <>
                  <circle cx={cx} cy={cy} r={r3} className={archetypeStyles.topologyOrbitRing} />
                  <text x={cx + 10} y={cy - r3 + 13} className={archetypeStyles.topologyRingLabel}>
                    外環・広域展開
                  </text>
                </>
              ) : null}

              {/* Radial Spoke Connecting Lines with Semantic Colors & Key Spoke Badges */}
              {[...spokeEdges]
                .sort((a, b) => {
                  const aConn = a.subjectId === activeNodeId || a.objectId === activeNodeId;
                  const bConn = b.subjectId === activeNodeId || b.objectId === activeNodeId;
                  if (aConn === bConn) return 0;
                  return aConn ? 1 : -1;
                })
                .map((spoke) => {
                  const relMeta = getRelationMeta(spoke.predicate);
                  const isConnected = spoke.subjectId === activeNodeId || spoke.objectId === activeNodeId;
                  const isRadial = spoke.isRadial;

                  const strokeColor = isConnected ? "var(--gold)" : relMeta.color;
                  const lineClass = isConnected
                    ? archetypeStyles.topologySpokeLineActive
                    : isRadial
                      ? lensGraphStyles.treeConnectorLinePersistent
                      : archetypeStyles.topologySpokeLineDimmed;

                  // Show relation badges on all spokes so relations are visible and clear at a glance
                  const showBadge = true;

                  return (
                    <g key={spoke.id}>
                      <path
                        d={spoke.pathD}
                        className={lineClass}
                        style={{
                          stroke: strokeColor,
                          strokeDasharray: "none",
                        }}
                        markerEnd={isConnected ? "url(#topology-active-arrow)" : undefined}
                      />
                      {showBadge ? (
                        <g
                          transform={`translate(${spoke.labelPosition.x}, ${spoke.labelPosition.y})`}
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
                            {isConnected ? spoke.relation : relMeta.shortLabel}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}

              {/* Interactive Topology Nodes with Visual Hierarchy (Tiered Nodes) */}
              {projection.nodes.map((node) => {
                const pos = radialPositions.get(node.id);
                if (!pos) return null;

                const isActive = node.id === activeNodeId;
                const link = explorationLinks.get(node.id);
                const isVisited = resolveEntityVisitState(node, link, spots).isVisited;
                const isMapSelected = Boolean(
                  selectedSpot &&
                    (link?.spotIds.includes(selectedSpot.id) || spotEntity?.id === node.id),
                );

                const tierMeta = getNodeVisualTier({
                  isRootOrCore: pos.isCore,
                  level: pos.ring,
                });

                const halfW = (pos.width + (tierMeta.isProminent ? 14 : 0)) / 2;
                const halfH = tierMeta.height / 2;

                const isHovered = Boolean(hoveredNodeIds?.has(node.id) || internalHoveredNodeId === node.id);

                return (
                  <g
                    key={node.id}
                    className={lensGraphStyles.topologyNodeG}
                    data-hovered={isHovered ? "true" : undefined}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => selectNode(node.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      setInternalHoveredNodeId(node.id);
                      onHoverNode?.(node.id);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType && event.pointerType !== "mouse") return;
                      setInternalHoveredNodeId("");
                      onHoverNode?.(null);
                    }}
                  >
                    {/* Node Pill Background */}
                    <rect
                      x={-halfW}
                      y={-halfH}
                      width={pos.width + (tierMeta.isProminent ? 14 : 0)}
                      height={tierMeta.height}
                      rx={pos.isCore ? 9 : 6}
                      className={lensGraphStyles.topologyNodeRect}
                      data-active={isActive}
                      data-core={pos.isCore}
                      data-tier={tierMeta.tier}
                      style={{
                        borderColor: isActive ? "var(--gold)" : pos.isCore ? "var(--gold)" : undefined,
                      }}
                    />

                    {/* Subtle Visited Status Dot */}
                    <circle
                      cx={-halfW + 10}
                      cy={0}
                      r={3.5}
                      className={isVisited ? lensGraphStyles.topologyVisitedDot : lensGraphStyles.topologyUnvisitedDot}
                    />

                    {/* Node Label (Full, scaled by visual tier) */}
                    <text
                      x={pos.isCore ? 2 : (isMapSelected ? -4 : 4)}
                      y={1}
                      className={lensGraphStyles.topologyNodeText}
                      fontSize={tierMeta.fontSize}
                      fontWeight={tierMeta.isProminent ? "700" : "600"}
                    >
                      {pos.isCore ? `🎯 ${node.label}` : `${getEntityKindMeta(node.kind).icon} ${node.label}`}
                    </text>

                    {/* Map Selected Pin */}
                    {isMapSelected ? (
                      <text
                        x={halfW - 10}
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

        {/* Split-Stage Tabbed Inspector (Solves Issue A: View Fragmentation) */}
        <div className={archetypeStyles.lensInspectorContainer}>
          <div className={archetypeStyles.lensInspectorTabs}>
            <button
              type="button"
              className={archetypeStyles.lensInspectorTabBtn}
              data-active={inspectorTab === "node"}
              onClick={() => setInspectorTab("node")}
            >
              🎯 {activeNode ? activeNode.label : "ノード詳細"}
            </button>
            <button
              type="button"
              className={archetypeStyles.lensInspectorTabBtn}
              data-active={inspectorTab === "context"}
              onClick={() => setInspectorTab("context")}
            >
              📖 テーマ解説
            </button>
            <button
              type="button"
              className={archetypeStyles.lensInspectorTabBtn}
              data-active={inspectorTab === "sources"}
              onClick={() => setInspectorTab("sources")}
            >
              📚 典拠・史料 ({selectedAssertions.length})
            </button>
          </div>

          <div className={archetypeStyles.lensInspectorTabBody}>
            {inspectorTab === "node" && activeNode ? (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <span className={archetypeStyles.entityKindBadge} data-kind={activeNode.kind}>
                    {getEntityKindMeta(activeNode.kind).icon} {getEntityKindMeta(activeNode.kind).label}
                  </span>
                  <strong style={{ fontSize: "14px", color: "var(--gold)" }}>{activeNode.label}</strong>
                  {activePos?.isCore ? (
                    <span
                      style={{
                        fontSize: "11px",
                        color: "var(--gold)",
                        fontWeight: 700,
                        marginLeft: "auto",
                      }}
                    >
                      🎯 中心拠点
                    </span>
                  ) : activePos?.ring ? (
                    <span
                      style={{
                        fontSize: "10px",
                        color: "var(--aqua)",
                        fontWeight: 600,
                        marginLeft: "auto",
                      }}
                    >
                      {activePos.ring === 1 ? "内環（直結拠点）" : "外環（広域ネットワーク）"}
                    </span>
                  ) : null}
                </div>

                {activeNode.description ? (
                  <p style={{ margin: "4px 0 8px", fontSize: "12px", lineHeight: "1.5", color: "var(--ink)" }}>
                    {activeNode.description}
                  </p>
                ) : null}

                {/* Spot Connection Callout */}
                {activeLink && activeLink.spotIds.length > 0 ? (
                  <div className={archetypeStyles.factionSpotBox} style={{ marginTop: "10px" }}>
                    <span className={archetypeStyles.factionSpotTitle}>📍 関連する現地スポット（地図で確認）</span>
                    <div className={archetypeStyles.factionSpotList}>
                      {activeLink.spotIds.map((sId) => {
                        const spot = spots.find((s) => s.id === sId);
                        if (!spot) return null;
                        const isSelected = spot.id === selectedSpotId;

                        return (
                          <button
                            key={spot.id}
                            type="button"
                            className={archetypeStyles.factionSpotItem}
                            data-active={isSelected}
                            onClick={() => onSelectSpot(spot.id)}
                            title={`${spot.name}を地図上でフォーカス`}
                          >
                            <div className={archetypeStyles.factionSpotItemMain}>
                              <span className={archetypeStyles.factionSpotItemName}>📍 {spot.name}</span>
                              <small className={archetypeStyles.factionSpotItemMeta}>{spot.region} · {spot.kind}</small>
                            </div>
                            <span className={archetypeStyles.factionSpotItemAction}>地図で見る ↗</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Unvisited Frontier Candidate Callout */}
                {nodeCandidate ? (
                  <div className={archetypeStyles.factionSpotBox} style={{ marginTop: "10px", borderColor: "rgba(254, 240, 138, 0.4)" }}>
                    <span className={archetypeStyles.factionSpotTitle} style={{ color: "var(--gold)" }}>🎯 未訪問の探索候補地（地図で確認）</span>
                    <button
                      type="button"
                      className={archetypeStyles.factionSpotItem}
                      data-active={selectedSuggestion?.id === nodeCandidate.id}
                      onClick={() => onSelectSuggestion?.(nodeCandidate.id)}
                      title={`${nodeCandidate.targetName}を地図上で選択`}
                    >
                      <div className={archetypeStyles.factionSpotItemMain}>
                        <span className={archetypeStyles.factionSpotItemName}>⚑ {nodeCandidate.targetName}</span>
                        <small className={archetypeStyles.factionSpotItemMeta}>{nodeCandidate.title}</small>
                      </div>
                      <span className={archetypeStyles.factionSpotItemAction}>地図で見る ↗</span>
                    </button>
                    {nodeCandidate.question ? (
                      <p style={{ margin: "6px 0 0", fontSize: "11px", color: "var(--gold)", lineHeight: "1.4" }}>
                        ❓ {nodeCandidate.question}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {isCandidateSelected ? (
                  <div className={archetypeStyles.candidateFocusNotice}>
                    <strong>🎯 候補地探索と一致</strong>
                    <p>選択中の未訪問候補は、この中心・外縁トポロジーの構成拠点です。</p>
                  </div>
                ) : null}
              </div>
            ) : inspectorTab === "node" ? (
              <p style={{ color: "var(--muted)", fontSize: "12px", margin: 0 }}>
                図上のノードをクリックすると、ここに人物・神格・拠点の詳細と探索接続が表示されます。
              </p>
            ) : inspectorTab === "context" ? (
              <StructuralGuideContextPanel
                topic={topic}
                projectionTitle={topic.label || projection.title}
              />
            ) : (
              <LensSourceDetails pack={pack} assertions={selectedAssertions} />
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
