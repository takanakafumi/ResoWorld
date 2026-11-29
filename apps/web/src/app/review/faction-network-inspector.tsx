"use client";

import { getEntityKindMeta } from "@/domain/lenses/entity-presentation";
import { getRelationMeta } from "@/domain/lenses/relation-presentation";
import type { ResolvedLensTopic } from "@/domain/lenses/topic-resolver";
import type { LensKnowledgePack } from "@/domain/lens-packs/schema";
import type { ReviewExplorationSuggestion } from "@/domain/review/types";

import { LensSourceDetails } from "./lens-source-details";
import { StructuralGuideContextPanel } from "./structural-guide-context-panel";

type LensNode = LensKnowledgePack["entities"][number];
type LensAssertion = LensKnowledgePack["assertions"][number];

export type FactionZoneSummary = {
  id: string;
  label: string;
  color: string;
  anchorNodeId?: string;
  memberNodeIds: readonly string[];
};

export function FactionNetworkInspector({
  inspectorTab,
  onChangeTab,
  activeNode,
  isCandidateSelected,
  selectedSuggestion,
  selectedEdges,
  nodeById,
  packEntityById,
  onSelectNode,
  topic,
  factionZones,
  pack,
  selectedAssertions,
  styles,
}: {
  inspectorTab: "node" | "context" | "sources";
  onChangeTab: (tab: "node" | "context" | "sources") => void;
  activeNode: LensNode | undefined;
  isCandidateSelected: boolean;
  selectedSuggestion?: ReviewExplorationSuggestion;
  selectedEdges: readonly LensAssertion[];
  nodeById: ReadonlyMap<string, LensNode>;
  packEntityById: ReadonlyMap<string, LensNode>;
  onSelectNode: (nodeId: string) => void;
  topic: ResolvedLensTopic;
  factionZones: readonly FactionZoneSummary[];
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
          🎯 {activeNode ? activeNode.label : "ノード詳細"}
        </button>
        <button
          type="button"
          className={styles.lensInspectorTabBtn}
          data-active={inspectorTab === "context"}
          onClick={() => onChangeTab("context")}
        >
          📖 テーマ解説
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

      <div className={styles.lensInspectorTabBody}>
        {inspectorTab === "node" && activeNode ? (() => {
          const activeNodeMeta = getEntityKindMeta(activeNode.kind, activeNode);
          return (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span
                  style={{
                    color: activeNodeMeta.color,
                    backgroundColor: activeNodeMeta.bg,
                    borderColor: activeNodeMeta.border,
                  }}
                >
                  {activeNodeMeta.icon} {activeNodeMeta.label}
                </span>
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

              {isCandidateSelected && selectedSuggestion ? (
                <div className={styles.lensCandidateCallout}>
                  <div className={styles.lensCandidateHeader}>
                    <span className={styles.lensCandidateBadge}>⚑ MAP探索候補と連動中</span>
                    <strong className={styles.lensCandidateTarget}>{selectedSuggestion.targetName}</strong>
                  </div>
                  <div className={styles.lensCandidateBody}>
                    <p className={styles.lensCandidateReason}>
                      <span className={styles.lensCandidateLabel}>陣営での位置づけ：</span>
                      {selectedSuggestion.reason}
                    </p>
                    {selectedSuggestion.question ? (
                      <p className={styles.lensCandidateQuestion}>
                        <span className={styles.lensCandidateLabel}>探索の問い：</span>
                        {selectedSuggestion.question}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {/* Inter-node relationships touching active node */}
              {selectedEdges.length > 0 ? (
                <div style={{ marginTop: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", display: "block", marginBottom: 4 }}>
                    このノードが結ぶ関係・相関（{selectedEdges.length}件）
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {selectedEdges.map((edge) => {
                      const otherId = edge.subjectId === activeNode.id ? edge.objectId : edge.subjectId;
                      const otherNode = nodeById.get(otherId) ?? packEntityById.get(otherId);
                      const otherMeta = otherNode ? getEntityKindMeta(otherNode.kind, otherNode) : undefined;
                      const relMeta = getRelationMeta(edge.predicate, edge.relationFamily);

                      return (
                        <div
                          key={edge.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "4px 8px",
                            background: "rgba(255, 255, 255, 0.04)",
                            borderRadius: 4,
                            fontSize: "11.5px",
                            cursor: "pointer",
                          }}
                          onClick={() => onSelectNode(otherId)}
                        >
                          <span style={{ color: relMeta.color, fontWeight: 700 }}>
                            {relMeta.icon} {relMeta.shortLabel}
                          </span>
                          <span style={{ color: "var(--muted)" }}>➜</span>
                          <span style={{ color: otherMeta?.color ?? "var(--ink)", fontWeight: 600 }}>
                            {otherNode?.label ?? otherId}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })() : null}

        {inspectorTab === "context" ? (
          <div>
            <StructuralGuideContextPanel
              topic={topic}
              projectionTitle={topic.label}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--gold)" }}>
                主要勢力ブロック（{factionZones.length}陣営）
              </span>
              {factionZones.map((z) => (
                <div
                  key={z.id}
                  style={{
                    padding: "6px 10px",
                    background: "rgba(255, 255, 255, 0.04)",
                    borderLeft: `3px solid ${z.color}`,
                    borderRadius: "0 4px 4px 0",
                    fontSize: "11px",
                  }}
                >
                  <strong style={{ color: z.color }}>{z.label}</strong>
                  <span style={{ marginLeft: 8, color: "var(--muted)" }}>
                    {z.memberNodeIds.length + (z.anchorNodeId ? 1 : 0)}要素
                  </span>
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
