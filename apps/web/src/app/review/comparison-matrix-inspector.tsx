"use client";

import type { EntityKindMeta } from "@/domain/lenses/entity-presentation";
import type { MatrixColumnDefinition } from "@/domain/lenses/layout/matrix-comparison-layout";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type { LensExplorationLink } from "@/domain/lens-packs/exploration-links";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import type { ReviewAtlasSpot } from "@/domain/review/types";

import localStyles from "./comparison-matrix-lens.module.css";
import { LensSourceDetails } from "./lens-source-details";
import { StructuralGuideContextPanel } from "./structural-guide-context-panel";

type LensNode = LensKnowledgePack["entities"][number];

export type MatrixColumnZone = {
  id: string;
  title: string;
  subtitle?: string;
  color: string;
  memberCount: number;
  bounds: { x: number; y: number; width: number; height: number };
};

export function ComparisonMatrixColumnTracks({
  columnZones,
  selectedKnowledgeConnectionId,
  onSelectKnowledgeConnection,
  isClickSuppressed,
}: {
  columnZones: readonly MatrixColumnZone[];
  selectedKnowledgeConnectionId?: string | null;
  onSelectKnowledgeConnection?: (connectionId: string) => void;
  isClickSuppressed: () => boolean;
}) {
  return (
    <>
      {columnZones.map((zone) => {
        const isSelected = selectedKnowledgeConnectionId === zone.id;
        return (
          <g
            key={zone.id}
            data-selected={isSelected}
            style={{ cursor: onSelectKnowledgeConnection ? "pointer" : "default" }}
            onClick={() => {
              if (isClickSuppressed()) return;
              onSelectKnowledgeConnection?.(zone.id);
            }}
          >
            {/* Outer column container */}
            <rect
              x={zone.bounds.x}
              y={zone.bounds.y}
              width={zone.bounds.width}
              height={zone.bounds.height}
              rx="10"
              className={localStyles.matrixColumnTrack}
              style={{
                borderTop: `3px solid ${zone.color}`,
                stroke: isSelected ? "var(--gold)" : undefined,
                strokeWidth: isSelected ? 2 : undefined,
                filter: isSelected ? "drop-shadow(0 0 10px rgba(213, 180, 109, 0.45))" : undefined,
              }}
            />
            {/* Colored top accent line */}
            <line
              x1={zone.bounds.x + 8}
              y1={zone.bounds.y}
              x2={zone.bounds.x + zone.bounds.width - 8}
              y2={zone.bounds.y}
              stroke={zone.color}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Track Header Box */}
            <rect
              x={zone.bounds.x + 1}
              y={zone.bounds.y + 1}
              width={zone.bounds.width - 2}
              height={46}
              rx="9"
              className={localStyles.matrixColumnTrackHeader}
              style={{
                fill: isSelected ? "rgba(213, 180, 109, 0.15)" : undefined,
              }}
            />
            {/* Track Title */}
            <text
              x={zone.bounds.x + zone.bounds.width / 2}
              y={zone.bounds.y + 20}
              textAnchor="middle"
              className={localStyles.matrixTrackTitle}
              fill={zone.color}
            >
              {zone.title} {isSelected ? "✓" : ""}
            </text>
            {/* Track Subtitle / Count */}
            <text
              x={zone.bounds.x + zone.bounds.width / 2}
              y={zone.bounds.y + 35}
              textAnchor="middle"
              className={localStyles.matrixTrackSubtitle}
            >
              {zone.subtitle ? zone.subtitle.slice(0, 18) : `${zone.memberCount}要素`}
            </text>
          </g>
        );
      })}
    </>
  );
}

export function ComparisonMatrixInspector({
  inspectorTab,
  onChangeTab,
  activeNode,
  activeNodeMeta,
  activeLink,
  spots,
  selectedSpotId,
  onSelectSpot,
  onSelectNode,
  isCandidateSelected,
  columns,
  topic,
  projectionTitle,
  pack,
  selectedAssertions,
  styles,
}: {
  inspectorTab: "node" | "matrix" | "sources";
  onChangeTab: (tab: "node" | "matrix" | "sources") => void;
  activeNode: LensNode | undefined;
  activeNodeMeta: EntityKindMeta | undefined;
  activeLink: LensExplorationLink | undefined;
  spots: ReviewAtlasSpot[];
  selectedSpotId: string;
  onSelectSpot: (spotId: string) => void;
  onSelectNode: (nodeId: string) => void;
  isCandidateSelected: boolean;
  columns: readonly MatrixColumnDefinition[];
  topic: ResolvedLensTopic;
  projectionTitle: string;
  pack: LensKnowledgePack;
  selectedAssertions: LensKnowledgePack["assertions"];
  styles: Readonly<Record<string, string>>;
}) {
  return (
    <div className={styles.lensInspectorContainer}>
      <div className={styles.lensInspectorTabs}>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "node"}
          onClick={() => onChangeTab("node")}
        >
          🎯 要素詳細
        </button>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "matrix"}
          onClick={() => onChangeTab("matrix")}
        >
          📊 比較系列・要諦 ({columns.length})
        </button>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "sources"}
          onClick={() => onChangeTab("sources")}
        >
          📚 典拠・史料 ({selectedAssertions.length})
        </button>
      </div>

      <div>
        {inspectorTab === "node" && activeNode ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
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
              <strong style={{ fontSize: "14px", color: "var(--gold)" }}>{activeNode.label}</strong>
              {activeNode.aliases && activeNode.aliases.length > 0 ? (
                <small style={{ color: "var(--muted)", fontSize: "11px" }}>
                  別名: {activeNode.aliases.join(" / ")}
                </small>
              ) : null}
            </div>

            {activeNode.description ? (
              <p style={{ margin: "4px 0 8px", fontSize: "12px", lineHeight: "1.5", color: "var(--ink)" }}>
                {activeNode.description}
              </p>
            ) : null}

            {/* Spot Connection */}
            {activeLink && activeLink.spotIds.length > 0 ? (
              <div className={styles.factionSpotBox}>
                <span className={styles.factionSpotTitle}>📍 関連する現地スポット（地図で確認）</span>
                <div className={styles.factionSpotList}>
                  {activeLink.spotIds.map((sId) => {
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

            {/* Candidate exploration indicator */}
            {isCandidateSelected ? (
              <div className={styles.candidateFocusNotice}>
                <strong>🎯 候補地探索と一致</strong>
                <p>選択中の未訪問候補は、この対比マトリクスの構成要素です。</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {inspectorTab === "matrix" ? (
          <div>
            <StructuralGuideContextPanel
              topic={topic}
              projectionTitle={projectionTitle}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--gold)" }}>
                並列対比系列（{columns.length}系列）
              </span>
              {columns.map((col) => (
                <div
                  key={col.id}
                  style={{
                    padding: "8px 10px",
                    background: "rgba(255, 255, 255, 0.04)",
                    borderLeft: `3px solid ${col.color ?? "var(--aqua)"}`,
                    borderRadius: "0 4px 4px 0",
                    fontSize: "11.5px",
                    cursor: col.anchorNodeId ? "pointer" : "default",
                  }}
                  onClick={() => col.anchorNodeId && onSelectNode(col.anchorNodeId)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: col.color ?? "var(--aqua)" }}>{col.title}</strong>
                    <span style={{ color: "var(--muted)", fontSize: "11px" }}>
                      {col.memberNodeIds.length + (col.anchorNodeId ? 1 : 0)}要素
                    </span>
                  </div>
                  {col.subtitle ? (
                    <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: "11px" }}>
                      {col.subtitle}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {inspectorTab === "sources" ? (
          <LensSourceDetails pack={pack} assertions={selectedAssertions} />
        ) : null}
      </div>
    </div>
  );
}
