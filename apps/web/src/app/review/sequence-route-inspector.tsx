"use client";

import {
  resolveEntityVisitState,
  spotMatchesAreaEntity,
} from "@/domain/lens-packs/entity-visit-state";
import { lensEntityNamesMatch } from "@/domain/lens-packs/entity-identity";
import type { LensExplorationLink } from "@/domain/lens-packs/exploration-links";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import type { EntityKindMeta } from "@/domain/lenses/entity-presentation";
import type { ReviewAtlasSpot, ReviewExplorationSuggestion } from "@/domain/review/types";

import { LensSourceDetails } from "./lens-source-details";
import localStyles from "./sequence-route-lens.module.css";

type LensNode = LensKnowledgePack["entities"][number];

export type SequenceRouteHypothesisConnection = {
  id: string;
  label: string;
  description?: string;
  placeEntityIds?: readonly string[];
};

export type SequenceRouteEvidenceCluster = {
  id: string;
  label: string;
  placeEntityIds: readonly string[];
};

export type SequenceRouteWaypointSummary = {
  id: string;
  label: string;
  polityLabel?: string;
  question?: string;
  reason?: string;
};

export function SequenceRouteHypothesisForks({
  presetId,
  hypothesisConnections,
  selectedKnowledgeConnectionId,
  selectedHypothesisId,
  onSelectHypothesisId,
  onSelectKnowledgeConnection,
  onSelectNode,
}: {
  presetId?: string;
  hypothesisConnections: readonly SequenceRouteHypothesisConnection[];
  selectedKnowledgeConnectionId?: string | null;
  selectedHypothesisId: string;
  onSelectHypothesisId: (nextId: string) => void;
  onSelectKnowledgeConnection?: (connectionId: string) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  if (hypothesisConnections.length === 0) return null;

  return (
    <div className={localStyles.transitForkSection} aria-label="競合する史料解釈・仮説分岐">
      <div className={localStyles.transitForkHeader}>
        <span>🌿</span>
        <strong>
          {presetId === "wajinden-comparison"
            ? "不弥国（宇美）からの史料解釈分岐（競合仮説を一目で対比）"
            : "競合する史料解釈・仮説分岐（一目で対比）"}
        </strong>
      </div>

      <div className={localStyles.transitForkGrid}>
        {hypothesisConnections.map((hyp) => {
          const isAsakura = hyp.id.includes("asakura");
          const isIzumo = hyp.id.includes("izumo");
          const isHyuga = hyp.id.includes("hyuga");
          const isKyushu = hyp.id.includes("kyushu") && !isAsakura;
          const isKinai = hyp.id.includes("kinai");
          const isToma = hyp.id.includes("toma") && !isIzumo && !isHyuga;

          const effectiveHypothesisId = selectedKnowledgeConnectionId || selectedHypothesisId;
          const isSelected = effectiveHypothesisId === hyp.id;

          const hypType = isKyushu
            ? "kyushu"
            : isKinai
              ? "kinai"
              : isAsakura
                ? "asakura"
                : isIzumo
                  ? "izumo"
                  : isHyuga
                    ? "hyuga"
                    : "toma";
          const icon = isAsakura
            ? "🏛️"
            : isIzumo
              ? "🌊"
              : isHyuga
                ? "☀️"
                : isKyushu
                  ? "🌿"
                  : isKinai
                    ? "🏛️"
                    : "❓";

          return (
            <button
              key={hyp.id}
              type="button"
              className={localStyles.transitForkCard}
              data-hypothesis={hypType}
              data-active={isSelected}
              onClick={() => {
                const nextId = isSelected ? "" : hyp.id;
                onSelectHypothesisId(nextId);
                if (onSelectKnowledgeConnection) {
                  onSelectKnowledgeConnection(hyp.id);
                } else if (hyp.placeEntityIds && hyp.placeEntityIds.length > 0) {
                  const targetPlaceId = hyp.placeEntityIds[0]!;
                  onSelectNode(targetPlaceId);
                }
              }}
            >
              <div className={localStyles.transitForkCardTitle}>
                <span>{icon} {hyp.label}</span>
                {isSelected ? (
                  <span style={{ fontSize: "11px", color: "var(--gold)" }}>✓ 選択表示中</span>
                ) : null}
              </div>
              <p className={localStyles.transitForkCardDesc}>{hyp.description}</p>
              <div className={localStyles.transitForkCardSpots}>
                {isAsakura ? "📍 比定候補: 不弥国（宇美）➔ 朝倉（平塚川添・甘木）➔ 大和盆地東遷モデル" : null}
                {isIzumo ? "📍 比定候補: 不弥国（宇美）➔ 日本海沿岸（山陰）➔ 出雲周辺モデル" : null}
                {isHyuga ? "📍 比定候補: 不弥国（宇美）➔ 豊後水道・日向灘南下 ➔ 日向・都萬神社周辺モデル" : null}
                {isKyushu ? "📍 比定候補: 有明海沿岸・朝倉・筑後方面（短里放射モデル）" : null}
                {isKinai ? "📍 比定候補: 奈良盆地・大和・纒向方面（東行長里モデル）" : null}
                {isToma ? "📍 投馬国候補: 筑後八女 / 日向 / 備後鞆 / 出雲" : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SequenceRouteWaypointInspector({
  activeWaypoint,
  activeNode,
  activeNodeId,
  activeNodeMeta,
  connectedContextEntities,
  hoveredNodeIds,
  internalHoveredNodeId,
  onSetInternalHoveredNodeId,
  onHoverNode,
  explorationLinks,
  nodeById,
  packEntityById,
  spots,
  selectedSpotId,
  suggestions,
  selectedSuggestion,
  isCandidateSelected,
  relatedEvidenceClusters,
  onSelectSpot,
  onSelectNode,
  onSelectSuggestion,
  pack,
  selectedAssertions,
  styles,
}: {
  activeWaypoint: SequenceRouteWaypointSummary;
  activeNode: LensNode;
  activeNodeId: string;
  activeNodeMeta: EntityKindMeta | undefined;
  connectedContextEntities: readonly LensNode[];
  hoveredNodeIds?: ReadonlySet<string>;
  internalHoveredNodeId: string;
  onSetInternalHoveredNodeId: (updater: string | ((prev: string) => string)) => void;
  onHoverNode?: (nodeId: string | null) => void;
  explorationLinks: ReadonlyMap<string, LensExplorationLink>;
  nodeById: ReadonlyMap<string, LensNode>;
  packEntityById: ReadonlyMap<string, LensNode>;
  spots: ReviewAtlasSpot[];
  selectedSpotId: string;
  suggestions: ReviewExplorationSuggestion[];
  selectedSuggestion?: ReviewExplorationSuggestion;
  isCandidateSelected: boolean;
  relatedEvidenceClusters: readonly SequenceRouteEvidenceCluster[];
  onSelectSpot: (spotId: string) => void;
  onSelectNode: (nodeId: string) => void;
  onSelectSuggestion?: (suggestionId: string) => void;
  pack: LensKnowledgePack;
  selectedAssertions: LensKnowledgePack["assertions"];
  styles: Readonly<Record<string, string>>;
}) {
  const link = explorationLinks.get(activeWaypoint.id);
  const activePlaceEntity =
    nodeById.get(activeWaypoint.id) ?? packEntityById.get(activeWaypoint.id) ?? activeNode;
  const activeVisitState = resolveEntityVisitState(activePlaceEntity, link, spots);
  const areaVisitedIds =
    activeVisitState.granularity === "area" ? activeVisitState.areaVisitedSpotIds : [];
  const spotIdList = [
    ...new Set([
      ...(link?.spotIds ?? []),
      ...areaVisitedIds,
    ]),
  ];
  const areaCandidateSuggestions =
    activePlaceEntity.spatialGranularity === "area"
      ? suggestions.filter((s) =>
          spotMatchesAreaEntity(activePlaceEntity, {
            id: s.id,
            name: s.targetName,
            region: "",
            kind: "",
            latitude: s.latitude,
            longitude: s.longitude,
            claimIds: [],
          }),
        )
      : [];

  return (
    <div style={{ marginTop: 14 }}>
      <div>
        {activeNodeMeta ? (
          <span
            style={{
              color: activeNodeMeta.color,
              backgroundColor: activeNodeMeta.bg,
              borderColor: activeNodeMeta.border,
            }}
          >
            {activeNodeMeta.icon} {activeNodeMeta.label}
          </span>
        ) : null}
        <strong>{activeWaypoint.label}</strong>
        <span style={{ fontSize: "11px", color: "var(--gold)", marginLeft: "auto", fontWeight: 700 }}>
          {activeWaypoint.polityLabel ? `[${activeWaypoint.polityLabel}]` : ""}
        </span>
      </div>

      {activeNode.description ? <p>{activeNode.description}</p> : null}

      {activeWaypoint.question ? (
        <div style={{ margin: "10px 0" }}>
          <strong>探索の問い:</strong> {activeWaypoint.question}
          {activeWaypoint.reason ? <small>（{activeWaypoint.reason}）</small> : null}
        </div>
      ) : null}

      {connectedContextEntities.length > 0 ? (
        <div style={{ fontSize: "11.5px", margin: "8px 0", padding: "6px 10px", background: "rgba(255, 255, 255, 0.04)", borderRadius: 6 }}>
          <span style={{ color: "var(--aqua)", fontWeight: 700 }}>関連神格・人物：</span>
          {connectedContextEntities.map((entity) => (
            <button
              key={entity.id}
              type="button"
              data-hovered={hoveredNodeIds?.has(entity.id) || internalHoveredNodeId === entity.id ? "true" : undefined}
              onClick={() => onSelectNode(entity.id)}
              onPointerEnter={(event) => {
                if (event.pointerType && event.pointerType !== "mouse") return;
                onSetInternalHoveredNodeId(entity.id);
                onHoverNode?.(entity.id);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType && event.pointerType !== "mouse") return;
                onSetInternalHoveredNodeId((prev) => (prev === entity.id ? "" : prev));
                onHoverNode?.(null);
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--aqua)",
                cursor: "pointer",
                textDecoration: "underline",
                margin: "0 6px",
                fontSize: "11.5px",
              }}
            >
              {entity.label}
            </button>
          ))}
        </div>
      ) : null}

      {spotIdList.length > 0 ? (
        <div className={styles.factionSpotBox}>
          <span className={styles.factionSpotTitle}>
            {activeVisitState.granularity === "area" && activeVisitState.hasFootprint
              ? `🗺️ この地域で踏査済みの現地スポット（${activeVisitState.areaVisitedSpotCount}地点）`
              : "📍 関連する現地スポット（地図で確認）"}
          </span>
          <div className={styles.factionSpotList}>
            {spotIdList.map((sId) => {
              const spot = spots.find((s) => s.id === sId);
              if (!spot) return null;
              const isSelected = spot.id === selectedSpotId;

              return (
                <button
                  key={spot.id}
                  type="button"
                  className={styles.factionSpotItem}
                  data-active={isSelected}
                  onClick={() => onSelectSpot(spot.id)}
                  title={`${spot.name}を地図上でフォーカス`}
                >
                  <div className={styles.factionSpotItemMain}>
                    <span className={styles.factionSpotItemName}>📍 {spot.name}</span>
                    <small className={styles.factionSpotItemMeta}>{spot.region} · {spot.kind}</small>
                  </div>
                  <span className={styles.factionSpotItemAction}>地図で見る ↗</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {areaCandidateSuggestions.length > 0 ? (
        <div className={styles.factionSpotBox} style={{ marginTop: spotIdList.length > 0 ? 8 : 0 }}>
          <span className={styles.factionSpotTitle} style={{ color: "var(--gold)" }}>
            ⚑ この地域内の未訪問候補スポット（{areaCandidateSuggestions.length}件）
          </span>
          <div className={styles.factionSpotList}>
            {areaCandidateSuggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                className={styles.factionSpotItem}
                data-active={selectedSuggestion?.id === s.id}
                onClick={() => onSelectSuggestion?.(s.id)}
                title={`${s.targetName}を地図上で確認`}
              >
                <div className={styles.factionSpotItemMain}>
                  <span className={styles.factionSpotItemName}>⚑ {s.targetName}</span>
                  <small className={styles.factionSpotItemMeta}>{s.question}</small>
                </div>
                <span className={styles.factionSpotItemAction}>候補を見る ↗</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {relatedEvidenceClusters.length > 0 ? (
        <div
          className={styles.factionSpotBox}
          style={{
            marginTop: 10,
            borderColor: "rgba(200, 155, 95, 0.4)",
            backgroundColor: "rgba(200, 155, 95, 0.05)",
          }}
        >
          <span className={styles.factionSpotTitle} style={{ color: "#e2b87a" }}>
            🏛️ 現地検証・考古学関連スポット（物証・資料館）
          </span>
          {relatedEvidenceClusters.map((ec) => (
            <div key={ec.id} style={{ marginBottom: 6 }}>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--muted)",
                  marginBottom: 4,
                }}
              >
                {ec.label}
              </div>
              <div className={styles.factionSpotList}>
                {ec.placeEntityIds
                  .filter((pId) => pId !== activeWaypoint.id)
                  .map((pId) => {
                    const entity = packEntityById.get(pId) ?? nodeById.get(pId);
                    if (!entity) return null;
                    const matchedSpot = spots.find(
                      (s) => s.id === pId || lensEntityNamesMatch(s.name, entity.label),
                    );
                    const isSelected = matchedSpot?.id === selectedSpotId || pId === activeNodeId;

                    return (
                      <button
                        key={pId}
                        type="button"
                        className={styles.factionSpotItem}
                        data-active={isSelected}
                        onClick={() => {
                          if (matchedSpot) {
                            onSelectSpot(matchedSpot.id);
                          }
                          onSelectNode(pId);
                        }}
                        title={entity.description ?? entity.label}
                      >
                        <div className={styles.factionSpotItemMain}>
                          <span className={styles.factionSpotItemName}>🏛️ {entity.label}</span>
                          <small className={styles.factionSpotItemMeta} style={{ color: "#d5b46d" }}>
                            {matchedSpot ? "現地スポット" : "考古遺跡・施設"}
                          </small>
                        </div>
                        <span className={styles.factionSpotItemAction}>詳細 ↗</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {isCandidateSelected && selectedSuggestion ? (
        <div className={styles.candidateFocusNotice}>
          <strong>🎯 候補地探索と一致: {selectedSuggestion.title}</strong>
          <p>{selectedSuggestion.reason}</p>
        </div>
      ) : null}

      <LensSourceDetails pack={pack} assertions={selectedAssertions} />
    </div>
  );
}
