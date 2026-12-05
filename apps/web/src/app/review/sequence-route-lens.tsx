"use client";

import { useEffect, useMemo, useState } from "react";

import { buildLensExplorationLinksByIdentity } from "@/domain/lens-packs/exploration-links";
import {
  formatEntityVisitBadge,
  resolveEntityVisitState,
} from "@/domain/lens-packs/entity-visit-state";
import { projectLensPreset } from "@/domain/lens-packs/projection";
import { resolveLensEntityForSpot } from "@/domain/lens-packs/preset-selection";
import { lensEntityNamesMatch } from "@/domain/lens-packs/entity-identity";
import {
  matchLensNodeForCandidate,
  matchCandidateForLensNode,
  matchLensNodeForSpot,
  resolveSpotForLensNode,
} from "@/domain/lenses/candidate-matching";
import { getEntityKindMeta } from "@/domain/lenses/entity-presentation";
import {
  getTopicStructuralThesis,
  getRouteTransitSegment,
} from "@/domain/lenses/relation-presentation";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type {
  ReviewAtlasConnection,
  ReviewAtlasSpot,
  ReviewDataset,
  ReviewExplorationSuggestion,
} from "@/domain/review/types";

import styles from "./atlas.module.css";
import lensGraphStyles from "./lens-graph-shared.module.css";
import localStyles from "./sequence-route-lens.module.css";
import phaseStyles from "./scope-cluster-tabs.module.css";
import {
  SequenceRouteHypothesisForks,
  SequenceRouteWaypointInspector,
} from "./sequence-route-inspector";
import { StructuralThesisBanner } from "./structural-thesis-banner";
import { ScopeClusterTabs } from "./scope-cluster-tabs";
import { resolveScopeClusterNodeIds } from "@/domain/lenses/scope-clustering";

export function SequenceRouteLens({
  lensLabel = "ルート",
  topic,
  claims,
  spots,
  selectedSpotId,
  selectedNodeId,
  selectedSuggestion,
  suggestions = [],
  activeScopeClusterId,
  onSelectScopeCluster,
  onSelectSpot,
  onSelectNode,
  onSelectSuggestion,
  onSelectPortal,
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
  onSelectScopeCluster?: (scopeClusterId: string) => void;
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
  const [selectedHypothesisId, setSelectedHypothesisId] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState("");

  const activeScopeCluster = useMemo(
    () => topic.scopeClusters?.find((c) => c.id === activeScopeClusterId) ?? topic.scopeClusters?.find((c) => c.default),
    [topic.scopeClusters, activeScopeClusterId],
  );

  const scopedNodeIdSet = useMemo(() => {
    return resolveScopeClusterNodeIds(pack, topic.presetId, activeScopeCluster);
  }, [pack, topic.presetId, activeScopeCluster]);

  // Sync selectedRouteId when scope cluster changes
  useEffect(() => {
    if (activeScopeCluster?.connectionIds && activeScopeCluster.connectionIds.length > 0) {
      const matchConn = activeScopeCluster.connectionIds[0];
      if (matchConn) {
        setSelectedRouteId(matchConn);
      }
    }
  }, [activeScopeCluster]);

  // Sync selectedRouteId when connection prop changes externally (e.g. map click)
  useEffect(() => {
    if (connection?.id) {
      setSelectedRouteId(connection.id);
    }
  }, [connection?.id]);

  // 1. Resolve Primary Connection, Multi-Stage Connections & Hypothesis Forks (ADR-0023 Epistemic Role Separation)
  const { primaryConnection, allLineConnections, stages, hypothesisConnections, evidenceConnections } = useMemo(() => {
    const preset = pack.presets.find((p) => p.id === topic.presetId);
    const allConns = preset?.mapConnections ?? [];

    // Layer 1: Canonical Itinerary (一次史料・典拠本文の旅程本線)
    const lineConns = allConns.filter((c) => {
      if (c.epistemicRole) {
        return c.epistemicRole === "canonical_itinerary";
      }
      return (
        c.displayMode !== "points" &&
        c.displayMode !== "focus-only" &&
        c.displayMode !== "hull" &&
        c.displayMode !== "perimeter" &&
        !c.id.includes("hypothesis") &&
        !c.id.includes("visits") &&
        !c.id.includes("archaeology")
      );
    });

    // Layer 2: Competing Hypotheses & Discrete Candidates (競合仮説・候補地群)
    const hypConns = allConns.filter((c) => {
      if (c.epistemicRole) {
        return (
          c.epistemicRole === "hypothesis_continuation" ||
          c.epistemicRole === "discrete_candidates"
        );
      }
      return c.id.includes("hypothesis") || c.displayMode === "points" || c.displayMode === "focus-only";
    });

    // Layer 3: Field Verification Evidence Clusters (現地検証・考古学展示スポット)
    const evidenceConns = allConns.filter((c) => {
      if (c.epistemicRole) {
        return c.epistemicRole === "evidence_cluster";
      }
      return c.id.includes("visits") || c.id.includes("archaeology") || c.displayMode === "hull";
    });

    const activeRouteId = selectedRouteId || connection?.id;
    let primary = allConns.find(
      (c) => c.id === activeRouteId && (c.epistemicRole === "canonical_itinerary" || !c.epistemicRole)
    );
    if (!primary) {
      primary =
        lineConns.find((c) => c.id === "wajinden-source-route") ??
        lineConns[0] ??
        allConns[0];
    }

    // Topologically chain contiguous succeeding stages (where next stage start matches previous stage end)
    const chainedStages: typeof allConns = [];
    if (primary) {
      chainedStages.push(primary);
      let currentEndId = primary.placeEntityIds[primary.placeEntityIds.length - 1];

      for (const conn of lineConns) {
        if (conn.id !== primary.id && conn.placeEntityIds[0] === currentEndId) {
          chainedStages.push(conn);
          currentEndId = conn.placeEntityIds[conn.placeEntityIds.length - 1];
        }
      }
    }

    return {
      primaryConnection: primary,
      allLineConnections: lineConns,
      stages: chainedStages,
      hypothesisConnections: hypConns,
      evidenceConnections: evidenceConns,
    };
  }, [pack.presets, topic.presetId, connection, selectedRouteId]);

  // 2. Ordered Waypoints along the Route Spine
  const waypoints = useMemo(() => {
    if (!primaryConnection) {
      const placeNodes = projection.nodes.filter((n) => n.kind === "place");
      return placeNodes.map((node) => ({
        id: node.id,
        focusEntityId: undefined as string | undefined,
        label: node.label,
        shortLabel: node.label,
        polityLabel: undefined,
        description: node.description ?? "",
        question: undefined,
        reason: undefined,
        kind: node.kind,
      }));
    }

    // Collect all placeEntityIds across stages if multi-stage (e.g. Jinmu Conquest: 日下 -> 熊野 -> 橿原)
    const placeIds: string[] = [];
    const questions: Record<string, { question: string; reason?: string }> = {};

    stages.forEach((stage) => {
      stage.placeEntityIds.forEach((id) => {
        if (!placeIds.includes(id)) {
          placeIds.push(id);
        }
      });
      if (stage.explorationQuestions) {
        Object.assign(questions, stage.explorationQuestions);
      }
    });

    return placeIds.map((id) => {
      const node = nodeById.get(id) ?? packEntityById.get(id);
      const q = questions[id];
      const focusEntityId = primaryConnection.pointFocusEntityIds?.[id];
      const focusEntity = focusEntityId
        ? nodeById.get(focusEntityId) ?? packEntityById.get(focusEntityId)
        : undefined;

      let displayLabel = node?.label ?? id;
      let polityLabel: string | undefined = undefined;

      // If focusEntity exists and has a distinct polity label (e.g. "伊都国" for "糸島周辺"), bind prominently!
      if (focusEntity && focusEntity.label !== node?.label) {
        displayLabel = `${focusEntity.label}（${node?.label ?? id}）`;
        polityLabel = focusEntity.label;
      }

      return {
        id,
        focusEntityId,
        label: displayLabel,
        shortLabel: focusEntity?.label ?? node?.label ?? id,
        polityLabel,
        description: node?.description ?? focusEntity?.description ?? "",
        question: q?.question,
        reason: q?.reason,
        kind: focusEntity?.kind ?? node?.kind ?? "place",
      };
    });
  }, [primaryConnection, stages, nodeById, packEntityById, projection.nodes]);

  const waypointIdSet = useMemo(() => new Set(waypoints.map((w) => w.id)), [waypoints]);

  // Active node determination
  const activeNodeId = useMemo(() => {
    if (internalSelectedNodeId && (waypointIdSet.has(internalSelectedNodeId) || projection.nodes.some((n) => n.id === internalSelectedNodeId))) {
      return internalSelectedNodeId;
    }
    if (matchedSuggestionNodeId && (waypointIdSet.has(matchedSuggestionNodeId) || projection.nodes.some((n) => n.id === matchedSuggestionNodeId))) {
      return matchedSuggestionNodeId;
    }
    if (selectedNodeId) {
      const direct = waypoints.find((w) => w.id === selectedNodeId) ?? projection.nodes.find((n) => n.id === selectedNodeId);
      if (direct) return direct.id;
      const byName =
        waypoints.find((w) => {
          const entity = packEntityById.get(w.id);
          const aliases = entity?.aliases ?? [];
          return [w.label, ...aliases].some((name) => lensEntityNamesMatch(name, selectedNodeId));
        }) ??
        projection.nodes.find((n) =>
          [n.label, ...n.aliases].some((name) => lensEntityNamesMatch(name, selectedNodeId)),
        );
      if (byName) return byName.id;
    }
    if (spotEntity && (waypointIdSet.has(spotEntity.id) || projection.nodes.some((n) => n.id === spotEntity.id))) {
      return spotEntity.id;
    }
    return waypoints[0]?.id ?? projection.nodes[0]?.id ?? "";
  }, [internalSelectedNodeId, matchedSuggestionNodeId, selectedNodeId, spotEntity, waypointIdSet, waypoints, projection.nodes, packEntityById]);

  const activeWaypoint = waypoints.find((w) => w.id === activeNodeId);
  const activeNode = nodeById.get(activeNodeId) ?? packEntityById.get(activeNodeId);
  const activeNodeMeta = activeNode ? getEntityKindMeta(activeNode.kind, activeNode) : undefined;

  // Derive related Layer 3 evidence clusters for active waypoint (ADR-0023)
  const relatedEvidenceClusters = useMemo(() => {
    if (!activeWaypoint) return [];
    return evidenceConnections.filter((ec) => {
      const matchesPlace = ec.placeEntityIds.includes(activeWaypoint.id);
      const matchesPolity =
        activeWaypoint.focusEntityId &&
        (ec.contextEntityIds.includes(activeWaypoint.focusEntityId) ||
          Object.values(ec.pointFocusEntityIds).includes(activeWaypoint.focusEntityId));
      return matchesPlace || matchesPolity;
    });
  }, [activeWaypoint, evidenceConnections]);

  useEffect(() => {
    let matchedId = "";
    if (selectedSpot) {
      const matched = matchLensNodeForSpot(projection.nodes, selectedSpot, explorationLinks);
      if (matched) matchedId = matched.id;
    } else if (selectedSuggestion) {
      const matched = matchLensNodeForCandidate(projection.nodes, selectedSuggestion);
      if (matched) matchedId = matched.id;
    }
    if (matchedId) {
      setInternalSelectedNodeId(matchedId);
    } else {
      setInternalSelectedNodeId("");
    }
  }, [selectedSuggestion?.id, selectedSpotId, selectedSpot, topic.id, explorationLinks, projection.nodes]);

  const selectedEdges = projection.edges.filter(
    (edge) => edge.subjectId === activeNodeId || edge.objectId === activeNodeId,
  );
  const selectedAssertions = useMemo(() => {
    const edgeIds = new Set(selectedEdges.map((e) => e.id));
    return pack.assertions.filter((a) => edgeIds.has(a.id));
  }, [selectedEdges, pack.assertions]);

  const connectedContextEntities = useMemo(() => {
    const neighborIds = selectedEdges.map((e) =>
      e.subjectId === activeNodeId ? e.objectId : e.subjectId,
    );
    return projection.nodes.filter(
      (n) => neighborIds.includes(n.id) && (n.kind === "person" || n.kind === "deity"),
    );
  }, [selectedEdges, activeNodeId, projection.nodes]);

  const selectNode = (nodeId: string) => {
    setInternalSelectedNodeId(nodeId);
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
    <aside className={styles.genealogyPanel} aria-label={`${topic.label}の回廊・行程レンズ`}>
      <div className={styles.panelHeader}>
        <div>
          <span className={styles.panelIndex}>LENS ({topic.archetypeLabel})</span>
          <h2>{lensLabel}</h2>
        </div>
        <span>PACK {pack.version} / SEQUENCE</span>
      </div>

      <div className={`${styles.genealogyBody} ${lensGraphStyles.routeLensBody}`}>
        {connection ? (
          <section className={localStyles.lensSelectedConnection} aria-label="選択中の探索接続">
            <span>この探索で選択中の接続</span>
            <strong>{connection.title}</strong>
            <p>{connection.summary}</p>
            <small>
              {connection.spotIds.length}地点 · {connection.claimIds.length}件の根拠
            </small>
          </section>
        ) : null}

        {/* Sleek Compact Context Bar */}
        <div className={lensGraphStyles.lensCompactContextBar}>
          <span className={lensGraphStyles.topicArchetypePill}>シーケンス・路線図型</span>
          <strong>{topic.label}</strong>
          <small>{waypoints.length}拠点の行程</small>
        </div>

        {/* Structural Thesis Banner */}
        <StructuralThesisBanner topic={topic} />

        {/* Scope Cluster Selector Tabs (中核区間 vs 広域全行程の空間スケール切替) */}
        <ScopeClusterTabs
          scopeClusters={topic.scopeClusters}
          activeScopeClusterId={activeScopeClusterId}
          onSelectScopeCluster={onSelectScopeCluster}
        />

        {/* Route Phase Selector Tabs (複数区間・フェーズが存在する場合の汎用切替UI) */}
        {allLineConnections.length > 1 ? (
          <div className={phaseStyles.routePhaseTabs} role="tablist" aria-label="行程区間・フェーズ切替">
            {allLineConnections.map((conn) => {
              const isSelected = primaryConnection?.id === conn.id;
              const color = conn.appearance?.color ?? "var(--aqua)";
              return (
                <button
                  key={conn.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={phaseStyles.routePhaseTab}
                  data-active={isSelected}
                  style={{
                    borderColor: isSelected ? color : "rgba(255, 255, 255, 0.12)",
                    background: isSelected ? `${color}22` : "rgba(10, 26, 30, 0.6)",
                    color: isSelected ? "#fff" : "var(--muted)",
                  }}
                  onClick={() => {
                    setSelectedRouteId(conn.id);
                    const firstPlaceId = conn.placeEntityIds[0];
                    if (firstPlaceId) {
                      selectNode(firstPlaceId);
                    }
                  }}
                >
                  <span
                    className={phaseStyles.routePhaseIndicator}
                    style={{ backgroundColor: color }}
                  />
                  <span className={phaseStyles.routePhaseLabel}>{conn.label}</span>
                  <small className={phaseStyles.routePhaseCount}>
                    ({conn.placeEntityIds.length}拠点)
                  </small>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* =========================================================================
            Vertical Transit Route Spine (路線図風・縦型インタラクティブタイムライン)
            - 100% Zero-overlap guarantee: elements flow naturally in CSS flexbox
            - Station cards with polity names (伊都国, 奴国) and modern geography (糸島)
            - Transit vector badges: 渡海千余里, 陸行五百里, etc.
           ========================================================================= */}
        <div className={localStyles.transitSpine} aria-label="行程路線図">
          {waypoints.map((wp, idx) => {
            const nextWp = waypoints[idx + 1];
            const transitSegment = nextWp ? getRouteTransitSegment(wp.id, nextWp.id) : undefined;
            const link = explorationLinks.get(wp.id);
            const placeEntity = nodeById.get(wp.id) ?? packEntityById.get(wp.id);
            const visitState = resolveEntityVisitState(placeEntity ?? wp, link, spots);
            const isVisited = visitState.isVisited;
            const visitBadgeLabel = formatEntityVisitBadge(visitState);
            const isCandidateActive = matchedSuggestionNodeId === wp.id;
            const isActive = activeNodeId === wp.id;
            const isOutOfScope = scopedNodeIdSet ? !scopedNodeIdSet.has(wp.id) && !isActive : false;

            return (
              <div
                key={wp.id}
                className={localStyles.transitStationRow}
                style={{
                  opacity: isOutOfScope ? 0.35 : 1,
                  transition: "opacity 0.3s ease",
                }}
              >
                {/* Station Card Button */}
                <button
                  type="button"
                  className={localStyles.transitStationButton}
                  data-active={isActive}
                  data-candidate-active={isCandidateActive}
                  data-hovered={hoveredNodeIds?.has(wp.id) || internalHoveredNodeId === wp.id ? "true" : undefined}
                  onClick={() => selectNode(wp.id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType && event.pointerType !== "mouse") return;
                    setInternalHoveredNodeId(wp.id);
                    onHoverNode?.(wp.id);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType && event.pointerType !== "mouse") return;
                    setInternalHoveredNodeId((prev) => (prev === wp.id ? "" : prev));
                    onHoverNode?.(null);
                  }}
                >
                  {/* Step Number Circle */}
                  <div className={localStyles.transitStationBadge}>
                    {String(idx + 1).padStart(2, "0")}
                  </div>

                  <div className={localStyles.transitStationInfo}>
                    <div className={localStyles.transitStationHeader}>
                      <strong className={localStyles.transitStationTitle}>{wp.label}</strong>
                      {wp.polityLabel ? (
                        <span className={localStyles.transitStationTag}>史料国名</span>
                      ) : null}
                      {idx === 0 ? (
                        <span className={localStyles.transitStationTag} style={{ background: "rgba(52, 211, 153, 0.2)", color: "#34d399" }}>
                          起点 START
                        </span>
                      ) : idx === waypoints.length - 1 ? (
                        <span className={localStyles.transitStationTag} style={{ background: "rgba(251, 191, 36, 0.2)", color: "#fbbf24" }}>
                          {hypothesisConnections.length > 0 ? "共通幹・終点" : "終点 GOAL"}
                        </span>
                      ) : null}

                      {isCandidateActive ? (
                        <span style={{ color: "#d7a6ff", fontSize: "11px", fontWeight: 700, marginLeft: "auto" }}>
                          ⚑ MAP選択中
                        </span>
                      ) : (
                        <small style={{ color: isVisited ? "var(--aqua)" : "var(--muted)", marginLeft: "auto", fontSize: "10.5px" }}>
                          {visitBadgeLabel}
                        </small>
                      )}
                    </div>

                    {wp.description ? (
                      <span className={localStyles.transitStationSubtitle}>
                        {wp.description}
                      </span>
                    ) : null}
                  </div>
                </button>

                {/* Transit Segment Vector Between Stations */}
                {nextWp ? (
                  <div className={localStyles.transitSegmentVector}>
                    <div className={localStyles.transitSegmentLine} />
                    <span className={localStyles.transitSegmentBadge}>
                      {transitSegment ?? "➔ 次の拠点へ"}
                    </span>
                  </div>
                ) : null}
              </div>
            );
          })}

          {/* Simultaneous Hypothesis Fork */}
          <SequenceRouteHypothesisForks
            presetId={topic.presetId}
            hypothesisConnections={hypothesisConnections}
            selectedKnowledgeConnectionId={selectedKnowledgeConnectionId}
            selectedHypothesisId={selectedHypothesisId}
            onSelectHypothesisId={setSelectedHypothesisId}
            onSelectKnowledgeConnection={onSelectKnowledgeConnection}
            onSelectNode={selectNode}
          />
        </div>

        {/* Active Node Detail Inspector (地点詳細 & 典拠・史料) */}
        {activeWaypoint && activeNode ? (
          <SequenceRouteWaypointInspector
            activeWaypoint={activeWaypoint}
            activeNode={activeNode}
            activeNodeId={activeNodeId}
            activeNodeMeta={activeNodeMeta}
            connectedContextEntities={connectedContextEntities}
            hoveredNodeIds={hoveredNodeIds}
            internalHoveredNodeId={internalHoveredNodeId}
            onSetInternalHoveredNodeId={setInternalHoveredNodeId}
            onHoverNode={onHoverNode}
            explorationLinks={explorationLinks}
            nodeById={nodeById}
            packEntityById={packEntityById}
            spots={spots}
            selectedSpotId={selectedSpotId}
            suggestions={suggestions}
            selectedSuggestion={selectedSuggestion}
            isCandidateSelected={isCandidateSelected}
            relatedEvidenceClusters={relatedEvidenceClusters}
            onSelectSpot={onSelectSpot}
            onSelectNode={selectNode}
            onSelectSuggestion={onSelectSuggestion}
            pack={pack}
            selectedAssertions={selectedAssertions}
            styles={styles}
          />
        ) : null}
      </div>
    </aside>
  );
}
